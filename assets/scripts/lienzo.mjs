/** Lienzo de píxeles mínimo y codificador PNG, sin dependencias. */
import { deflateSync, crc32 } from 'node:zlib';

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

  png() {
    const raw = Buffer.alloc((this.w * 4 + 1) * this.h);
    for (let y = 0; y < this.h; y++) {
      Buffer.from(this.data.buffer, y * this.w * 4, this.w * 4).copy(raw, y * (this.w * 4 + 1) + 1);
    }
    const chunk = (type, body) => {
      const head = Buffer.alloc(4);
      head.writeUInt32BE(body.length);
      const content = Buffer.concat([Buffer.from(type), body]);
      const crc = Buffer.alloc(4);
      crc.writeUInt32BE(crc32(content));
      return Buffer.concat([head, content, crc]);
    };
    const header = Buffer.alloc(13);
    header.writeUInt32BE(this.w, 0);
    header.writeUInt32BE(this.h, 4);
    header.set([8, 6, 0, 0, 0], 8);
    return Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk('IHDR', header), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
    ]);
  }
}

/** Azar repetible, para que el atlas salga idéntico cada vez. */
export function azar(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
