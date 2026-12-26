/** Un sitio de mentira donde publicar una versión detrás de otra, como en GitHub Pages, y con cortes de conexión. */
import { readdirSync, readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';

const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
/** Como en GitHub Pages, el juego está en una subcarpeta. */
const BASE = '/juego/';
type Files = Map<string, Buffer>;

export function compiled(): Files {
  return new Map((readdirSync('dist', { recursive: true, withFileTypes: true })).filter((f) => f.isFile())
    .map((f) => [join(f.parentPath, f.name).slice('dist/'.length), readFileSync(join(f.parentPath, f.name))]));
}

/** La misma, como si fuera una versión posterior: otro número y otra huella en cada archivo, así que los viejos ya no existen. */
export function later(files: Files, version: string): Files {
  const build = /<meta name="build" content="([^"]+)"/.exec(files.get('index.html')!.toString())![1];
  const old = build.slice(0, build.lastIndexOf('-'));
  const stamp = version.replaceAll('.', '');
  const names = [...files.keys()].filter((f) => f.startsWith('assets/')).map((f) => f.slice('assets/'.length));
  const renamed = (name: string) => name.replace(/(\.\w+)$/, `${stamp}$1`);
  return new Map([...files].map(([file, data]) => {
    const to = file.startsWith('assets/') ? `assets/${renamed(file.slice('assets/'.length))}` : file;
    if (!/\.(js|css|html|webmanifest)$/.test(file)) return [to, data];
    let text = data.toString().replaceAll(build, `${version}-x`).replaceAll(old, version);
    for (const name of names) text = text.replaceAll(name, renamed(name));
    return [to, Buffer.from(text)];
  }));
}

export class Site {
  /** `cortada`: no hay conexión. `colgada`: parece que la hay, pero no llega nada. */
  network: 'bien' | 'cortada' | 'colgada' = 'bien';
  /** Archivos que ahora no se pueden bajar. */
  broken: (file: string) => boolean = () => false;
  readonly asked: string[] = [];
  private server!: Server;

  constructor(public files: Files) {}

  async open(): Promise<string> {
    this.server = createServer((request, response) => {
      const path = new URL(request.url!, 'http://x').pathname;
      const file = path.slice(BASE.length) || 'index.html';
      this.asked.push(file);
      if (this.network === 'cortada') return void request.socket.destroy();
      if (this.network === 'colgada') return;
      const data = path.startsWith(BASE) && !this.broken(file) ? this.files.get(file) : undefined;
      response.writeHead(data ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'text/plain', 'cache-control': 'max-age=600' });
      response.end(data);
    });
    await new Promise<void>((done) => this.server.listen(0, done));
    return `http://localhost:${(this.server.address() as AddressInfo).port}${BASE}`;
  }

  close(): void {
    this.server.closeAllConnections();
    this.server.close();
  }
}
