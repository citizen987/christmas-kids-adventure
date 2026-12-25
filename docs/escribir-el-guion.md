# Cómo escribir el guion

Todo lo que pasa en el juego se escribe en `data/guion/`, sin tocar código. Cada archivo es un **capítulo** y cada capítulo tiene **escenas**. Se puede reescribir, partir o borrar cualquiera.

Tras un cambio, `npm run datos` comprueba en un segundo que todo encaja y dice en qué archivo y escena está cada fallo. Con errores, el juego no se publica.

## Una escena

```yaml
elisa_permiso:                 # nombre, sin repetir en el capítulo
  cuando: {hablar: elisa}      # qué la provoca
  si: [{no: {tiene: galleta}}] # opcional: solo si se cumple todo
  dice:                        # opcional: frases, una por pantalla
    - ¿Quieres la galleta, {hero}?
    - yo: Es para una emergencia.
    - Pues llévatela.
  hace: [{marcar: permiso}]    # opcional: qué cambia después
  repite: true                 # opcional: puede salir más de una vez
```

### `cuando`

| Se escribe | Pasa al… |
|---|---|
| `{hablar: elisa}` | tocar a un personaje |
| `{coger: galleta}` | tocar un objeto. Sin escena, se coge y ya está; con escena, solo se coge si `hace` lo da |
| `{entrar: cocina}` | entrar en una estancia |
| `{tocar: reloj}` | tocar un mueble. Si hay varios iguales, `{tocar: planta, en: bano}` elige la estancia |
| `{usar: galleta, con: zuco}` | usar un objeto con un personaje, otro objeto o un mueble (también admite `en`) |
| `{usar: cualquiera}` | usar cualquier objeto donde no hay nada previsto |

### `si`

| Condición | Se cumple si… |
|---|---|
| `{tiene: galleta}` | la lleva encima |
| `{marca: permiso}` | otra escena hizo `{marcar: permiso}` |
| `{vista: saludos.elisa_saludo}` | ya salió esa escena (`capitulo.escena`) |
| `{visitada: cocina}` | ha entrado alguna vez. También `todas` |
| `{saludado: roman}` | ha hablado con él alguna vez. También `todos` |
| `{no: {…}}` | no se cumple la de dentro |

### `hace`

| Efecto | Qué hace |
|---|---|
| `{dar: galleta}` | la pone en el inventario y la quita del escenario |
| `{quitar: galleta}` | la quita del inventario |
| `{marcar: permiso}` | lo recuerda para después. El nombre se inventa |

### Quién habla

- Una frase suelta la dice el personaje que se ha tocado, o quien juega si no hay nadie.
- `yo: …` es quien juega y `acompanante: …`, el otro niño. No se usan `aleix` ni `nora`, porque pueden ser cualquiera de los dos.
- `{hero}` se cambia por el nombre elegido.
- Si la frase lleva dos puntos o empieza por `{`, va entre comillas: `"Ojo: quema"`.
- 140 letras como máximo.

## Qué escena sale

**La primera que encaje.** Se miran los capítulos en el orden de `capitulos`, en `data/juego.yaml`, y las escenas de arriba abajo. Una escena sin `repite` sale una sola vez.

Por eso las escenas de un puzle van en un capítulo por delante de `saludos`, que tiene la frase de siempre de cada personaje. Esa frase (`repite: true` y sin `si`) es obligatoria: así nadie se queda callado. Por lo mismo, `respuestas` va el último, con lo que se dice al usar mal un objeto.

Los muebles solo responden si alguna escena los nombra. Brillan mientras lo que dirían no se haya visto.

## Idiomas

Se escribe en castellano y se juega también en catalán y en inglés. Cada traducción está en `data/traducciones/`, junto a la frase original:

```yaml
- es: ¿Has desayunado, {hero}?
  ca: Has esmorzat, {hero}?
  en: Have you had breakfast, {hero}?
```

- El nombre del archivo da igual; conviene uno por capítulo.
- Si falta una traducción, sale en castellano y `npm run datos` la apunta. Con traducciones pendientes no se publica.
- Si cambia la frase original, `npm run datos` avisa de que la traducción ya no corresponde.
- Los nombres de los personajes no se traducen. Un chiste se adapta, no se traduce palabra por palabra.
- `{hero}` puede ser niño o niña en cualquier idioma: mejor frases que valgan para los dos.

## Añadir cosas

| Para añadir… | Hace falta |
|---|---|
| Un capítulo | Un archivo en `data/guion/` y su nombre en `capitulos` |
| Un idioma | Su nombre en `idiomas`, en `data/juego.yaml`, y su línea en cada traducción |
| Un objeto | Una entrada en `data/objetos.yaml` y su dibujo en `assets/scripts/efectos.mjs` |
| Un personaje | Una entrada en `data/personajes.yaml`, su dibujo y su frase de siempre |
| Un mueble | Su tipo en `data/mobiliario.yaml`, su dibujo y colocarlo en la estancia |
| Otro final | `final` en `data/juego.yaml` |
| Una condición o un efecto nuevos | Una entrada en `src/logic/story/conditions.ts` o `effects.ts`, y su fila en esta guía |

Cambiar el nombre de una escena o una marca no rompe las partidas guardadas: lo que ya no existe se olvida.
