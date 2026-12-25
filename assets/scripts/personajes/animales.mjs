/** Los perros, con sus posturas, y el Pelusón. */
import { pelota, regalo } from '../efectos.mjs';
import { Lienzo, azar } from '../lienzo.mjs';
import { P } from '../paleta.mjs';
import { M } from '../volumen.mjs';

const PASO = { 0: [0, 0], 1: [2, 0], 2: [0, 2], 3: [0, 0] };

const PERROS = {
  zuco: { pelo: '#8a5534', sombra: '#6b3e26', claro: '#b27a50', collar: P.rojo },
  siro: { pelo: '#f6efe4', sombra: '#d8cbbb', claro: '#ffffff', collar: P.verde },
};

function perro(o, dir, n) {
  const c = new Lienzo(24, 22);
  const [a, b] = PASO[n];
  const oreja = (x) => c.rect(x, 2, 3, 6, o.pelo).rect(x + 1, 3, 1, 4, P.rosa);
  if (dir === 'side') {
    c.rect(5 + a, 16, 3, 5, o.sombra).rect(14 - b, 16, 3, 5, o.sombra);
    c.ellipse(10, 13.5, 7, 4.5, o.pelo).rect(5, 16, 11, 1, o.sombra).px(2, 11, o.pelo).px(2, 10, o.pelo);
    oreja(12);
    c.round(11, 5, 10, 10, o.pelo).round(17, 9, 5, 5, o.claro).rect(20, 9, 2, 2, P.linea);
    if (n === 3) c.rect(16, 9, 2, 1, P.linea); else c.rect(16, 7, 2, 3, P.linea).px(16, 7, P.blanco);
    c.rect(11, 14, 6, 2, o.collar).px(16, 16, P.oro);
  } else {
    c.ellipse(11.5, 14.5, 6.5, 5, o.pelo).rect(6, 17, 3, 4 - (a ? 1 : 0), o.sombra).rect(15, 17, 3, 4 - (b ? 1 : 0), o.sombra);
    oreja(4); oreja(17);
    c.round(4, 5, 16, 11, o.pelo);
    if (dir === 'up') c.rect(8, 7, 8, 1, o.claro).ellipse(11.5, 17, 2, 2, o.claro).rect(6, 15, 12, 1, o.collar);
    else {
      c.round(8, 9, 8, 6, o.claro).rect(10, 9, 4, 2, P.linea).rect(11, 11, 2, 2, o.sombra).rect(9, 13, 6, 1, o.sombra).rect(11, 14, 2, 2, P.rosa);
      for (const x of [6, 16]) if (n === 3) c.rect(x, 9, 2, 1, P.linea); else c.rect(x, 7, 2, 3, P.linea).px(x, 7, P.blanco);
      c.rect(6, 16, 12, 2, o.collar).rect(11, 17, 2, 2, P.oro);
    }
  }
  return c.outline(P.linea);
}

/** El Pelusón: una bola de pelo con patitas, dos mechones y bufanda a rayas. */
function peluson(dir, n) {
  const c = new Lienzo(26, 28);
  const [a, b] = PASO[n];
  const r = azar(7);
  const pelo = '#6cc04a';
  const claro = '#98dd62';
  const oscuro = '#438c3c';
  c.rect(8, 24, 4, 3 - (a ? 1 : 0), P.oroO).rect(14, 24, 4, 3 - (b ? 1 : 0), P.oroO);
  c.ellipse(12.5, 15, 10, 9.5, pelo);
  for (let i = 0; i < 40; i++) {
    const ang = (i / 40) * Math.PI * 2;
    if (i % 2) c.px(12.5 + Math.cos(ang) * 11, 15 + Math.sin(ang) * 10.4, pelo);
  }
  for (let i = 0; i < 46; i++) {
    const ang = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 9;
    const x = 12.5 + Math.cos(ang) * d;
    const y = 15 + Math.sin(ang) * d * 0.95;
    const tono = y < 14 ? claro : oscuro;
    c.px(x, y, tono).px(x, y + 1, tono);
  }
  c.rect(11, 2, 1, 5, pelo).rect(10, 1, 1, 2, claro).rect(14, 3, 1, 4, pelo).rect(15, 2, 1, 2, claro);
  for (let x = 4; x < 22; x++) c.rect(x, 19 + (x > 6 && x < 19 ? 1 : 0), 1, 3, Math.floor(x / 3) % 2 ? P.morado : P.oro);
  if (dir !== 'up') {
    const ojos = dir === 'side' ? [12, 18] : [6, 14];
    for (const x of ojos) {
      c.round(x, 8, 6, 7, P.blanco);
      if (n === 3) c.round(x, 8, 6, 7, oscuro).rect(x, 12, 6, 1, P.linea);
      else c.rect(x + (dir === 'side' ? 3 : 2), 10, 2, 3, P.linea);
    }
    const bx = dir === 'side' ? 15 : 10;
    c.rect(bx, 16, 6, 1, P.linea).rect(bx + 1, 17, 4, 1, P.rojoO).px(bx + 1, 17, P.blanco).px(bx + 4, 17, P.blanco).px(bx - 1, 15, P.linea).px(bx + 6, 15, P.linea);
  }
  return c.outline(P.linea);
}

/** Zuco sentado encima del regalo rojo, que no se ve bien hasta que se levanta. */
function zucoSentado(dir, n) {
  const c = new Lienzo(24, 34);
  c.paste(regalo(M.rojo, M.oro), 4, 18);
  const zuco = perro(PERROS.zuco, dir, n);
  for (let y = 0; y < zuco.h; y++) for (let x = 0; x < zuco.w; x++) {
    const i = (y * zuco.w + x) * 4;
    if (zuco.data[i + 3]) c.data.set(zuco.data.subarray(i, i + 4), i + zuco.w * 4);
  }
  return c;
}

/** Siro dormido de lado, con el regalo azul entre las patas. Igual desde cualquier lado. */
function siroDormido() {
  const o = PERROS.siro;
  const c = new Lienzo(36, 26);
  c.paste(regalo(M.azul, M.blanco), 16, 1);
  c.ellipse(20, 19, 12.5, 5.4, o.pelo).ellipse(29, 17.5, 4.5, 5, o.pelo).rect(33, 13, 2, 3, o.pelo).rect(12, 23, 17, 1, o.sombra);
  c.rect(3, 8, 3, 6, o.pelo).rect(4, 9, 1, 4, P.rosa).rect(13, 8, 3, 6, o.pelo).rect(14, 9, 1, 4, P.rosa);
  c.round(2, 11, 15, 11, o.pelo).round(5, 15, 8, 6, o.claro).rect(7, 15, 4, 2, P.linea).rect(6, 19, 6, 1, o.sombra);
  c.rect(4, 14, 3, 1, P.linea).rect(12, 14, 3, 1, P.linea).rect(5, 22, 9, 1, o.collar);
  c.round(17, 12, 9, 4, o.pelo).rect(18, 15, 7, 1, o.sombra).round(24, 19, 8, 4, o.claro);
  return c.outline(P.linea);
}

/** Siro con la pelota delante. El dibujo va centrado en Siro. */
function siroConPelota(dir, n) {
  const c = new Lienzo(42, 22);
  c.paste(perro(PERROS.siro, dir, n), 9, 0);
  const bola = new Lienzo(42, 22);
  pelota(bola, 36, 16, 3.6);
  bola.outline(P.linea);
  for (let i = 0; i < c.data.length; i += 4) if (bola.data[i + 3]) c.data.set(bola.data.subarray(i, i + 4), i);
  return c;
}

/** Una postura de cada uno: vista y fotograma. */
export const animales = (dir, n) => ({
  zuco: perro(PERROS.zuco, dir, n), siro: perro(PERROS.siro, dir, n), peluson: peluson(dir, n),
  zuco_sentado: zucoSentado(dir, n), siro_dormido: siroDormido(), siro_con_pelota: siroConPelota(dir, n),
});
