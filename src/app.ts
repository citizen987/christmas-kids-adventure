/** Une las piezas: menús, guardado, sesión de juego y motor gráfico. */
import { dialogues, t, worldFor } from './content';
import type { GameView } from './engine/game';
import { Session, type GameEvent } from './logic/session';
import { newGame, progress, type GameState } from './logic/state';
import { openStore, SaveManager } from './logic/storage';
import type { HeroId, Point } from './logic/types';
import { el } from './ui/dom';
import { Hud } from './ui/hud';
import { confirmPanel, heroScreen, menuScreen, messagePanel, pausePanel, settingsScreen } from './ui/screens';

/** Píxeles del escenario por segundo. */
const SPEED = { normal: 95, rapida: 150 };

export class App {
  private readonly stage = el('div', { class: 'escenario' });
  private readonly layer = el('div', { class: 'capa' });
  private readonly overlay = el('div', { class: 'capa' });
  private readonly saves: SaveManager;
  private readonly persistent: boolean;
  private settings;
  private session: Session | null = null;
  private view: GameView | null = null;
  private hud: Hud | null = null;
  /** Solo para pruebas: `?debug=4` camina cuatro veces más rápido. */
  private haste = 1;

  constructor(root: HTMLElement) {
    const { store, persistent } = openStore(() => window.localStorage);
    this.saves = new SaveManager(store, worldFor);
    this.persistent = persistent;
    this.settings = this.saves.loadSettings();
    this.applySettings();
    root.replaceChildren(this.stage, this.layer, this.overlay);

    const leave = () => { if (this.session) this.pause(); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
    window.addEventListener('pagehide', leave);
    const debug = new URLSearchParams(location.search).get('debug');
    if (debug !== null) {
      this.haste = Number(debug) || 1;
      this.exposeDebug();
    }
    this.showMenu();
  }

  private applySettings(): void {
    document.documentElement.dataset.text = this.settings.text;
  }

  // — Menús —

  private showMenu(): void {
    const loaded = this.saves.load();
    const save = loaded.status === 'ok' ? loaded.state : null;
    this.overlay.replaceChildren();
    this.layer.replaceChildren(menuScreen({
      save, damaged: loaded.status === 'damaged', persistent: this.persistent,
      onContinue: () => save && void this.play(save),
      onNew: () => {
        if (!save) return this.showHeroes();
        this.confirm('new', () => this.showHeroes());
      },
      onSettings: () => this.showSettings(),
    }));
  }

  private showHeroes(): void {
    this.layer.replaceChildren(heroScreen({
      // La partida anterior solo se sustituye aquí: volver atrás no borra nada.
      onStart: (hero, name) => this.startNew(hero, name),
      onBack: () => this.showMenu(),
    }));
  }

  private showSettings(): void {
    this.layer.replaceChildren(settingsScreen({
      settings: this.settings,
      hasSave: this.saves.load().status !== 'empty',
      onChange: (s) => { this.settings = s; this.saves.saveSettings(s); this.applySettings(); },
      onDelete: () => this.confirm('delete', () => { this.saves.clear(); this.showSettings(); }),
      onBack: () => this.showMenu(),
    }));
  }

  private confirm(kind: 'new' | 'restart' | 'delete', onOk: () => void, onCancel?: () => void): void {
    this.overlay.replaceChildren(confirmPanel({
      title: t(`confirm.${kind}.title`), text: t(`confirm.${kind}.text`), ok: t(`confirm.${kind}.ok`),
      onOk: () => { this.overlay.replaceChildren(); onOk(); },
      onCancel: () => { this.overlay.replaceChildren(); onCancel?.(); },
    }));
  }

  // — Partida —

  private startNew(hero: HeroId, name: string): void {
    const state = newGame(worldFor(hero), hero, name);
    this.saves.save(state);
    void this.play(state);
  }

  private async play(state: GameState): Promise<void> {
    this.overlay.replaceChildren();
    this.layer.replaceChildren(el('section', { class: 'pantalla' }, el('p', {}, t('game.loading'))));
    try {
      // Phaser pesa: se descarga al jugar, no al abrir el menú.
      const { startGame } = await import('./engine/game');
      const session = new Session(worldFor(state.hero), state, dialogues);
      this.hud = new Hud(() => this.pause());
      this.hud.setInventory(state.inventory);
      const view = await startGame({
        parent: this.stage,
        session,
        speed: () => SPEED[this.settings.speed] * this.haste,
        frozen: () => this.frozen,
        onEvents: (events) => this.handle(events),
      });
      this.view = view;
      this.session = session;
      this.layer.replaceChildren(this.hud.root);
      if (document.hidden) this.pause();
    } catch (error) {
      console.error(error);
      this.stop();
      this.showMenu();
      this.overlay.replaceChildren(messagePanel({
        title: t('app.title'), text: t('game.error'), ok: t('hero.back'), art: 'personaje/peluson/down/0',
        onOk: () => this.overlay.replaceChildren(),
      }));
    }
  }

  private get frozen(): boolean {
    return !this.session || !!this.hud?.talking || this.overlay.hasChildNodes();
  }

  private save(): void {
    if (this.session) this.saves.save(this.session.state);
  }

  private stop(): void {
    this.save();
    this.view?.destroy();
    this.view = null;
    this.session = null;
    this.hud = null;
  }

  private handle(events: GameEvent[]): void {
    const { session, hud } = this;
    if (!session || !hud) return;
    let finished = false;
    let talking = false;
    const end = () => this.overlay.replaceChildren(messagePanel({
      title: t('end.title'), text: t('end.text'), ok: t('end.ok'), art: 'personaje/peluson/down/0',
      onOk: () => this.overlay.replaceChildren(),
    }));
    finished = events.some((e) => e.type === 'finished');
    for (const event of events) {
      if (event.type === 'room') hud.setRoom(t(`room.${event.id}`));
      if (event.type === 'picked') {
        hud.setInventory(session.state.inventory);
        hud.toast(t('game.picked', { item: t(`item.${event.id}`) }));
      }
      if (event.type === 'talk') {
        talking = true;
        hud.talk({
          character: event.id,
          name: t(`char.${event.id}`),
          lines: event.lines.map((key) => t(key, { hero: session.state.heroName })),
          onEnd: () => { if (finished) end(); },
        });
      }
    }
    if (finished && !talking) end();
    this.save();
  }

  private pause(): void {
    const { session } = this;
    if (!session) return;
    this.save();
    if (this.overlay.hasChildNodes()) return;
    const p = progress(session.world, session.state);
    this.overlay.replaceChildren(pausePanel({
      rooms: `${p.rooms} / ${p.totalRooms}`,
      people: `${p.people} / ${p.totalPeople}`,
      onResume: () => this.overlay.replaceChildren(),
      onRestart: () => this.confirm('restart', () => {
        const { hero, heroName } = session.state;
        this.stop();
        this.startNew(hero, heroName);
      }, () => this.pause()),
      onExit: () => { this.stop(); this.showMenu(); },
    }));
  }

  // — Pruebas —

  /** Con `?debug` en la dirección: ventana de solo lectura para los tests de extremo a extremo. */
  private exposeDebug(): void {
    Object.assign(window, {
      __juego: {
        state: () => (this.session ? structuredClone(this.session.state) : null),
        moving: () => this.session?.moving ?? false,
        characters: () => this.session?.world.characters ?? [],
        /** Camino que se seguiría al tocar un punto, en coordenadas del escenario. */
        route: (p: Point) => this.session?.route({ kind: 'floor', ...p }) ?? [],
        screenOf: (p: Point) => this.view?.screenOf(p) ?? null,
      },
    });
  }
}
