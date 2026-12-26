/** La partida en pantalla: une la sesión, el motor gráfico y los indicadores, y guarda. */
import { music, sounds } from '../audio/sounds.ts';
import { game, t } from '../content.ts';
import type { GameView, LookGesture } from '../engine/game.ts';
import { feedback } from '../feedback.ts';
import { haptics } from '../haptics/haptics.ts';
import { newState, progress, usable, type GameState } from '../logic/save/state.ts';
import { Session, type GameEvent, type SpokenLine } from '../logic/session.ts';
import { caseSheet, isDiscovery, type CaseSheet } from '../logic/story/casefile.ts';
import { Coach } from '../logic/view/coach.ts';
import { el } from '../ui/dom.ts';
import { Hud } from '../ui/hud/hud.ts';
import { casefilePanel } from '../ui/screens/casefile.ts';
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

/** Segundos que dura el sonido del final. Detrás entra la música. */
const FANFARE = 1.7;

export class Play {
  session: Session | null = null;
  view: GameView | null = null;
  private hud: Hud | null = null;
  private coachTimer = 0;
  /** La hoja del caso tras lo último que pasó. */
  private sheet: CaseSheet | undefined;
  /** Hay partida, aunque aún se esté cargando. */
  active = false;

  constructor(private readonly app: AppContext, private readonly haste: number, private readonly onExit: () => void) {}

  startNew(hero: string, name: string): void {
    const state = newState(game, hero, name);
    this.app.saves.save(state);
    void this.start(state);
  }

  async start(state: GameState): Promise<void> {
    const { overlay, layer, stage, settings } = this.app;
    this.active = true;
    overlay.close();
    music.play('casa');
    layer.replaceChildren(el('section', { class: 'pantalla' }, el('p', { class: 'cargando' }, t('game.loading'))));
    try {
      // Phaser pesa: se descarga al jugar, no al abrir el menú.
      const { startGame } = await import('../engine/game.ts');
      const session = new Session(game, state);
      const coach = new Coach(GESTURES, settings.current.gestures as LookGesture[], (gestures) => settings.change({ ...settings.current, gestures }));
      this.hud = new Hud({ onPause: () => this.pause(), onLook: () => this.view?.toggleFar(), onCall: () => this.call(), onCase: () => this.showCase(() => overlay.close()) });
      this.showBelongings(this.hud, state);
      this.sheet = caseSheet(game, state);
      this.view = await startGame({
        parent: stage,
        session,
        speed: () => SPEED[settings.current.speed] * this.haste,
        using: () => this.hud?.using ?? undefined,
        speaking: () => this.hud?.speaking,
        covered: () => this.hud?.covered ?? 0,
        frozen: () => this.paused || !!this.hud?.talking,
        paused: () => this.paused,
        onEvents: (events) => this.handle(events),
        onFar: (far) => this.hud?.setFar(far),
        onGesture: (gesture) => {
          if (gesture === 'hold') feedback('destello');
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
        vibration: { level: settings.current.vibration, onLevel: (vibration) => settings.change({ ...settings.current, vibration }) },
      },
      ...(caseSheet(game, session.state) && { onCase: () => this.showCase(() => { overlay.close(); this.pause(); }) }),
      onResume: () => overlay.close(),
      onRestart: () => overlay.confirm('restart', () => {
        const { hero, heroName } = session.state;
        this.stop();
        this.startNew(hero, heroName);
      }, () => this.pause()),
      onExit: () => { this.stop(); this.onExit(); },
    }));
  }

  /** Enseña qué se sabe de cada regalo. */
  private showCase(onBack: () => void): void {
    const sheet = this.session && caseSheet(game, this.session.state);
    if (sheet && !this.hud?.talking) this.app.overlay.show(casefilePanel(sheet, onBack));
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
    hud.setCollections(progress(game, state).collections, caseSheet(game, state)?.collection);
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
    this.active = false;
    this.hud = null;
  }

  private handle(events: GameEvent[]): void {
    const { session, hud } = this;
    if (!session || !hud) return;
    const scenes: SpokenLine[][] = [];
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
          if (!events.some((e) => e.type === 'finished')) feedback(treasure ? 'tesoro' : 'objeto');
        });
      }
      if (['gained', 'lost', 'scene'].includes(event.type)) this.showBelongings(hud, session.state);
      // Solo se pierde un objeto al usarlo donde hacía falta.
      if (event.type === 'lost') haptics.play('encaja');
      if (event.type === 'stuck') {
        sounds.play('walkie');
        haptics.play('llaman');
      }
      if (event.type === 'finished') after.push(() => this.showEnding());
    }
    const sheet = caseSheet(game, session.state);
    if (sheet && isDiscovery(this.sheet, sheet)) after.push(() => hud.note(t('game.noted'), sheet.collection));
    this.sheet = sheet;
    hud.setNudge(session.stuck);
    const next = () => {
      const lines = scenes.shift();
      if (!lines) return after.forEach((show) => show());
      hud.talk(lines.map(({ who, text, sound, face, look }) => ({
        sound,
        face,
        look,
        character: who,
        name: who === session.state.hero ? session.state.heroName : t(`char.${who}`),
        text: t(text, { hero: session.state.heroName }),
      })), next);
    };
    next();
    this.save();
  }

  private showEnding(): void {
    feedback('final');
    music.play('fiesta', FANFARE);
    this.app.overlay.message({ title: t('end.title'), text: t('end.text'), ok: t('end.ok'), characters: game.content.ending.art, party: true });
  }
}
