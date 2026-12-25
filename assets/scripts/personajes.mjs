/** Personajes: 3 vistas (de frente, de espaldas, de lado) × 4 fotogramas (quieto, paso, paso, parpadeo). */
import { Lienzo, azar } from './lienzo.mjs';
import { P } from './paleta.mjs';

const W = 20;
const H = 32;
const PASO = { 0: [0, 0], 1: [2, 0], 2: [0, 2], 3: [0, 0] };

const GENTE = {
  aleix: { nino: true, pelo: '#6b3f26', peloC: '#8a5634', corte: 'corto', ropa: P.rojo, ropaO: P.rojoO, franja: P.blanco, pantalon: P.azulO },
  nora: { nino: true, pelo: '#a35a2a', peloC: '#c67a3e', corte: 'coletas', ropa: P.verde, ropaO: P.verdeO, franja: P.oro, pantalon: P.rojoO },
  roman: { pelo: '#d9d9e0', peloC: '#ffffff', corte: 'calvo', bigote: true, gafas: true, ropa: P.oroO, ropaO: '#95601f', chaleco: P.verdeO, pantalon: P.carbon },
  elisa: { pelo: '#cfcbd8', peloC: '#f1eef6', corte: 'mono', gafas: true, ropa: P.morado, ropaO: P.moradoO, delantal: P.blanco, pantalon: P.moradoO },
  damian: { pelo: '#3a2a2a', peloC: '#574040', corte: 'corto', barba: true, ropa: P.azul, ropaO: P.azulO, franja: P.blanco, pantalon: '#5a4636' },
  livia: { pelo: '#5a3324', peloC: '#7c4a33', corte: 'largo', ropa: P.rojoC, ropaO: P.rojo, bufanda: P.oro, pantalon: P.carbon },
  sira: { pelo: '#e0b04e', peloC: '#f6d27c', corte: 'media', ropa: '#3f9a9a', ropaO: '#2a6e73', bufanda: P.rojo, pantalon: P.azulO },
  bruno: { pelo: '#7a3b24', peloC: '#9c5434', corte: 'gorro', barba: true, ropa: P.verdeO, ropaO: '#143f31', bufanda: P.rojo, pantalon: '#5a4636' },
};

function persona(o, dir, n) {
  const c = new Lienzo(W, H);
  const pierna = o.nino ? 3 : 5;
  const cuerpo = o.nino ? 6 : 8;
  const ancho = o.nino ? 8 : 10;
  const [izq, der] = PASO[n];
  const bote = izq || der ? 1 : 0;
  const suelo = 31;
  const yCuerpo = suelo - pierna - cuerpo - bote;
  const x0 = 10 - ancho / 2;
  const lado = dir === 'side';

  // Piernas y zapatos
  const pata = (x, sube) => c.rect(x, yCuerpo + cuerpo, 3, pierna + bote - sube, o.pantalon).rect(x, suelo - sube - 1, 3, 1, '#4a2f2a');
  if (lado) {
    pata(8 - (izq ? 2 : 0) + (der ? 2 : 0), der ? 1 : 0);
    pata(9 + (izq ? 2 : 0) - (der ? 2 : 0), izq ? 1 : 0);
  } else {
    pata(x0 + 1, izq);
    pata(x0 + ancho - 4, der);
  }

  // Tronco
  const bx = lado ? x0 + 1 : x0;
  const bw = lado ? ancho - 2 : ancho;
  c.rect(bx, yCuerpo, bw, cuerpo, o.ropa).rect(bx, yCuerpo + cuerpo - 1, bw, 1, o.ropaO);
  if (o.franja) for (let x = bx; x < bx + bw; x++) c.px(x, yCuerpo + 3 + (x % 2), o.franja);
  if (o.chaleco) c.rect(bx, yCuerpo, 3, cuerpo, o.chaleco).rect(bx + bw - 3, yCuerpo, 3, cuerpo, o.chaleco);
  if (o.delantal && dir !== 'up') c.rect(lado ? bx + bw - 4 : bx + 2, yCuerpo + 2, lado ? 4 : bw - 4, cuerpo - 1, o.delantal);

  // Brazos
  const brazo = (x, dy) => c.rect(x, yCuerpo + 1 + dy, 2, cuerpo - 3, o.ropaO).rect(x, yCuerpo + cuerpo - 2 + dy, 2, 2, P.piel);
  if (lado) brazo(9 + (izq ? -2 : 0) + (der ? 2 : 0), 0);
  else {
    brazo(x0 - 1, der ? -1 : 0);
    brazo(x0 + ancho - 1, izq ? -1 : 0);
  }

  // Cabeza
  const hy = yCuerpo - 11;
  const hx = 4;
  c.round(hx, hy, 12, 12, P.piel);
  if (dir !== 'up') c.rect(hx + 2, hy + 11, 8, 1, P.pielO);
  pelo(c, o, dir, hx, hy);
  cara(c, o, dir, hx, hy, n === 3);
  if (o.bufanda) {
    c.rect(lado ? 6 : 5, yCuerpo, lado ? 8 : 10, 2, o.bufanda);
    c.rect(dir === 'down' ? 12 : 6, yCuerpo + 2, 2, 3, o.bufanda);
  }
  return c.outline(P.linea);
}

function pelo(c, o, dir, x, y) {
  const { pelo: p, peloC: l, corte } = o;
  const atras = dir === 'up';
  const lado = dir === 'side';
  if (corte === 'calvo') {
    if (atras) c.rect(x, y + 5, 12, 5, p).rect(x + 1, y + 5, 10, 1, l);
    else if (lado) c.rect(x, y + 5, 5, 5, p);
    else c.rect(x, y + 5, 2, 4, p).rect(x + 10, y + 5, 2, 4, p);
    c.rect(x + 7, y + 1, 2, 1, '#ffe2c4');
    return;
  }
  // Casquete común
  c.round(x, y - 1, 12, 5, p).rect(x + 3, y, 5, 1, l);
  if (atras) c.round(x, y, 12, 10, p).rect(x + 3, y + 1, 5, 1, l);
  else if (lado) c.rect(x, y + 3, 5, 5, p);
  else c.rect(x, y + 3, 2, 3, p).rect(x + 10, y + 3, 2, 3, p).px(x + 3, y + 4, p).px(x + 4, y + 4, p).px(x + 7, y + 4, p);

  if (corte === 'corto') c.px(x + 5, y - 2, p).px(x + 6, y - 2, p).px(x + 7, y - 3, p);
  if (corte === 'largo') {
    if (lado) c.rect(x - 1, y + 3, 5, 11, p);
    else c.rect(x - 1, y + 3, 2, 11, p).rect(x + 11, y + 3, 2, 11, p);
    if (atras) c.rect(x, y + 8, 12, 6, p);
  }
  if (corte === 'media') {
    if (lado) c.rect(x - 1, y + 3, 5, 7, p);
    else c.rect(x - 1, y + 3, 2, 7, p).rect(x + 11, y + 3, 2, 7, p);
    if (!lado) c.rect(x + 9, y + 2, 2, 1, P.rojo);
  }
  if (corte === 'coletas') {
    const coleta = (cx) => c.round(cx, y + 3, 3, 6, p).rect(cx, y + 3, 3, 1, P.rojo);
    if (lado) coleta(x - 2);
    else { coleta(x - 3); coleta(x + 12); }
  }
  if (corte === 'mono') c.round(lado ? x : x + 3, y - 5, 6, 5, p).rect(lado ? x + 2 : x + 5, y - 4, 2, 1, l);
  if (corte === 'gorro') {
    c.round(x, y - 2, 12, 5, P.rojo).rect(x, y + 2, 12, 2, P.blanco);
    c.rect(x + 5, y - 4, 3, 3, P.blanco);
  }
}

function cara(c, o, dir, x, y, parpadeo) {
  if (dir === 'up') return;
  const ojos = dir === 'side' ? [x + 9] : [x + 3, x + 8];
  if (o.barba) {
    if (dir === 'side') c.rect(x + 4, y + 8, 8, 4, o.pelo);
    else c.rect(x, y + 7, 2, 4, o.pelo).rect(x + 1, y + 9, 10, 3, o.pelo);
  }
  for (const e of ojos) {
    if (parpadeo) c.rect(e, y + 7, 1, 1, P.linea);
    else c.rect(e, y + 5, 1, 3, P.linea);
    if (o.gafas) c.px(e - 1, y + 6, P.oroO).px(e + 1, y + 6, P.oroO).rect(e - 1, y + 4, 3, 1, P.oroO).rect(e - 1, y + 8, 3, 1, P.oroO);
  }
  if (dir === 'side') {
    c.px(x + 12, y + 7, P.piel).px(x + 8, y + 9, P.rosa).px(x + 10, y + 9, P.rojoO);
    if (o.bigote) c.rect(x + 8, y + 9, 4, 1, o.peloC);
  } else {
    c.px(x + 2, y + 9, P.rosa).px(x + 9, y + 9, P.rosa).rect(x + 5, y + 9, 2, 1, o.barba ? P.rosa : P.rojoO);
    if (o.bigote) c.rect(x + 3, y + 9, 6, 1, o.peloC).px(x + 2, y + 10, o.peloC).px(x + 9, y + 10, o.peloC);
  }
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

export function personajes() {
  const out = {};
  for (const dir of ['down', 'up', 'side']) {
    for (let n = 0; n < 4; n++) {
      for (const [id, o] of Object.entries(GENTE)) out[`${id}/${dir}/${n}`] = persona(o, dir, n);
      for (const [id, o] of Object.entries(PERROS)) out[`${id}/${dir}/${n}`] = perro(o, dir, n);
      out[`peluson/${dir}/${n}`] = peluson(dir, n);
    }
  }
  return out;
}
