/** `caso.yaml`: la hoja que cuenta qué se sabe de cada objeto de una colección. */
import type { Casefile } from '../../src/logic/types.ts';
import type { Node } from './check.ts';
import type { ClauseReader } from './clauses.ts';

export function compileCasefile(node: Node, clauses: ClauseReader, texts: Record<string, string>): Casefile | undefined {
  if (node.missing) return undefined;
  const f = node.fields(['titulo', 'coleccion', 'si', 'objetos', 'sospechoso']);
  texts['case.title'] = f.titulo.text();
  const collection = clauses.ref(f.coleccion, 'coleccion');
  const items = clauses.known.collections.find((c) => c.id === collection)?.items ?? [];

  const entries = f.objetos.fields(items);
  for (const id of items) if (entries[id].missing) f.objetos.fail(`falta «${id}», que es de la colección «${collection}»`);
  const suspect = f.sospechoso.fields(['titulo', 'notas']);
  texts['case.suspect'] = suspect.titulo.text();
  const notes = suspect.notas.list();
  return {
    collection,
    when: clauses.conditions(f.si),
    entries: items.filter((id) => !entries[id].missing).map((id) => {
      const e = entries[id].fields(['perdido', 'descubierto', 'libre', 'recuperado']);
      const found = e.descubierto.fields(['si', 'dibujo', 'estados', 'texto']);
      const free = e.libre.fields(['dibujo', 'texto']);
      texts[`case.${id}.lost`] = e.perdido.text();
      texts[`case.${id}.found`] = found.texto.text();
      texts[`case.${id}.free`] = free.texto.text();
      texts[`case.${id}.back`] = e.recuperado.text();
      const looks = found.estados.list().map((node) => {
        const { si, dibujo } = node.fields(['si', 'dibujo']);
        if (si.list().length === 0) node.fail('falta «si»: cuándo está así');
        return { when: clauses.conditions(si), art: dibujo.text() };
      });
      return { item: id, found: clauses.conditions(found.si), art: found.dibujo.text(), looks, freeArt: free.dibujo.text() };
    }),
    notes: notes.map((note, i) => {
      const n = note.fields(['si', 'texto']);
      texts[`case.note.${i + 1}`] = n.texto.text();
      if (n.si.missing !== (i === notes.length - 1)) note.fail('todas llevan «si» menos la última, que sale cuando no se cumple ninguna');
      return clauses.conditions(n.si);
    }),
  };
}
