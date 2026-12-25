import { t } from '../../content.ts';
import { MAX_NAME_LENGTH } from '../../logic/save/state.ts';
import { button, el } from '../dom.ts';
import { picture, portrait } from '../picture.ts';

export function heroScreen(o: {
  /** Protagonistas a elegir, con su nombre de partida. */
  heroes: { id: string; name: string }[];
  onStart: (hero: string, name: string) => void; onBack: () => void;
}): HTMLElement {
  let selected = o.heroes[0];
  const input = el('input', {
    type: 'text', id: 'nombre', maxlength: MAX_NAME_LENGTH, autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done',
  });
  input.value = selected.name;
  const options = o.heroes.map((hero) =>
    el('button', { type: 'button', class: 'protagonista', 'data-testid': `hero-${hero.id}`, sound: 'elegir', onClick: () => select(hero) },
      picture(portrait(hero.id), 4), hero.name));
  const select = (hero: typeof selected) => {
    // Un nombre ya escrito a mano se conserva al cambiar de personaje.
    if (input.value.trim() === '' || input.value === selected.name) input.value = hero.name;
    selected = hero;
    options.forEach((b, i) => b.setAttribute('aria-pressed', String(o.heroes[i] === hero)));
  };
  select(selected);
  const form = el('form', { class: 'panel libro' },
    el('h2', {}, t('hero.title')),
    el('div', { class: 'protagonistas' }, ...options),
    el('label', { for: 'nombre' }, t('hero.name')), input,
    el('button', { type: 'submit', class: 'boton principal', sound: 'principal' }, t('hero.start')),
    button(t('hero.back'), o.onBack, '', 'volver'));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    input.blur();
    o.onStart(selected.id, input.value);
  });
  return el('section', { class: 'pantalla', 'data-testid': 'hero' }, form);
}
