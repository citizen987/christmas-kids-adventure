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
| `{reunir: regalos}` | conseguir lo último que faltaba de una colección. `{reunir: [pelusas, 5]}`, al llegar a cinco |
| `{tocar: reloj}` | tocar un mueble. Si hay varios iguales, `{tocar: planta, en: bano}` elige la estancia |
| `{usar: galleta, con: zuco}` | usar un objeto con un personaje, otro objeto o un mueble (también admite `en`). Si vale con varios: `con: [bruno, muneco_nieve]` |
| `{llamar: acompanante}` | tocar el walkie-talkie. Lo que sale después es lo de `{hablar: acompanante}`; esta escena va delante, y si es de las que se repiten, en su lugar |
| `{usar: cualquiera}` | usar cualquier objeto donde no hay nada previsto |

### `si`

| Condición | Se cumple si… |
|---|---|
| `{tiene: galleta}` | la lleva encima |
| `{marca: permiso}` | otra escena hizo `{marcar: permiso}` |
| `{vista: saludos.elisa_saludo}` | ya salió esa escena (`capitulo.escena`) |
| `{visitada: cocina}` | ha entrado alguna vez. También `todas` |
| `{saludado: roman}` | ha hablado con él alguna vez. También `todos` |
| `{coleccion: regalos}` | ha reunido toda la colección. `{coleccion: [pelusas, 3]}`, al menos tres |
| `{no: {…}}` | no se cumple la de dentro |
| `{alguna: [{…}, {…}]}` | se cumple al menos una de las de dentro |

### `hace`

| Efecto | Qué hace |
|---|---|
| `{dar: galleta}` | la pone en el inventario y la quita del escenario |
| `{quitar: galleta}` | la quita del inventario |
| `{marcar: permiso}` | lo recuerda para después. El nombre se inventa. Sirve para otras escenas y para que [algo cambie de sitio](#que-las-cosas-cambien) |

### Con sonido

`{suena: nombre}` en `dice` se oye al salir la frase que lleva detrás. Los nombres están en `data/sonidos.yaml`.

```yaml
  dice:
    - {suena: ladrido_zuco}
    - ¡Guau! (Zuco te mira).
```

Las personas y el Pelusón balbucean solos sus frases. Lo que va entre paréntesis no se oye: es narración. Ver [las voces](sonido.md#las-voces).

### Con expresión

`{cara: nombre}` en `dice` o en `pistas` cambia el retrato en la frase que lleva detrás. La siguiente vuelve a la cara de siempre.

```yaml
  dice:
    - {cara: sorprendido}
    - ¡Un lazo entre la espuma! Es el regalo morado.
```

| Cara | Para |
|---|---|
| `contento` | Buenas noticias, premios, un sí |
| `sorprendido` | Descubrir algo, no creérselo |
| `preocupado` | Un problema, un reparo, pedir perdón |
| `riendo` | El remate de un chiste. Pocas, para que haga gracia |
| `disimulando` | «Yo no he sido»: el Pelusón, Zuco y Siro |
| `suplicando` | Pedir comida con los ojos: Zuco |
| `dormido` | Siro, con su pompa |

- Cada personaje tiene dibujadas solo las que usa. Si estrenas una, `npm run datos` avisa de que falta el dibujo: se apunta en `caras` (`gente.mjs`) o en `retrato-peluson.mjs` y `retrato-perros.mjs`. Si dejas de usarla, `npm test` avisa de que sobra.
- Si es quien juega o el otro niño, vale para los dos.
- Si un personaje cambia de `dibujo` en sus `estados` y ese dibujo tiene retrato propio (`peluson_peinado`), también cambia en los diálogos, desde la escena siguiente.
- Se combina con `{suena: …}`, en cualquier orden.
- Sin nada, la cara normal. Mejor que falte a que sobre: si todas las frases gesticulan, ninguna destaca.

### Quién habla

- Una frase suelta la dice el personaje que se ha tocado, o quien juega si no hay nadie. Con varios en `con`, también quien juega: para otro, se escribe `bruno: …`.
- `yo: …` es quien juega y `acompanante: …`, el otro niño. No se usan `aleix` ni `nora`, porque pueden ser cualquiera de los dos.
- `{hero}` se cambia por el nombre elegido.
- Si la frase lleva dos puntos o empieza por `{`, va entre comillas: `"Ojo: quema"`.
- 140 letras como máximo.

### Pistas por niveles

Quien pregunta otra vez por lo mismo recibe más ayuda. Las `pistas` salen de una en una, de la más vaga a la más clara, y luego `dice`, que ya se repite. Si entretanto toca otra escena, se vuelve a empezar.

```yaml
pedir_galleta:
  cuando: {hablar: acompanante}
  si: [{marca: quiere_galleta}]
  repite: true
  donde: cocina                # opcional: a la segunda, un halo en la puerta señala el camino
  pistas:
    - Zuco no se mueve gratis. Tiene tarifas.
    - En la cocina hay una galleta. Y una abuela que las cuenta.
  dice:
    - Zuco solo se mueve por comida. Pídele la galleta a la abuela Elisa.
```

Solo valen en escenas con `repite: true` y sin `hace`.

### La hoja del caso

`data/caso.yaml` dice qué se sabe de cada objeto de una colección. Tiene que nombrarlos todos.

| Campo | Qué es |
|---|---|
| `si` | Desde cuándo se puede mirar |
| `objetos › … › perdido` | Frase mientras no se sabe nada |
| `objetos › … › descubierto` | `si`, la frase en `texto` y su viñeta en `dibujo`. Con `estados`, la viñeta cambia (`si` y `dibujo`; vale el primero que se cumpla) |
| `objetos › … › libre` | `texto` y `dibujo` cuando ya se puede coger. Se sabe solo, por los `estados` del objeto |
| `objetos › … › recuperado` | Frase cuando ya se lleva encima |
| `sospechoso › notas` | Frases del pie. Sale la primera cuyo `si` se cumpla; la última no lleva |

Las viñetas se montan en `assets/scripts/vinetas.mjs` con los dibujos del juego. Si falta una, `npm run datos` lo dice.

## Qué escena sale

**La primera que encaje.** Se miran los capítulos en el orden de `capitulos`, en `data/juego.yaml`, y las escenas de arriba abajo. Una escena sin `repite` sale una sola vez.

Por eso las escenas de un puzle van en un capítulo por delante de `saludos`, que tiene la frase de siempre de cada personaje. Esa frase (`repite: true` y sin `si`) es obligatoria: así nadie se queda callado. Por lo mismo, `respuestas` va el último, con lo que se dice al usar mal un objeto.

Los muebles solo responden si alguna escena los nombra. Brillan mientras lo que dirían no se haya visto.

## Que las cosas cambien

Personajes, objetos y muebles pueden llevar `estados`: cómo están mientras se cumpla algo. Las condiciones son las mismas de `si`. Vale el primer estado que se cumpla y, si no hay ninguno, lo de siempre.

```yaml
# personajes.yaml: se aparta
zuco:
  nombre: Zuco
  lugar: [402, 467]
  estados:
    - si: [{marca: zuco_se_aparta}]
      lugar: [470, 468]

# objetos.yaml: sin «lugar» propio, no aparece hasta entonces
regalo_rojo:
  nombre: Regalo rojo
  descripcion: Huele un poco a perro.
  estados:
    - si: [{marca: zuco_se_aparta}]
      lugar: [402, 466]

# estancias/jardin.yaml: cambia de dibujo
muebles:
  - muneco_nieve:
      lugar: [396, 836]
      estados:
        - si: [{no: {marca: con_bufanda}}]
          dibujo: muneco_con_nariz
```

| Un estado puede llevar | Qué hace |
|---|---|
| `lugar: [x, y]` | lo pone ahí. Si no estaba, aparece |
| `oculto: true` | lo quita |
| `mira: arriba` | hacia dónde mira un personaje si nadie le habla: `arriba`, `abajo`, `izquierda` o `derecha`. Sin decirlo, de frente |
| `pasea: 20` | un personaje da paseos cortos alrededor de su sitio, como mucho a esos píxeles. Vuelve al acercarse el protagonista |
| `al_tocarlo: {suena: ronquido, quieto: true}` | cómo responde un personaje al dedo mientras el protagonista va hacia él. `suena`: ese sonido en vez de su voz. `quieto`: no se vuelve a mirar, porque duerme o disimula. `disimula`: se hace pasar por un mueble y no lleva el borde claro de los personajes. También puede ir fuera de `estados`, para siempre |
| `dibujo: nombre` | le cambia el dibujo. En un mueble, otro tipo de `mobiliario.yaml` (ocupa lo que ese tipo); en un personaje, otra hoja de `assets/graficos/personaje/`, por ejemplo otra postura. Para quien acompaña, `acompanante_sentado` vale sea quien sea |

- El cambio se ve al acabar el diálogo. Un personaje va andando si es cerca y no hay muros; si no, se desvanece y aparece allí.
- Un mueble puede enseñar el cambio en vez de darlo de golpe: `al_cambiar` en `data/mobiliario.yaml`, en el dibujo al que se llega, como `banera_vacia`. Los objetos que aparecen con él esperan a que acabe.
- No hace falta deshacer nada: si deja de cumplirse, vuelve a como estaba. La partida guardada no apunta posiciones, solo lo que ha pasado.
- El otro niño también puede: en `juego.yaml`, `acompanante: {lugar: [136, 152], estados: […]}`.
- Si a un mueble se le ponen o quitan `estados`, hay que repintar el fondo con `npm run assets`.

### Quien corre a esconderse

```yaml
# personajes.yaml
peluson:
  lugar: [106, 644]
  huye: {desde: [156, 742], por: [[104, 742], [104, 700]], suena: correteo}
```

Hasta que se entra donde está, se le ve en `desde` hecho una bola. Al ver llegar al protagonista, rueda por esos puntos hasta su `lugar`. Es solo un adorno: para el guion siempre está en su sitio. `desde` tiene que estar al aire libre y el camino, sin muebles en medio. Las pruebas lo comprueban.

## Colecciones

Los objetos con `coleccion` no ocupan inventario: se cuentan en un cartelito («2/4») y en la pausa, desde que se tiene el primero. Los nombres están en `colecciones`, en `data/juego.yaml`.

Para esconder muchos iguales basta una entrada con `lugares`; el juego los llama `pelusa_1`, `pelusa_2`…

```yaml
pelusa:
  nombre: Pelusa verde
  descripcion: Hace cosquillas.
  coleccion: pelusas
  lugares: [[80, 470], [330, 176], [462, 840]]
```

Para saber cuál falta, `{no: {tiene: pelusa_3}}`. Así da pistas el otro niño en `pelusas.yaml`: van en el mismo orden que `lugares`.

## Que nadie se quede atascado

Un test juega partidas completas en órdenes distintos y falla si alguna no puede terminar o si una escena no sale nunca. El mensaje cuenta la partida paso a paso.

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
| Una colección | Su nombre en `colecciones`, en `data/juego.yaml`, y `coleccion` en sus objetos |
| Un objeto | Una entrada en `data/objetos.yaml` y su dibujo en `assets/scripts/efectos.mjs` |
| Un personaje | Una entrada en `data/personajes.yaml`, con su [voz](sonido.md#las-voces) (o `al_tocarlo` con un sonido, si no habla), su dibujo y su frase de siempre |
| Un mueble | Su tipo en `data/mobiliario.yaml`, su dibujo y colocarlo en la estancia |
| Otro final | `final` en `data/juego.yaml`. En `imagen`, una lista de personajes o de sus posturas; con más de uno, sale una foto de grupo |
| Una condición o un efecto nuevos | Una entrada en `src/logic/story/conditions.ts` o `effects.ts`, y su fila en esta guía |

Cambiar el nombre de una escena o una marca no rompe las partidas guardadas: lo que ya no existe se olvida.
