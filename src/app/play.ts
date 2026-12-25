/** La partida en pantalla: une la sesión, el motor gráfico y los indicadores, y guarda. */
import { music, sounds } from '../audio/sounds.ts';
import { game, t } from '../content.ts';
import type { GameView, LookGesture } from '../engine/game.ts';
import { newState, progress, usable, type GameState } from '../logic/save/state.ts';
import { Session, type GameEvent } from '../logic/session.ts';
import { readLetter } from '../logic/story/letter.ts';
import type { Line } from '../logic/story/types.ts';
import type { Collection } from '../logic/types.ts';
import { Coach } from '../logic/view/coach.ts';
import { el } from '../ui/dom.ts';
import { Hud } from '../ui/hud/hud.ts';
import { letterPanel } from '../ui/screens/letter.ts';
import { pausePanel } from '../ui/screens/pause.ts';
import type { AppContext } from './context.ts';

/** Píxeles del escenario por segundo. */
const SPEED = { normal: 95, rapida: 150 };

/** Altura a la que asoma sobre el protagonista lo que acaba de conseguir. */
const HEAD = 44;

/** Los gestos que se enseñan, por orden. */
const GESTURES: readonly LookGesture[] = ['drag', 'pinch', 'hold'];
/** Cada cuánto se mira si toca enseñar alguno. */
const COACH_SECONDS = 0.25;

/** ¿Habla la carta de lo que hay en esta colección? */
const inLetter = ({ items }: Collection) => game.content.letter.some((l) => items.includes(l.item));

export class Play {
  session: Session | null = null;
  view: GameView | null = null;
  private hud: Hud | null = null;
  private coachTimer = 0;
  /** De qué objetos de la carta se sabe ya algo. */
  private noted: string[] = [];

  constructor(private readonly app: AppContext, private readonly haste: number, private readonly onExit: () => void) {}

  startNew(hero: string, name: string): void {
    const state = newState(game, hero, name);
    this.app.saves.save(state);
    void this.start(state);
  }

  async start(state: GameState): Promise<void> {
    const { overlay, layer, stage, settings } = this.app;
    overlay.close();
    music.play('casa');
    layer.replaceChildren(el('section', { class: 'pantalla' }, el('p', { class: 'cargando' }, t('game.loading'))));
    try {
      // Phaser pesa: se descarga al jugar, no al abrir el menú.
      const { startGame } = await import('../engine/game.ts');
      const session = new Session(game, state);
      const coach = new Coach(GESTURES, settings.current.gestures as LookGesture[], (gestures) => settings.change({ ...settings.current, gestures }));
      this.hud = new Hud({ onPause: () => this.pause(), onLook: () => this.view?.toggleFar(), onCall: () => this.call(), onOpen: this.openers });
      this.noteClues(this.hud, state);
      this.showBelongings(this.hud, state);
      this.view = await startGame({
        parent: stage,
        session,
        speed: () => SPEED[settings.current.speed] * this.haste,
        using: () => this.hud?.using ?? undefined,
        speaking: () => this.hud?.speaking,
        frozen: () => this.paused || !!this.hud?.talking,
        paused: () => this.paused,
        onEvents: (events) => this.handle(events),
        onFar: (far) => this.hud?.setFar(far),
        onGesture: (gesture) => {
          if (gesture === 'hold') sounds.play('destello');
          coach.learn(gesture);
        },
      });
      this.session = session;
      layer.replaceChildren(this.hud.root);
      this.coachTimer = window.setInterval(() => {
        const { hud } = this;
        hud?.setHint(coach.update(COACH_SECONDS, !this.paused && !hud.busy && !session.stuck));
      }, COACH_SECONDS * 1000);
      if (document.hidden) this.pause();
    } catch (error) {
      console.error(error);
      this.stop();
      this.onExit();
      overlay.message({ title: t('app.title'), text: t('game.error'), ok: t('hero.back'), characters: game.content.cover });
    }
  }

  pause(): void {
    const { session } = this;
    const { overlay, settings } = this.app;
    if (!session) return;
    this.save();
    if (overlay.isOpen) return;
    const { rooms, people, collections } = progress(game, session.state);
    overlay.show(pausePanel({
      rooms, people, collections,
      volumes: {
        sound: { level: settings.current.sound, onLevel: (sound) => settings.change({ ...settings.current, sound }) },
        music: { level: settings.current.music, onLevel: (level) => settings.change({ ...settings.current, music: level }) },
      },
      onLetter: () => this.showLetter(() => { overlay.close(); this.pause(); }),
      onResume: () => overlay.close(),
      onRestart: () => overlay.confirm('restart', () => {
        const { hero, heroName } = session.state;
        this.stop();
        this.startNew(hero, heroName);
      }, () => this.pause()),
      onExit: () => { this.stop(); this.onExit(); },
    }));
  }

  /** La carta de los regalos. */
  private showLetter(onBack: () => void): void {
    if (this.session) this.app.overlay.show(letterPanel({ entries: readLetter(game, this.session.state), onBack }));
  }

  /** Los cartelitos de lo que está en la carta la abren al tocarlos. */
  private get openers(): Record<string, () => void> {
    const open = () => { if (!this.paused && !this.hud?.talking) this.showLetter(() => this.app.overlay.close()); };
    return Object.fromEntries(game.content.collections.filter(inLetter).map(({ id }) => [id, open]));
  }

  /** Si se acaba de descubrir quién guarda algo, se dice que está apuntado. */
  private noteClues(hud: Hud, state: GameState): (() => void) | undefined {
    const known = readLetter(game, state).filter((l) => l.status !== 'unknown').map((l) => l.item);
    const fresh = known.filter((id) => !this.noted.includes(id) && !state.taken.includes(id));
    this.noted = known;
    if (!fresh.length) return undefined;
    this.showBelongings(hud, state);
    return () => {
      hud.toast(t('letter.noted'));
      sounds.play('carta');
      for (const c of game.content.collections) if (c.items.some((i) => fresh.includes(i))) hud.bumpCollection(c.id);
    };
  }

  /** Pide ayuda al otro niño. */
  private call(): void {
    if (!this.session || this.paused || this.hud?.talking) return;
    this.handle(this.session.call());
    this.view?.refreshBeacon();
  }

  /** Lo que se lleva encima y lo que se va reuniendo. */
  private showBelongings(hud: Hud, state: GameState): void {
    hud.setInventory(usable(game, state));
    hud.setCollections(progress(game, state).collections);
  }

  private get paused(): boolean {
    return !this.session || this.app.overlay.isOpen;
  }

  private save(): void {
    if (this.session) this.app.saves.save(this.session.state);
  }

  private stop(): void {
    this.save();
    clearInterval(this.coachTimer);
    this.view?.destroy();
    this.view = null;
    this.session = null;
    this.hud = null;
  }

  private handle(events: GameEvent[]): void {
    const { session, hud } = this;
    if (!session || !hud) return;
    const scenes: Line[][] = [];
    /** Lo que se enseña cuando acaban las conversaciones, para no taparlas. */
    const after: (() => void)[] = [];
    for (const event of events) {
      if (event.type === 'room') hud.setRoom(t(`room.${event.id}`));
      if (event.type === 'used') hud.stopUsing();
      if (event.type === 'scene') scenes.push(event.lines);
      if (event.type === 'gained') {
        const treasure = game.content.collections.find((c) => c.items.includes(event.id));
        const look = session.world.map.items.find((i) => i.id === event.id)?.look ?? event.id;
        hud.expect(event.id);
        after.push(() => {
          const { x, y } = session.position;
          if (this.view) hud.receive({ id: event.id, look, collection: treasure?.id }, this.view.screenOf({ x, y: y - HEAD }));
          hud.toast(t('game.picked', { item: t(`item.${event.id}`) }));
          // Si con esto se acaba, ya suena el final.
          if (!events.some((e) => e.type === 'finished')) sounds.play(treasure ? 'tesoro' : 'objeto');
        });
      }
      if (event.type === 'gained' || event.type === 'lost') this.showBelongings(hud, session.state);
      if (event.type === 'stuck') sounds.play('walkie');
      if (event.type === 'finished') after.push(() => this.showEnding());
    }
    const note = this.noteClues(hud, session.state);
    if (note) after.push(note);
    hud.setNudge(session.stuck);
    const next = () => {
      const lines = scenes.shift();
      if (!lines) return after.forEach((show) => show());
      hud.talk(lines.map(({ who, text, sound }) => ({
        sound,
        character: who,
        name: who === session.state.hero ? session.state.heroName : t(`char.${who}`),
        text: t(text, { hero: session.state.heroName }),
      })), next);
    };
    next();
    this.save();
  }

  private showEnding(): void {
    sounds.play('final');
    this.app.overlay.message({ title: t('end.title'), text: t('end.text'), ok: t('end.ok'), characters: game.content.ending.art, party: true });
  }
}
