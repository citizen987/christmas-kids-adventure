/** Lienzo de píxeles mínimo. */
import { PNG } from 'pngjs';

const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export class Lienzo {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.data = new Uint8Array(w * h * 4);
  }

  px(x, y, color, alpha = 255) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    this.data.set([...parse(color), alpha], (y * this.w + x) * 4);
    return this;
  }

  alpha(x, y) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.data[(y * this.w + x) * 4 + 3];
  }

  rect(x, y, w, h, color) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, color);
    return this;
  }

  /** Rectángulo sin las cuatro esquinas. */
  round(x, y, w, h, color) {
    return this.rect(x + 1, y, w - 2, h, color).rect(x, y + 1, w, h - 2, color);
  }

  /** Rectángulo con esquinas redondeadas de radio `r`. */
  suave(x, y, w, h, r, color) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0);
        const dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r) this.px(x + i, y + j, color);
      }
    }
    return this;
  }

  ellipse(cx, cy, rx, ry, color) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.px(x, y, color);
      }
    }
    return this;
  }

  /** Líneas de texto: cada letra es un color de `colors`; el punto es transparente. */
  sprite(x, y, rows, colors) {
    rows.forEach((row, j) => [...row].forEach((c, i) => colors[c] && this.px(x + i, y + j, colors[c])));
    return this;
  }

  /** Contorno de un píxel alrededor de lo dibujado. */
  outline(color) {
    const edge = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.alpha(x, y)) continue;
        if (this.alpha(x - 1, y) || this.alpha(x + 1, y) || this.alpha(x, y - 1) || this.alpha(x, y + 1)) edge.push([x, y]);
      }
    }
    for (const [x, y] of edge) this.px(x, y, color);
    return this;
  }

  paste(other, dx, dy) {
    for (let y = 0; y < other.h; y++) {
      const from = y * other.w * 4;
      this.data.set(other.data.subarray(from, from + other.w * 4), ((dy + y) * this.w + dx) * 4);
    }
  }

  /** Otro dibujo encima: lo transparente deja ver lo de debajo y lo que se sale se corta. */
  encima(other, dx, dy) {
    for (let y = Math.max(0, -dy); y < Math.min(other.h, this.h - dy); y++) for (let x = Math.max(0, -dx); x < Math.min(other.w, this.w - dx); x++) {
      const o = (y * other.w + x) * 4;
      if (other.data[o + 3] > 200) this.data.set(other.data.subarray(o, o + 4), ((dy + y) * this.w + dx + x) * 4);
    }
    return this;
  }

  /** Copia de `w` × `h` en la que cada píxel mide `punto`. */
  ampliado(w, h, punto) {
    const grande = new Lienzo(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = (Math.floor(y / punto) * this.w + Math.floor(x / punto)) * 4;
      grande.data.set(this.data.subarray(o, o + 4), (y * w + x) * 4);
    }
    return grande;
  }

  png() {
    const png = new PNG({ width: this.w, height: this.h });
    png.data = Buffer.from(this.data.buffer);
    return PNG.sync.write(png, { filterType: 0, deflateLevel: 9, deflateStrategy: 0 });
  }
}

/** Ruido repetible entre 0 y 1 para un punto. */
export function ruido(x, y, semilla = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(semilla + 1, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
}

/** Ruido suave: manchas de unos `escala` píxeles. */
export function manchas(x, y, escala, semilla = 0) {
  const fx = x / escala;
  const fy = y / escala;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const s = (t) => t * t * (3 - 2 * t);
  const u = s(fx - ix);
  const v = s(fy - iy);
  const n = (i, j) => ruido(ix + i, iy + j, semilla);
  return (n(0, 0) * (1 - u) + n(1, 0) * u) * (1 - v) + (n(0, 1) * (1 - u) + n(1, 1) * u) * v;
}

/** Azar repetible, para que los dibujos salgan idénticos cada vez. */
export function azar(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
