/** Convierte los archivos de `data/` en el contenido que usa el juego, y comprueba que todo encaja. */
import { COMPANION } from '../../src/logic/story/types.ts';
import type { Content } from '../../src/logic/types.ts';
import { ContentError, Node, type Problems } from './check.ts';
import { compileFurniture, compileMap } from './map.ts';
import { readSources, type Sources } from './read.ts';
import { compileStory } from './story.ts';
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
  const game = file('juego.yaml').fields(['idiomas', 'portada', 'inicio', 'acompanante', 'capitulos', 'final']);

  const heroes: string[] = [];
  const placedCharacters = [{ id: COMPANION, ...game.acompanante.point() }];
  const people = file('personajes.yaml').fields();
  for (const [id, node] of Object.entries(people)) {
    const c = node.fields(['nombre', 'lugar', 'protagonista']);
    texts[`char.${id}`] = c.nombre.text();
    if (c.protagonista.flag()) heroes.push(id);
    else placedCharacters.push({ id, ...c.lugar.point() });
  }
  if (heroes.length !== 2) file('personajes.yaml').fail(`hacen falta dos protagonistas y hay ${heroes.length}`);
  const characters = Object.keys(people);

  const placedItems: Content['map']['items'] = [];
  const itemNodes = file('objetos.yaml').fields();
  for (const [id, node] of Object.entries(itemNodes)) {
    const i = node.fields(['nombre', 'descripcion', 'lugar']);
    texts[`item.${id}`] = i.nombre.text();
    texts[`item.${id}.desc`] = i.descripcion.text();
    if (!i.lugar.missing) placedItems.push({ id, ...i.lugar.point() });
  }
  const items = Object.keys(itemNodes);

  const furniture = compileFurniture(file('mobiliario.yaml'));
  const rooms = folder('estancias');
  const map: Content['map'] = {
    ...compileMap(file('escenario.yaml'), rooms, furniture, texts),
    spawn: game.inicio.point(),
    characters: placedCharacters,
    items: placedItems,
  };

  const chapters = folder('guion');
  const order = game.capitulos.list().map((n) => n.one(Object.keys(chapters), 'el capítulo'));
  for (const id of Object.keys(chapters)) if (!order.includes(id)) game.capitulos.fail(`falta «${id}»: está en data/guion/ pero no se usaría`);
  const end = game.final.fields(['si', 'imagen', 'titulo', 'texto', 'boton']);
  texts['end.title'] = end.titulo.text();
  texts['end.text'] = end.texto.text();
  texts['end.ok'] = end.boton.text();
  const story = compileStory(
    order.filter((id) => id in chapters).map((id) => [id, chapters[id]]),
    end.si,
    { characters, heroes, items, placedItems: placedItems.map((i) => i.id), rooms: Object.keys(rooms), furniture: map.furniture },
    texts,
  );
  const languages = Object.entries(game.idiomas.fields()).map(([id, name]) => ({ id, name: name.text() }));
  if (languages.length === 0) game.idiomas.fail('hace falta al menos un idioma');
  const { texts: translated, missing } = compileTranslations(Object.values(folder('traducciones')), texts, languages.map((l) => l.id));
  const content: Content = {
    languages, texts: translated, untranslated: missing, map, furniture, heroes, characters, items,
    cover: game.portada.list().map((n) => n.one(characters, 'el personaje')),
    story,
    ending: { art: end.imagen.one(characters, 'el personaje') },
  };
  if (problems.length) throw new ContentError(problems);
  return content;
}
