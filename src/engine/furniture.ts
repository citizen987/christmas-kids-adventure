/** Muebles en pantalla. Brillan los que tienen algo nuevo que decir, y se sabe cuál hay bajo el dedo. */
import type * as Phaser from 'phaser';
import { frames } from 'virtual:atlas';
import { sounds } from '../audio/sounds.ts';
import type { Session, Target } from '../logic/session.ts';
import type { Box } from '../logic/view/framing.ts';
import type { FurniturePlacement, Point } from '../logic/types.ts';
import { defOf, furnitureDepth, isFixed } from '../logic/world/things.ts';
import type { Ambient } from './ambient.ts';
import { hop, rest, swell } from './hop.ts';
import { lightOf, type Lit } from './glow.ts';
import type { Lighting } from './lighting.ts';
import type { Snowfall } from './snowfall.ts';

/** Lo plano que se mueve va entre el fondo y el velo que lo atenúa. */
const FLAT_DEPTH = -1.5;
/** El resplandor de lo pintado en el fondo: sobre él y bajo el velo. */
const LIGHT_DEPTH = -1.45;
/** Un respingo de lo que ya va pintado en el fondo: sobre él y bajo el velo. */
const SWELL_DEPTH = -1.4;
/** Hasta dónde llega el brillo de un mueble. */
const SHINE = 7;
/** Lo que se puede fallar al tocar el borde de un mueble. */
const MARGIN = 3;

/** Dibujo de un mueble y el hueco que ocupa en el atlas. */
const lookOf = (f: FurniturePlacement) => f.look ?? f.type;
export const picture = (f: FurniturePlacement) => `mueble/${lookOf(f)}`;
const sizeOf = (f: FurniturePlacement) => frames[picture(f)].frame;

export class FurnitureSprites {
  private readonly shines = new Map<number, Phaser.GameObjects.Image>();
  /** Los pintados en el fondo que ahora se mueven. */
  private readonly copies = new Set<number>();
  private readonly shown = new Map<number, { key: string; images: Phaser.GameObjects.Image[] }>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly session: Session,
    private readonly using: () => string | undefined,
    private readonly lighting: Lighting,
    private readonly ambient: Ambient,
    private readonly snowfall: Snowfall,
  ) {
    this.sync();
  }

  /** Pone cada mueble como esté ahora. Los que no han cambiado no se tocan. */
  sync(): void {
    const { map } = this.session.world;
    map.furniture.forEach((f, index) => {
      const key = f.hidden ? '' : `${f.x},${f.y},${picture(f)}`;
      const before = this.shown.get(index);
      if (before?.key === key) return;
      before?.images.forEach((image) => { rest(this.scene, image); image.destroy(); });
      this.shines.get(index)?.destroy();
      this.shines.delete(index);
      this.shown.set(index, { key, images: f.hidden ? [] : this.draw(f, index) });
    });
    this.refresh();
  }

  private draw(f: FurniturePlacement, index: number): Phaser.GameObjects.Image[] {
    const { game, world: { furnitureDefs } } = this.session;
    const def = defOf(f, furnitureDefs);
    const { flat, w, h, fps } = def;
    const fixed = isFixed(game.content.map.furniture[index], furnitureDefs);
    const image = (depth: number) => this.scene.add.image(f.x, f.y, 'atlas', picture(f)).setOrigin(0.5, 1).setDepth(depth);
    // Lo plano (alfombras, cuadros) ya va pintado en el fondo; lo que se mueve va encima de su copia. El resto se ordena por su base.
    if (flat === 'suelo' || flat === 'pared') {
      if (fixed && !fps) return [];
      const picture = image(FLAT_DEPTH);
      this.ambient.add(picture, lookOf(f), def);
      return [picture];
    }
    const sprite = image(furnitureDepth(f, furnitureDefs));
    // Los marcos de las puertas nunca se atenúan: señalan las salidas.
    if (flat) return [sprite];
    this.lighting.add(sprite, { x: f.x, y: f.y - 1 });
    const glow = def.glow ? this.scene.add.image(f.x, f.y + 10, 'atlas', 'efecto/resplandor').setDepth(FLAT_DEPTH).setBlendMode('ADD') : undefined;
    this.ambient.add(sprite, lookOf(f), def, glow);
    const drawn = glow ? [sprite, glow] : [sprite];
    if (fixed) return drawn;
    return [...drawn, this.scene.add.image(f.x + 3, f.y - h / 2 + 1, 'atlas', 'efecto/sombra').setDisplaySize(w + 12, h + 6).setDepth(FLAT_DEPTH)];
  }

  /** Vuelve a mirar cuáles brillan. Basta con hacerlo cuando pasa algo. */
  refresh(): void {
    this.session.world.map.furniture.forEach((f, index) => {
      const isNew = this.session.furnitureReaction(index) === 'new' && this.isDiscovered(f);
      const shine = this.shines.get(index);
      if (isNew && !shine) {
        const { w, h } = sizeOf(f);
        this.shines.set(index, this.scene.add.image(f.x + w / 2 - 5, f.y - h + 7, 'atlas', 'efecto/brillo').setDepth(f.y + 1));
      } else if (!isNew && shine) {
        shine.destroy();
        this.shines.delete(index);
      }
    });
  }

  animate(time: number): void {
    for (const shine of this.shines.values()) shine.setVisible(time % 1.2 < 0.6);
  }

  /** Lo deja a medio ver, con su brillo. Su sombra no cambia. */
  fade(index: number, alpha: number): void {
    this.shown.get(index)?.images[0]?.setAlpha(alpha);
    this.shines.get(index)?.setAlpha(alpha);
  }

  /** Opacidad de los muebles de un tipo. Para las pruebas. */
  alphasOf(type: string): number[] {
    return this.session.world.map.furniture.flatMap((f, index) => (f.type === type ? this.shown.get(index)?.images[0]?.alpha ?? [] : []));
  }

  /** Se ha tocado un mueble: da un saltito, tenga o no algo que decir. Lo que está pegado a la pared o al suelo solo puede crecer un poco. */
  bounce(index: number): void {
    const f = this.session.world.map.furniture[index];
    const image = this.shown.get(index)?.images[0];
    const { flat, sheds } = defOf(f, this.session.world.furnitureDefs);
    // Las alfombras se tocan para andar por ellas.
    if (flat === 'suelo' && !this.session.furnitureReaction(index)) return;
    if (flat) this.swell(index, image);
    else if (image) hop(this.scene, image);
    // Las puertas de dentro son marcos: no suenan.
    if (!sheds) return flat === 'dintel' ? undefined : sounds.play('toque');
    sounds.playWorld(sheds);
    this.snowfall.drop((part) => this.crown(f, part), f);
  }

  /** Lo que va pintado en el fondo se copia mientras dura. */
  private swell(index: number, image?: Phaser.GameObjects.Image): void {
    if (image) return swell(this.scene, image);
    if (this.copies.has(index)) return;
    const f = this.session.world.map.furniture[index];
    const copy = this.scene.add.image(f.x, f.y, 'atlas', picture(f)).setOrigin(0.5, 1).setDepth(SWELL_DEPTH);
    this.copies.add(index);
    swell(this.scene, copy, () => { copy.destroy(); this.copies.delete(index); });
  }

  /** Lo que rodea su resplandor. Lo pintado en el fondo no tiene dibujo propio. */
  light(index: number): Lit {
    const image = this.shown.get(index)?.images[0];
    if (image) return lightOf(image);
    const f = this.session.world.map.furniture[index];
    return { x: f.x, y: f.y, originY: 1, scaleX: 1, scaleY: 1, flipX: false, name: picture(f), depth: LIGHT_DEPTH };
  }

  /** Lo que ocupa en pantalla. */
  box(index: number): Box {
    const f = this.session.world.map.furniture[index];
    const { w, h } = sizeOf(f);
    return { x: f.x - w / 2, y: f.y - h, w, h };
  }

  /** Un punto pintado de un mueble, de arriba (0) hacia la mitad (1). */
  private crown(f: FurniturePlacement, part: number): Point {
    const { w, h } = sizeOf(f);
    const y = f.y - h * (0.95 - part * 0.6);
    for (let tries = 0; tries < 8; tries++) {
      const x = f.x + (Math.random() - 0.5) * w;
      if (this.painted(f, x, y)) return { x, y };
    }
    return { x: f.x, y };
  }

  /** El mueble dibujado bajo el dedo, el de más adelante, responda o no. */
  drawnAt({ x, y }: Point): number | undefined {
    const { furniture } = this.session.world.map;
    let best: number | undefined;
    furniture.forEach((f, index) => {
      if (!f.hidden && (best === undefined || f.y > furniture[best].y) && this.painted(f, x, y)) best = index;
    });
    return best;
  }

  /**
   * El mueble que se ve en ese punto, si responde. `min` es media zona táctil mínima. Cuenta el dibujo y no
   * sus esquinas vacías: junto a la punta del árbol se toca el suelo de detrás. Si hay dos muy juntos, va antes
   * el que está justo bajo el dedo; si lo están los dos, el de delante. Su brillo también es él.
   */
  at(x: number, y: number, min: number): Target | undefined {
    const using = this.using();
    let best: { index: number; inside: boolean; y: number } | undefined;
    this.session.world.map.furniture.forEach((f, index) => {
      const { w, h } = sizeOf(f);
      const dx = Math.abs(x - f.x);
      const dy = Math.abs(y - (f.y - h / 2));
      if (dx > Math.max(w / 2, min) || dy > Math.max(h / 2, min)) return;
      const shine = this.shines.get(index);
      const inside = this.painted(f, x, y) || (!!shine && Math.hypot(x - shine.x, y - shine.y) <= SHINE);
      if (!inside && (dx > min || dy > min)) return;
      if (!this.session.furnitureReaction(index, using)) return;
      if (!best || (inside === best.inside ? f.y > best.y : inside)) best = { index, inside, y: f.y };
    });
    return best && { kind: 'furniture', index: best.index, using };
  }

  /** ¿Hay dibujo en ese punto, o casi? */
  private painted(f: FurniturePlacement, x: number, y: number): boolean {
    const { w, h } = sizeOf(f);
    const left = Math.round(x - f.x + w / 2);
    const top = Math.round(y - f.y + h);
    return [-MARGIN, 0, MARGIN].some((i) => [-MARGIN, 0, MARGIN].some((j) =>
      (this.scene.textures.getPixelAlpha(left + i, top + j, 'atlas', picture(f)) ?? 0) > 0));
  }

  /** Centro de los que tienen algo que decir, ya visto o no, en lo que se ha visitado. */
  get responsive(): Point[] {
    return this.session.world.map.furniture
      .filter((f, index) => this.session.furnitureReaction(index) && this.isDiscovered(f))
      .map((f) => ({ x: f.x, y: f.y - sizeOf(f).h / 2 }));
  }

  private isDiscovered(f: FurniturePlacement): boolean {
    return this.session.discovered({ x: f.x, y: f.y - 1 });
  }

  touchable(type: string): Point[] {
    return this.session.world.map.furniture
      .filter((f, index) => f.type === type && this.session.furnitureReaction(index, this.using()))
      .map((f) => ({ x: f.x, y: f.y - sizeOf(f).h / 2 }));
  }
}
