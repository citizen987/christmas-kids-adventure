/** PNG con paleta: el mismo dibujo, píxel a píxel, con un byte por punto en vez de cuatro. Para los más grandes, que el móvil guarda enteros. */
import { crc32, deflateSync } from 'node:zlib';

const trozo = (tipo, datos) => {
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'latin1'), datos]);
  const [largo, suma] = [Buffer.alloc(4), Buffer.alloc(4)];
  largo.writeUInt32BE(datos.length);
  suma.writeUInt32BE(crc32(cuerpo));
  return Buffer.concat([largo, cuerpo, suma]);
};

export function pngConPaleta({ w, h, data }) {
  const indices = new Map();
  const filas = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4;
    const color = data[o + 3] ? data.subarray(o, o + 4).join() : '0,0,0,0';
    if (!indices.has(color)) indices.set(color, indices.size);
    filas[y * (w + 1) + 1 + x] = indices.get(color);
  }
  if (indices.size > 256) throw new Error(`${indices.size} colores: con paleta caben 256`);
  const colores = [...indices.keys()].map((k) => k.split(',').map(Number));
  const cabecera = Buffer.alloc(13);
  cabecera.writeUInt32BE(w, 0);
  cabecera.writeUInt32BE(h, 4);
  cabecera.set([8, 3, 0, 0, 0], 8); // 8 bits por punto, con paleta
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    trozo('IHDR', cabecera), trozo('PLTE', Buffer.from(colores.flatMap((k) => k.slice(0, 3)))), trozo('tRNS', Buffer.from(colores.map((k) => k[3]))),
    trozo('IDAT', deflateSync(filas, { level: 9, memLevel: 9 })), trozo('IEND', Buffer.alloc(0)),
  ]);
}
