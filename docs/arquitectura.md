# Arquitectura

```
data/*.yaml ──► tools/content/ ──► src/content.ts ──► src/logic/   reglas, sin gráficos
 contenido       comprueba y                              ▲
                 compila                              src/app/     une las piezas
                                                       ▼     ▼
                                              src/engine/   src/ui/
                                                Phaser      menús y diálogos (HTML)
```

Tres reglas mantienen las piezas separadas:

1. **El contenido no está en el código.** Ningún nombre de personaje, objeto, estancia o escena aparece en `src/`.
2. **`src/logic/` no conoce ni Phaser ni la página.** Devuelve eventos y otros los enseñan.
3. **`engine/` y `ui/` no se conocen entre sí.** Los une `src/app/`.

## Piezas

| Carpeta | Archivo | Responsabilidad |
|---|---|---|
| `tools/content/` | `read`, `check` | Leer los YAML y explicar los errores con archivo y lugar |
| | `clauses`, `things` | Condiciones y efectos; lugar y estados de lo que se coloca |
| | `map`, `story`, `sounds`, `translations`, `compile` | Convertirlos en un solo `Content` |
| | `casefile`, `music`, `haptics` | La hoja del caso; las partituras; las vibraciones |
| | `faces`, `vignettes` | Avisar si falta por dibujar una cara o una viñeta |
| | `plugin`, `cli` | Dárselo a Vite como `virtual:contenido`; `npm run datos` |
| `tools/pwa/` | `plugin`, `worker`, `retired` | Manifiesto para instalar; `sw.js`, que guarda el juego en el móvil; cómo retirarlo |
| `tools/share/` | `plugin` | Título, frase e imagen que salen al compartir el enlace |
| `src/logic/` | `game` | El contenido listo para uno u otro protagonista, y el escenario en cada momento de la partida |
| | `session` | La partida en marcha: recibe toques y tiempo, devuelve eventos |
| | `i18n` | Idioma del móvil o elegido, y textos con parámetros |
| | `story/` | Escenas: `conditions` (`si`), `effects` (`hace`), `matches` (`cuando`), `story` (cuál sale), `hints` (pistas por niveles), `patience` (cuándo avisar a quien se atasca) y `casefile` (qué se sabe de cada regalo) |
| | `world/` | Colisiones, estancias y zonas (`world`); caminos (`pathfinding`); desde dónde se habla, se coge o se mira cada cosa (`stand`) y hacia dónde (`facing`); lo que cambia según la partida (`things`); paseos de los animales (`stroll`); visitas del pájaro (`bird`); quien corre a esconderse (`runaway`); a qué velocidad se patina y cómo se gira (`glide`); qué se oye y qué se pisa (`soundscape`); qué señalar para llegar a una estancia (`way`); piezas de la valla (`fence`); qué muebles tapan al protagonista (`cover`) |
| | `view/` | Gestos de los dedos (`gestures`), a qué se refiere un dedo que no acierta del todo (`touch`), qué trozo se ve (`camera`), cómo se encuadra a dos que hablan (`framing`), a qué distancias (`scales`), qué retrato sale en los diálogos (`portrait`) y qué gesto toca enseñar (`coach`). No saben nada de este juego |
| | `sound/` | Momentos que suenan y forma de los datos (`types`); de receta a onda (`synth`); de frase a balbuceo (`speech`) y de vocal a onda (`voice`) |
| | `haptics/` | Momentos que se notan y forma de los datos (`types`); acortar los pulsos según el ajuste (`pattern`); cuál pasa si coinciden dos (`turn`) |
| | `save/` | Datos de la partida (`state`), reparación y versiones (`parse`), almacén (`storage`) |
| `src/engine/` | `game` | Arrancar y parar Phaser |
| | `scene` | Colocar todo y responder a los gestos |
| | `touch`, `targets` | Llevar los dedos a `gestures`; qué hay bajo un punto |
| | `lens` | Llevar la cámara a Phaser: tamaño del lienzo y desplazamiento |
| | `actor`, `items`, `furniture`, `lighting` | Personajes, objetos, muebles y luz de las estancias |
| | `soundscape` | Pasos, puertas y ambientes |
| | `ambient` | Lo que se mueve solo: fuego, velas, vapor, luces, agua |
| | `snow`, `breath` | Nieve y vaho, solo en las zonas al aire libre |
| | `goal`, `mark` | Adónde va el protagonista: resplandor en lo que se ha tocado o círculo en el suelo, con su animación |
| | `rim` | El borde claro que despega a los personajes del suelo |
| | `glow`, `silhouette` | El resplandor, hecho a partir de la silueta de cualquier dibujo; leer esa silueta del atlas |
| | `shine` | Las chispas de lo que se coge o tiene algo nuevo. Dónde y cuándo salen lo decide `logic/view/shine` |
| | `hop`, `dust`, `snowfall` | Saltito de lo que se toca; polvo o nieve a los pies de quien anda; nieve que se desprende de los árboles |
| | `skate`, `scratches` | Posturas de patinar; las rayas que quedan en el hielo |
| | `beacon`, `sparks` | Halo en la puerta por la que ir; ola de estrellas sobre lo que se puede tocar |
| | `fence`, `through` | La valla, pieza a pieza; transparentar lo que tapa al protagonista |
| | `robin` | El petirrojo del jardín, en pantalla |
| | `fugitive` | Quien corre a esconderse, hecho una bola que rueda |
| `src/audio/` | `player`, `music` | Hacer sonar una onda; tocar la música de fondo |
| | `device`, `levels` | La salida del navegador y los volúmenes |
| | `sounds` | Punto único para pedir un sonido o una pieza |
| `src/haptics/` | `motor` | El motor del móvil, a través del navegador. Lo único que cambiaría para otra plataforma |
| | `player`, `haptics` | Hacer vibrar un momento; punto único para pedirlo |
| `src/feedback.ts` | | Un momento que suena y, si lo dicen los datos, vibra |
| `src/ui/` | `screens/` | Una función por pantalla: menú, protagonista, ajustes, pausa, el caso, avisos |
| | `hud/` | `hud` junta inventario, colecciones, caja de diálogo, walkie-talkie, lupa (`magnifier`), pista de un gesto (`hint`) y vuelo de lo que se consigue (`flight`) |
| | `confetti` | Confeti del final |
| | `page` | Que el navegador no amplíe la página |
| | `back` | El botón Atrás del móvil: pulsa el de volver de cada pantalla |
| | `volume` | Campanita, nota dorada y móvil: volúmenes y vibración, en Ajustes y Pausa |
| | `dom`, `picture` | Crear elementos y botones con su sonido y su vibración; dibujos del atlas dentro de la página |
| | `scale` | Píxeles dibujados de tamaño exacto y pantallas que caben sin desplazar |
| | `overlay` | Capa de pausa y preguntas |
| | `styles/` | Un CSS por parte: `base`, `botones`, `paneles` (libro y carta), `menus`, `hud`, `dialogo` |
| `src/app/` | `app`, `menus`, `play` | Arranque, menús y partida en pantalla con autoguardado |
| | `updates`, `install` | Pasar a la versión nueva sin interrumpir; ofrecer instalarlo |
| | `context` | Lo que comparten los menús y la partida |
| | `debug` | Ayudas para las pruebas |
| `src/motion.ts` | | Si el móvil pide menos movimiento. Todo lo que se mueve por adorno lo consulta |

## Cómo fluye un toque

1. `engine/touch.ts` pasa los dedos a `Gestures`, que distingue tocar, mantener, arrastrar y pellizcar. Los dos últimos mueven `Camera` y ahí acaban; mantener enciende las estrellas de `engine/sparks.ts`.
2. Si es un toque, `engine/targets.ts` reúne lo que se ve y `logic/touchables.ts` decide a qué se refiere: personaje, objeto, mueble que responda o suelo, y si se está usando algo del inventario.
3. `Session.tap()` calcula el camino. Lo tocado contesta ya (`respond` en `scene`, `bounce` en muebles y objetos) y `Session.heading` dice qué es hasta que se llega: de ahí salen el resplandor y la mirada.
4. En cada fotograma, `Session.update()` mueve al protagonista. Al llegar, al entrar en una estancia o al completar una colección, pregunta a `Story` qué escena toca y aplica sus efectos.
   Sobre el hielo, `Glide` dice a qué velocidad va; el camino no cambia, así que nunca se sale de él. Solo si se toca otro sitio patinando, `bend` convierte el primer tramo en una curva, si cabe.
5. Devuelve eventos: `room`, `arrived`, `scene`, `gained`, `lost`, `used`, `changed`, `finished`.
6. `app/play.ts` actualiza la interfaz y guarda. Los avisos y el final esperan a que acaben los diálogos.

## Cómo cambia el escenario

La partida no guarda dónde está cada cosa: se calcula. Tras cada evento, `Session` pide el escenario a `Game.worldFor(estado)`, que mira qué `estados` se cumplen. Si es el mismo, no hace nada. Si ha cambiado, hay un `World` nuevo, con sus obstáculos, y un evento `changed`; el motor mueve los dibujos cuando se cierra el diálogo. Si algo ocupa el sitio del protagonista, este se aparta.

Los muebles que pueden moverse o desaparecer no se pintan en el fondo: los dibuja el motor, con su sombra.

## Guardado

- En `localStorage`, claves `christmas-kids-adventure:partida` y `:ajustes`. Nada sale del dispositivo.
- Se guarda con cada evento, al pausar y al cambiar de app.
- `parseState` no se fía de nada: lo que falta, no encaja o ya no existe en el guion vuelve a su valor inicial. Si no se reconoce la versión o el protagonista, el menú avisa y permite empezar otra.
- Versiones 1 a 3: la casa era otra. Conservan nombre, visitas, charlas e inventario, y vuelven al punto de inicio.
- Versión 4: casa actual.
- Versión 5: añade las escenas vistas y las marcas del guion. En las anteriores se deducen de las charlas.
- Si el navegador bloquea el guardado, se juega en memoria y el menú lo dice.

## Gráficos

- En el repositorio, cada dibujo es un PNG en `assets/graficos/`. Los personajes son hojas de 7 fotogramas (quieto, dos pasos, parpadeo, respiración y dos al hablar, en `posturas.mjs`) × 3 vistas (frente, espalda, lado).
- El dibujo se busca por el nombre: el objeto `galleta` usa `objeto/galleta.png`.
- `assets/scripts/` los dibuja: `muebles/` por estancia, `jardin`, `personajes/`, `efectos` (y objetos) y `escenario/` por capas (suelos, muros, exterior, luces, vallas).
- Los muebles (`muebles/`, con `exterior.mjs` para el jardín y la cabaña) se modelan en volumen con bloques, barras, cojines, bolas y piezas torneadas; las plantas, puertas, paredes y alfombras se dibujan en plano. `modelo.mjs` proyecta los modelos a píxeles al generar los dibujos. El juego solo recibe el PNG.
- Un mueble que se mueve lleva `ritmo` en `mobiliario.yaml` y una tira de dibujos en `assets/graficos/animacion/`, del ancho del mueble cada uno; el primero es el mueble quieto. Son ocho, o más si la repetición se notaría (la bañera tiene 24). Las llamas, el vapor y las luces los pinta `muebles/animado.mjs`, y la espuma, `muebles/espuma.mjs`, sobre el modelo ya hecho, así que cada mueble se calcula una sola vez. `engine/ambient.ts` pasa los dibujos, solo de lo que está en pantalla.
- Un mueble que enseña cómo cambia lleva `al_cambiar` y una tira en `assets/graficos/cambio/`, que pasa una sola vez al ponerse así durante la partida. La lleva `engine/changes.ts`; la escena espera a que acabe para colocar los objetos. La de la bañera la dibuja `muebles/desague.mjs`.
- `personajes/gente.mjs` dice cómo es cada persona; `cabeza` y `figura` la modelan; `retrato` saca su cara para los diálogos (`assets/graficos/retrato/`) y `rasgos` le dibuja ojos, cejas y boca, con cada expresión de las que lleve en `caras`, en `gente`. El Pelusón y los perros tienen las suyas en `retrato-peluson` y `retrato-perros`. Los perros están en `perros` y el Pelusón, en `peluson`. Todos comparten la cámara de `camara`. Los niños tienen otra hoja, `<nombre>_patinando`, con las posturas de `patinaje` en el sitio de las siete de siempre; el motor la usa sola sobre el hielo. Para sentar a alguien, su `dibujo` es `<nombre>_sentado`, o `<nombre>_en_silla` si es un perro.
- `assets/scripts/atlas.mjs`, un complemento de Vite, los junta en una sola imagen al compilar. Ahí saca también el borde claro de cada fotograma de los personajes (`borde/…`), que no está en ningún PNG. El atlas no se guarda en el repositorio.
- `assets/interfaz/` tiene los marcos y adornos de los menús. Los usa el CSS, no Phaser: no entran en el atlas y van dentro de la hoja de estilos. Los dibuja `interfaz/`. Los marcos se estiran con `border-image`: las esquinas quedan fijas y el resto se repite.
- La letra, Jersey 10, viene por npm y va dentro de la hoja de estilos; su licencia se publica en `public/licencias/`. Un test avisa si un texto usa un signo que no tiene.
- `vinetas.mjs` monta las viñetas de la hoja del caso (`assets/graficos/vineta/`) con los PNG ya guardados de personajes, muebles y objetos. Se rehacen con cada `npm run assets`.
- `postal.mjs` monta la imagen que sale al compartir el enlace (`public/postal.png`, 1200 × 630) con el paisaje del menú y los personajes de `portada`. No se guarda en el móvil. La dirección publicada está en `homepage`, en `package.json`; si cambia el sitio, hay que cambiarla.
- `escenario.png` es el fondo entero: suelos, muros, camino, piscina, alfombras, cuadros y la sombra de cada mueble y de la valla. Lee los PNG ya guardados, así que respeta los retoques a mano.
- El lienzo tiene pocos píxeles y se amplía un número entero de píxeles físicos: queda nítido y gasta poca batería. Todas las distancias en las que se queda la vista son ampliaciones enteras; solo mientras se pellizca o cambia pasa por valores intermedios.
- `alrededores.png` es lo de fuera del escenario, que asoma al verlo de lejos o al bajar la cámara: el bosque (`alrededores.mjs`) y la calle de detrás del portón (`calle.mjs`). Se guarda con paleta (`paleta-png.mjs`) para que pese menos: caben 256 colores.
- Cada estancia pertenece a una zona de luz. El motor pone un velo sobre el fondo de las demás zonas y tiñe igual sus muebles y personajes.
- Personajes, muebles, objetos y valla se ordenan por la altura de su base: lo de más abajo tapa a lo de más arriba. Un objeto encima de un mueble se adelanta lo justo para verse sobre él (`itemDepth`, en `logic/world/things`). Alfombras y cuadros ya van pintados en el fondo.
- `logic/world/cover` decide qué muebles tapan demasiado al protagonista, con un umbral para empezar y otro más bajo para acabar; `engine/through` los transparenta. Solo cambia la opacidad: el tinte es de la luz de cada zona.
- La valla son piezas sueltas (`assets/graficos/valla/`). `logic/world/fence` calcula dónde va cada una a partir de `vallas`; lo usan el motor, para dibujarlas, y `escenario/vallas`, para pintar su sombra en el fondo. Un mueble apoyado en la línea de la valla, como el portón, abre un hueco en ella.
- Phaser se descarga al empezar a jugar, no al abrir el menú.

## Sonido

- No hay archivos de audio: `sonidos.yaml` describe cada sonido, `synth` calcula su onda la primera vez que suena y el reproductor la guarda en memoria.
- Los componentes solo dicen qué momento es (`sound: 'volver'`); no saben cómo suena ni con qué volumen.
- Phaser arranca sin audio: el reproductor es propio porque los menús suenan antes de descargarlo.
- `logic/world/soundscape` dice qué se pisa, qué puerta se cruza y qué ambientes se oyen en un punto; `engine/soundscape` lo pregunta al andar y se lo pide al reproductor.
- Los ambientes son bucles que suben y bajan. Los que no se oyen se apagan del todo, para no gastar batería.
- Las voces: `speech` pasa el texto a sílabas (vocal, momento y altura), `voice` fabrica cada vocal y el reproductor programa la frase entera de una vez. Así no depende de los fotogramas y se puede callar.
- La música: `tools/content/music` convierte la partitura en notas con su segundo; `audio/music` programa las del próximo segundo y calcula cada nota distinta una sola vez. Una pieza entera calculada de golpe pararía el juego y ocuparía varios megas.
- `audio/device` tiene la única salida de audio, que comparten sonidos y música. Se abre con el primer toque. Si no se puede, el juego sigue en silencio.

## Vibración

- `vibraciones.yaml` tiene los patrones y qué momento usa cada uno. Los momentos son los mismos que suenan, más unos pocos que solo se notan (`TOUCHES`).
- Los componentes piden `feedback('objeto')`: no saben si suena, si vibra o las dos cosas. Los botones de `ui/dom` ya lo hacen. Lo que solo vibra se pide con `haptics.play('contesta')`.
- Va aparte del sonido: con los sonidos quitados se sigue notando.
- El móvil solo tiene un motor y cada vibración corta a la anterior. `turn` deja pasar la más importante.
- Si no se puede vibrar, `motor` lo dice: no se intenta y el ajuste no sale.

## Pruebas

- **Datos** (`npm run datos`): nombres que no existen, frases largas, escenas que no saldrían nunca, objetos imposibles de conseguir.
- **Lógica** (`tests/unit/`): escenario, partida, guion y guardado. El sistema de escenas se prueba con un guion inventado, así que reescribir los diálogos no rompe tests.
- **Móvil** (`tests/e2e/`): Chrome sin ventana, en vertical y horizontal, sobre la versión compilada. Un archivo por tema: `pantallas`, `tamanos`, `puzles`, `toques`, `ambiente`, `encuadre`, `gestos`, `sonido`, `vibracion`, `instalada` y `completa`, que juega la partida entera solo con toques. Se hacen cuatro a la vez, dos en cada máquina de GitHub. Lo común está en `ayudas.ts`: `continuar` empieza una prueba en cualquier punto de la historia.
- **Historia** (`historia.test.ts` y `jugador.ts`): partidas al azar, siempre las mismas, hasta que todas las escenas han salido. Usan la sesión real, caminando.
- Con `?debug` en la dirección, `window.__juego` deja leer el estado y lo último que ha sonado o vibrado. No permite cambiarlo. Con `?debug=4` se camina cuatro veces más rápido, para las pruebas.
- **Capturas** (`capturas.spec.ts` y `fotos.ts`): se hacen con el reloj del juego parado y el azar fijo, para que la misma versión dé la misma imagen. Solo se guarda la que cambia a simple vista; para forzar una, se borra antes. Ahí no se espera con `expect`, que no mueve el reloj, sino con `hasta`.

## Publicación

`.github/workflows/ci.yml` prueba cada subida a `main` y, si todo está en verde, la publica en GitHub Pages. Si algo falla, sigue publicada la versión anterior. Las pruebas de móvil se reparten entre seis máquinas. Si desde la última vez en verde solo han cambiado `docs/` o los `.md` de la raíz, no se repiten ni se publica nada: el juego es el mismo. A mano («Run workflow») se prueba y se publica siempre.

El móvil compara `sw.js` con el publicado al abrir el juego, al volver a él y al salir al menú. Las pruebas de `instalada.spec.ts` publican una versión detrás de otra en un servidor propio; las demás bloquean `sw.js`, para ver siempre lo recién compilado.
