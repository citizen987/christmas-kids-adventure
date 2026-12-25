/** Convierte los archivos de `data/` en el contenido que usa el juego, y comprueba que todo encaja. */
import { COMPANION } from '../../src/logic/story/types.ts';
import type { Clue, Content } from '../../src/logic/types.ts';
import { ContentError, Node, type Problems } from './check.ts';
import { ClauseReader } from './clauses.ts';
import { compileFurniture, compileMap } from './map.ts';
import { compileMusic } from './music.ts';
import { readSources, type Sources } from './read.ts';
import { SoundReader } from './sounds.ts';
import { compileStory } from './story.ts';
import { ThingReader } from './things.ts';
import { compileTranslations } from './translations.ts';

/** `{menu: {new: "…"}}` → `{"menu.new": "…"}` */
function flatten(node: Node, prefix: string, out: Record<string, string>): void {
  for (const [key, child] of Object.entries(node.fields())) {
    if (typeof child.value === 'object') flatten(child, `${prefix}${key}.`, out);
    else out[prefix + key] = child.text();
  }
}

export function compile(sources: Sources = readSources()): Content {
  const problems: Problems = [];
  const file = (name: string) => new Node(sources[name], name, problems);
  const folder = (name: string) => Object.fromEntries(Object.keys(sources).filter((f) => f.startsWith(`${name}/`)).map((f) => [f.slice(name.length + 1, -'.yaml'.length), file(f)]));

  const texts: Record<string, string> = {};
  flatten(file('interfaz.yaml'), '', texts);
  const game = file('juego.yaml').fields(['idiomas', 'portada', 'inicio', 'acompanante', 'colecciones', 'capitulos', 'final']);

  const heroes: string[] = [];
  const things = new ThingReader();
  const companion = Array.isArray(game.acompanante.value) ? { lugar: game.acompanante, estados: game.estados } : game.acompanante.fields(['lugar', 'estados']);
  const placedCharacters: Content['map']['characters'] = [{ id: COMPANION, ...things.read(companion.lugar, companion.estados) }];
  const sounds = new SoundReader(file('sonidos.yaml'));
  const people = file('personajes.yaml').fields();
  for (const [id, node] of Object.entries(people)) {
    const c = node.fields(['nombre', 'lugar', 'protagonista', 'voz', 'cola', 'estados']);
    texts[`char.${id}`] = c.nombre.text();
    if (!c.voz.missing) sounds.voice(id, c.voz);
    if (c.protagonista.flag()) heroes.push(id);
    else placedCharacters.push({ id, ...(c.cola.flag() && { wags: true }), ...things.read(c.lugar, c.estados) });
  }
  if (heroes.length !== 2) file('personajes.yaml').fail(`hacen falta dos protagonistas y hay ${heroes.length}`);
  const characters = Object.keys(people);

  const collections = Object.entries(game.colecciones.missing ? {} : game.colecciones.fields()).map(([id, name]) => {
    texts[`collection.${id}`] = name.text();
    return { id, items: [] as string[] };
  });
  const placedItems: Content['map']['items'] = [];
  const items: string[] = [];
  const itemFile = file('objetos.yaml');
  /** Las de la carta nombran escenas y estancias: se leen al final. */
  const clues: { item: string; node: Node }[] = [];
  for (const [name, node] of Object.entries(itemFile.fields())) {
    const i = node.fields(['nombre', 'descripcion', 'coleccion', 'carta', 'lugar', 'lugares', 'estados']);
    if (!i.carta.missing) {
      if (i.coleccion.missing || !i.lugares.missing) i.carta.fail('solo en un objeto con «coleccion» y sin «lugares»');
      clues.push({ item: name, node: i.carta });
    }
    // Con «lugares» hay varios iguales: pelusa_1, pelusa_2…
    const spots = i.lugares.list();
    if (spots.length && !(i.lugar.missing && i.estados.missing)) node.fail('con «lugares» no puede llevar «lugar» ni «estados»');
    const ids = spots.length ? spots.map((_, n) => `${name}_${n + 1}`) : [name];
    const collection = i.coleccion.missing ? undefined : collections.find((c) => c.id === i.coleccion.one(collections.map((k) => k.id), 'la colección de juego.yaml'));
    ids.forEach((id, n) => {
      texts[`item.${id}`] = i.nombre.text();
      texts[`item.${id}.desc`] = i.descripcion.text();
      items.push(id);
      collection?.items.push(id);
      if (spots.length) placedItems.push({ id, look: name, ...spots[n].point() });
      else if (!i.lugar.missing || !i.estados.missing) placedItems.push({ id, ...things.read(i.lugar, i.estados) });
    });
  }
  for (const c of collections) if (c.items.length === 0) game.colecciones.fail(`ningún objeto es de la colección «${c.id}»`);

  const furniture = compileFurniture(file('mobiliario.yaml'), sounds);
  const rooms = folder('estancias');
  const map: Content['map'] = {
    ...compileMap(file('escenario.yaml'), rooms, furniture, things, sounds, texts),
    spawn: game.inicio.point(),
    characters: placedCharacters,
    items: placedItems,
  };

  const chapters = folder('guion');
  const order = game.capitulos.list().map((n) => n.one(Object.keys(chapters), 'el capítulo'));
  for (const id of Object.keys(chapters)) if (!order.includes(id)) game.capitulos.fail(`falta «${id}»: está en data/guion/ pero no se usaría`);
  // En la imagen del final también valen las posturas que alguien tenga en sus estados.
  const looks = placedCharacters.flatMap((c) => c.states?.flatMap((s) => s.look ?? []) ?? []);
  const end = game.final.fields(['si', 'imagen', 'titulo', 'texto', 'boton']);
  texts['end.title'] = end.titulo.text();
  texts['end.text'] = end.texto.text();
  texts['end.ok'] = end.boton.text();
  const clauses = new ClauseReader({
    characters, heroes, items, placedItems: placedItems.map((i) => i.id), collections, rooms: Object.keys(rooms), furniture: map.furniture,
    scenes: Object.entries(chapters).flatMap(([chapter, node]) => Object.keys(node.fields()).map((id) => `${chapter}.${id}`)),
  });
  things.finish(clauses);
  const story = compileStory(order.filter((id) => id in chapters).map((id) => [id, chapters[id]]), end.si, clauses, sounds, texts);
  const letter = clues.map(({ item, node }): Clue => {
    const c = node.fields(['dibujo', 'donde', 'si']);
    const name = c.dibujo.one([...characters, ...looks, ...Object.keys(furniture)], 'el personaje, la postura o el mueble');
    const when = clauses.conditions(c.si);
    if (when.length === 0) node.fail('falta «si»: desde cuándo se sabe');
    return { item, art: Object.hasOwn(furniture, name) ? `mueble/${name}` : `personaje/${name}/down/0`, room: clauses.ref(c.donde, 'estancia'), when };
  });
  clauses.finish(itemFile);
  const steps = sounds.steps(map.floors.map((f) => f.type));
  const languages = Object.entries(game.idiomas.fields()).map(([id, name]) => ({ id, name: name.text() }));
  if (languages.length === 0) game.idiomas.fail('hace falta al menos un idioma');
  const { texts: translated, missing } = compileTranslations(Object.values(folder('traducciones')), texts, languages.map((l) => l.id));
  const content: Content = {
    languages, texts: translated, untranslated: missing, map, furniture, heroes, characters, items, collections, letter,
    cover: game.portada.list().map((n) => n.one(characters, 'el personaje')),
    story,
    sounds: sounds.compiled,
    music: compileMusic(file('musica.yaml'), sounds),
    steps,
    ending: { art: end.imagen.list().map((n) => n.one([...characters, ...looks], 'el personaje')) },
  };
  if (problems.length) throw new ContentError(problems);
  return content;
}
