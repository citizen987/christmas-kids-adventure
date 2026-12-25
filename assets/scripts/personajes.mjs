/** Personajes: 3 vistas (de frente, de espaldas, de lado) × 4 fotogramas (quieto, paso, paso, parpadeo). */
import { Lienzo, azar } from './lienzo.mjs';
import { pelota, regalo } from './efectos.mjs';
import { P } from './paleta.mjs';
import { M, iluminar } from './volumen.mjs';

const W = 34;
const H = 46;
const PASO = { 0: [0, 0], 1: [2, 0], 2: [0, 2], 3: [0, 0] };

/**
 * Cada cual con su cuerpo: `pierna` y `cuerpo` son alturas; `hombros` y `barriga`,
 * anchuras; `cabeza`, ancho y alto.
 */
const GENTE = {
  aleix: { pierna: 4, cuerpo: 8, hombros: 9, barriga: 9, cabeza: [13, 12], pelo: '#6b3f26', peloC: '#8a5634', corte: 'corto', ropa: P.rojo, ropaO: P.rojoO, franja: P.blanco, pantalon: P.azulO },
  nora: { pierna: 4, cuerpo: 8, hombros: 8, barriga: 9, cabeza: [13, 12], pelo: '#a35a2a', peloC: '#c67a3e', corte: 'coletas', ropa: P.verde, ropaO: P.verdeO, franja: P.oro, pantalon: P.rojoO },
  roman: { pierna: 4, cuerpo: 13, hombros: 15, barriga: 23, cabeza: [14, 13], pelo: '#d9d9e0', peloC: '#ffffff', corte: 'calvo', bigote: true, gafas: true, ropa: P.oroO, ropaO: '#95601f', chaleco: P.verdeO, pantalon: P.carbon },
  elisa: { pierna: 2, cuerpo: 10, hombros: 10, barriga: 14, cabeza: [12, 12], pelo: '#cfcbd8', peloC: '#f1eef6', corte: 'mono', gafas: true, ropa: P.morado, ropaO: P.moradoO, delantal: P.blanco, pantalon: P.moradoO },
  damian: { pierna: 9, cuerpo: 12, hombros: 13, barriga: 11, cabeza: [12, 13], pelo: '#3a2a2a', peloC: '#5d4545', corte: 'corto', barba: 3, ropa: P.azul, ropaO: P.azulO, franja: P.blanco, pantalon: '#5a4636' },
  livia: { pierna: 7, cuerpo: 10, hombros: 10, barriga: 10, cabeza: [12, 12], pelo: '#5a3324', peloC: '#7c4a33', corte: 'largo', ropa: P.rojoC, ropaO: P.rojo, bufanda: P.oro, pantalon: P.carbon },
  sira: { pierna: 9, cuerpo: 11, hombros: 9, barriga: 8, cabeza: [11, 12], pelo: '#e0b04e', peloC: '#f6d27c', corte: 'media', ropa: '#3f9a9a', ropaO: '#2a6e73', bufanda: P.rojo, pantalon: P.azulO },
  bruno: { pierna: 6, cuerpo: 13, hombros: 18, barriga: 17, cabeza: [13, 12], pelo: '#8a4426', peloC: '#b06236', corte: 'gorro', barba: 6, ropa: P.verdeO, ropaO: '#143f31', pantalon: '#5a4636' },
};

function persona(o, dir, n) {
  const c = new Lienzo(W, H);
  const cx = W / 2;
  const suelo = H - 1;
  const [izq, der] = PASO[n];
  const bote = izq || der ? 1 : 0;
  const lado = dir === 'side';
  const [hw, hh] = o.cabeza;
  const yCuerpo = suelo - o.pierna - o.cuerpo - bote;
  // De lado el tronco es más estrecho, pero la barriga se nota igual.
  const hombros = lado ? Math.round(o.hombros * 0.72) : o.hombros;
  const barriga = lado ? Math.round(o.barriga * 0.86) : o.barriga;
  const pie = Math.max(3, Math.round(o.hombros / 3.4));

  // Piernas y zapatos
  const pata = (x, sube) => c.rect(x, yCuerpo + o.cuerpo - 2, pie, o.pierna + 2 + bote - sube, o.pantalon)
    .rect(x, suelo - sube - 2, pie + (lado ? 1 : 0), 2, '#4a2f2a');
  if (lado) {
    pata(cx - pie / 2 - (izq ? 3 : 0) + (der ? 2 : 0), der ? 1 : 0);
    pata(cx - pie / 2 + (izq ? 2 : 0) - (der ? 3 : 0), izq ? 1 : 0);
  } else {
    const hueco = Math.max(1, Math.round(o.barriga / 9));
    pata(cx - hueco - pie, izq);
    pata(cx + hueco, der);
  }

  // Tronco: de los hombros a la barriga, fila a fila
  const ancho = (j) => {
    const t = j / (o.cuerpo - 1);
    const curva = Math.sin(Math.min(1, t * 1.25) * Math.PI / 2);
    // Las barrigas grandes se recogen por abajo, como una pelota.
    const redonda = o.barriga > o.hombros + 3;
    const desdeAbajo = o.cuerpo - 1 - j;
    const cierre = redonda ? [6, 3, 1][desdeAbajo] ?? (j === 0 ? 2 : 0) : j === 0 || desdeAbajo === 0 ? 2 : 0;
    return Math.round((hombros + (barriga - hombros) * curva) / 2) * 2 - cierre;
  };
  const adelante = lado && o.barriga > o.hombros + 4 ? 2 : 0;
  for (let j = 0; j < o.cuerpo; j++) {
    const w = ancho(j);
    const x = cx - w / 2 + Math.round(adelante * Math.sin((j / o.cuerpo) * Math.PI));
    const y = yCuerpo + j;
    c.rect(x, y, w, 1, j >= o.cuerpo - 2 ? o.ropaO : o.ropa);
    if (o.franja && (j === 3 || j === 4)) for (let i = 0; i < w; i++) if ((x + i + j) % 2) c.px(x + i, y, o.franja);
    if (o.chaleco) {
      const solapa = Math.max(3, Math.round(w * 0.3));
      if (dir === 'up') c.rect(x, y, w, 1, o.chaleco);
      else c.rect(x, y, solapa, 1, o.chaleco).rect(lado ? x : x + w - solapa, y, solapa, 1, o.chaleco);
    }
    if (o.delantal && dir !== 'up' && j > 1) c.rect(lado ? x + w - 5 : x + 3, y, lado ? 5 : w - 6, 1, j === 5 ? P.nieveO : o.delantal);
  }
  if (o.chaleco && dir === 'down') c.px(cx, yCuerpo + 5, P.oro).px(cx, yCuerpo + 8, P.oro);

  // Brazos
  const largo = Math.max(4, o.cuerpo - 4);
  const brazo = (x, dy) => c.suave(x, yCuerpo + 1 + dy, 3, largo, 1, o.ropaO).rect(x, yCuerpo + largo + dy, 3, 2, P.piel);
  if (lado) brazo(cx - 2 + (izq ? -3 : 0) + (der ? 3 : 0), 0);
  else {
    const fuera = Math.max(hombros, ancho(Math.floor(o.cuerpo / 2))) / 2;
    brazo(cx - fuera - 2, der ? -1 : 0);
    brazo(cx + fuera - 1, izq ? -1 : 0);
  }
  if (o.bufanda) {
    const w = hombros + 1;
    c.suave(cx - w / 2, yCuerpo - 1, w, 4, 1, o.bufanda).rect(dir === 'down' ? cx + 1 : cx - 4, yCuerpo + 2, 3, 5, o.bufanda);
  }

  // Cabeza
  const x = Math.round(cx - hw / 2);
  const y = yCuerpo - hh + 1;
  c.suave(x, y, hw, hh, 4, P.piel);
  if (dir !== 'up') c.rect(x + 3, y + hh - 1, hw - 6, 1, P.pielO);
  if (o.barba && dir !== 'up') barba(c, o, lado, x, y);
  pelo(c, o, dir, x, y);
  cara(c, o, dir, x, y, n === 3);
  return c.outline(P.linea);
}

/** Barba entera: baja por las patillas, cubre la mandíbula y cuelga `o.barba` píxeles. */
function barba(c, o, lado, x, y) {
  const [hw, hh] = o.cabeza;
  const izquierda = lado ? x + 3 : x;
  const w = lado ? hw - 3 : hw;
  c.rect(izquierda, y + 5, lado ? 2 : 1, 4, o.pelo);
  if (!lado) c.rect(x + hw - 1, y + 5, 1, 4, o.pelo);
  c.suave(izquierda, y + 8, w, hh - 8 + o.barba, 4, o.pelo).rect(izquierda, y + 8, w, 2, o.pelo);
  // Mechones claros y boca dentro de la barba.
  for (let i = 2; i < w - 2; i += 3) c.rect(izquierda + i, y + hh - 1, 1, Math.max(1, o.barba - 1), o.peloC);
}

function pelo(c, o, dir, x, y) {
  const { pelo: p, peloC: l, corte } = o;
  const [w, h] = o.cabeza;
  const atras = dir === 'up';
  const lado = dir === 'side';
  if (corte === 'calvo') {
    if (atras) c.suave(x - 1, y + 5, w + 2, 6, 2, p).rect(x + 1, y + 5, w - 2, 1, l);
    else if (lado) c.suave(x - 1, y + 4, 6, 7, 2, p);
    else c.suave(x - 1, y + 5, 3, 5, 1, p).suave(x + w - 2, y + 5, 3, 5, 1, p);
    c.rect(x + w - 6, y + 1, 3, 1, '#ffe2c4');
    return;
  }
  // Casquete común, redondeado
  c.suave(x, y - 1, w, 7, 4, p);
  if (!atras) c.rect(x + 2, y + 4, w - 4, 2, P.piel);
  if (atras) c.suave(x, y - 1, w, h - 1, 4, p);
  else if (lado) c.suave(x, y, 5, 9, 2, p);
  else if (o.barba) c.rect(x, y + 3, 1, 3, p).rect(x + w - 1, y + 3, 1, 3, p).rect(x + 2, y + 4, w - 4, 1, l);
  else c.rect(x, y + 3, 2, 3, p).rect(x + w - 2, y + 3, 2, 3, p).rect(x + 3, y + 4, 2, 1, p).px(x + 7, y + 4, p);
  c.rect(x + 3, y, 5, 1, l);

  if (corte === 'corto') c.rect(x + 4, y - 2, 5, 1, p).rect(x + 6, y - 3, 2, 1, p);
  if (corte === 'largo') {
    if (lado) c.suave(x - 1, y + 2, 6, 15, 2, p);
    else if (atras) c.suave(x - 1, y + 2, w + 2, 15, 3, p).rect(x + 3, y + 4, 1, 9, l).rect(x + 8, y + 5, 1, 8, l);
    else c.suave(x - 1, y + 2, 3, 14, 1, p).suave(x + w - 2, y + 2, 3, 14, 1, p);
  }
  if (corte === 'media') {
    if (lado) c.suave(x - 1, y + 2, 6, 9, 2, p);
    else if (atras) c.suave(x - 1, y + 2, w + 2, 9, 3, p);
    else c.suave(x - 1, y + 2, 3, 9, 1, p).suave(x + w - 2, y + 2, 3, 9, 1, p).rect(x + w - 4, y + 2, 2, 1, P.rojo);
  }
  if (corte === 'coletas') {
    const coleta = (cx) => c.suave(cx, y + 3, 4, 8, 2, p).rect(cx + 1, y + 3, 2, 1, P.rojo).px(cx + 1, y + 5, l);
    if (lado) coleta(x - 3);
    else { coleta(x - 4); coleta(x + w); }
  }
  if (corte === 'mono') c.ellipse(lado ? x + 2 : x + w / 2 - 0.5, y - 3, 3.5, 3, p).rect(lado ? x + 1 : x + 4, y - 5, 2, 1, l);
  if (corte === 'gorro') {
    c.suave(x - 1, y - 3, w + 2, 7, 4, P.rojo).suave(x - 1, y + 2, w + 2, 3, 1, P.blanco).rect(x + 3, y - 2, 4, 1, P.rojoC);
    c.ellipse(x + w / 2 - 0.5, y - 4, 2, 2, P.blanco);
  }
}

function cara(c, o, dir, x, y, parpadeo) {
  if (dir === 'up') return;
  const [w] = o.cabeza;
  const lado = dir === 'side';
  const m = x + Math.floor(w / 2);
  const ojos = lado ? [x + w - 3] : [m - 3, m + 2 + (w % 2)];
  for (const e of ojos) {
    if (parpadeo) c.rect(e, y + 7, 1, 1, P.linea);
    else c.rect(e, y + 5, 1, 3, P.linea);
    if (o.gafas) c.rect(e - 1, y + 4, 3, 1, P.oroO).rect(e - 1, y + 8, 3, 1, P.oroO).rect(e < m ? e - 2 : e + 2, y + 5, 1, 3, P.oroO).px(m, y + 6, P.oroO).px(m - 1, y + 6, P.oroO);
  }
  if (lado) {
    c.px(x + w, y + 7, P.piel);
    if (o.barba) c.rect(x + w - 4, y + 8, 4, 1, o.peloC).rect(x + w - 3, y + 10, 2, 1, P.rosa);
    else c.px(x + w - 5, y + 9, P.rosa).rect(x + w - 3, y + 10, 2, 1, P.rojoO);
    if (o.bigote) c.suave(x + w - 5, y + 9, 6, 3, 1, o.peloC);
    return;
  }
  const boca = m - 1;
  if (o.barba) {
    c.rect(m - 3, y + 8, 6 + (w % 2), 1, o.peloC).rect(boca, y + 10, 2 + (w % 2), 1, P.rosa);
    return;
  }
  c.rect(x + 1, y + 8, 2, 1, P.rosa).rect(x + w - 3, y + 8, 2, 1, P.rosa).rect(boca, y + 10, 2 + (w % 2), 1, P.rojoO);
  if (o.bigote) c.suave(m - 4, y + 9, 8, 3, 1, o.peloC).px(m - 5, y + 11, o.peloC).px(m + 4, y + 11, o.peloC);
}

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

/** Una hoja por personaje: filas de frente, de espaldas y de lado; cuatro fotogramas por fila. */
function hoja(dibujos) {
  const { w, h } = dibujos[0];
  const c = new Lienzo(w * 4, h * 3);
  for (const d of dibujos) iluminar(d, [0, 0, w, h], P.linea);
  dibujos.forEach((d, i) => c.paste(d, (i % 4) * w, Math.floor(i / 4) * h));
  return c;
}

export function personajes() {
  const out = {};
  for (const dir of ['down', 'up', 'side']) {
    for (let n = 0; n < 4; n++) {
      for (const [id, o] of Object.entries(GENTE)) (out[id] ??= []).push(persona(o, dir, n));
      for (const [id, o] of Object.entries(PERROS)) (out[id] ??= []).push(perro(o, dir, n));
      (out.zuco_sentado ??= []).push(zucoSentado(dir, n));
      (out.siro_dormido ??= []).push(siroDormido());
      (out.siro_con_pelota ??= []).push(siroConPelota(dir, n));
      (out.peluson ??= []).push(peluson(dir, n));
    }
  }
  return Object.fromEntries(Object.entries(out).map(([id, dibujos]) => [id, hoja(dibujos)]));
}
