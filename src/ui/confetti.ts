/** Confeti de la fiesta final: sale de las dos esquinas de abajo, cae y se acaba. */
import { calm } from '../motion.ts';
import { el } from './dom.ts';

const COLORS = ['#e0474c', '#f6c445', '#4fae5a', '#fff3dc', '#5aa7e0'];
const PIECES = 110;
const SECONDS = 6;
const GRAVITY = 150;
/** Lo que mide un píxel del confeti en la página. */
const PIXEL = 2;

interface Piece { x: number; y: number; vx: number; vy: number; turn: number; spin: number; color: string; delay: number }

const between = (a: number, b: number) => a + Math.random() * (b - a);

function launch(width: number, height: number): Piece[] {
  return Array.from({ length: PIECES }, (_, i) => {
    const left = i % 2 === 0;
    return {
      x: left ? 0 : width, y: height * 0.95,
      vx: between(0.1, 1.5) * width * (left ? 1 : -1),
      vy: -Math.sqrt(2 * GRAVITY * height * between(0.3, 0.95)),
      turn: between(0, 6), spin: between(4, 9), color: COLORS[i % COLORS.length], delay: between(0, 0.5),
    };
  });
}

/** Un lienzo que no estorba a los toques. Se quita solo al acabar. */
export function confetti(): HTMLCanvasElement | undefined {
  if (calm.matches) return undefined;
  const canvas = el('canvas', { class: 'confeti', 'aria-hidden': 'true', 'data-testid': 'confetti' });
  let pieces: Piece[] = [];
  let start = 0;
  let last = 0;
  const draw = (now: number) => {
    if (!canvas.isConnected) return;
    if (!start) {
      start = last = now;
      canvas.width = Math.ceil(canvas.clientWidth / PIXEL);
      canvas.height = Math.ceil(canvas.clientHeight / PIXEL);
      pieces = launch(canvas.width, canvas.height);
    }
    const age = (now - start) / 1000;
    const seconds = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (age > SECONDS) { canvas.remove(); return; }
    const context = canvas.getContext('2d')!;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.globalAlpha = Math.min(1, SECONDS - age);
    for (const p of pieces) {
      if (age < p.delay) continue;
      // El papel se frena en el aire y acaba cayendo despacio, balanceándose.
      p.vx *= 1 - 2.2 * seconds;
      p.vy = Math.min(p.vy + GRAVITY * seconds, 75);
      p.turn += p.spin * seconds;
      p.x += (p.vx + Math.sin(p.turn * 0.6) * 10) * seconds;
      p.y += p.vy * seconds;
      context.fillStyle = p.color;
      // Al girar se ve de cara o de canto.
      context.fillRect(Math.round(p.x), Math.round(p.y), 4, 1 + Math.round(Math.abs(Math.cos(p.turn)) * 4));
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  return canvas;
}
