# Decisiones

Se añaden al final; si una cambia, se anota cuál la sustituye.

## 1. Phaser 4 + TypeScript + Vite

**Por qué:** Phaser resuelve cámara, táctil, animación y, más adelante, sonido y partículas en móviles. TypeScript detecta errores antes de probar. Vite compila todo en archivos propios, sin CDN.
**Alternativas:** lienzo propio (más ligero, pero habría que rehacer lo que Phaser ya da); Godot (descarga mayor y peor de revisar desde el móvil).
**Coste:** unos 415 kB comprimidos, que se descargan al empezar a jugar.

## 2. Las dos plantas en un solo mapa

**Sustituida por la 6.**

**Por qué:** la escalera se recorre andando, sin cargas ni fundidos, y el cálculo de caminos cruza plantas sin casos especiales.
**Alternativa:** un mapa por planta con transición.
**Coste:** se ve algo de la otra planta desde los bordes.

## 3. Menús y diálogos en HTML

**Por qué:** texto nítido, teclado del móvil para el nombre, accesibilidad y tamaño de letra ajustable.
**Alternativa:** dibujarlos dentro de Phaser.

## 4. Mapa y diálogos en JSON

**Por qué:** se pueden leer y cambiar desde el móvil, y los tests los validan.
**Alternativa:** el editor Tiled, que necesita ordenador.

## 5. Pixel art generado por código

**Por qué:** es original por construcción, se revisa como texto y un cambio de paleta afecta a todo.
**Coste:** los dibujos muy detallados cuestan más que en un editor.

## 6. Una planta y escenario sin cuadrícula

**Por qué:** con casillas de 16 px todo salía cuadrado y los muros, gruesos. Ahora el mapa va en píxeles, con rectángulos y elipses, y se camina en cualquier dirección.
**Alternativa:** redondear solo los dibujos, manteniendo las casillas: seguiría notándose al andar y al colocar muebles.
**Coste:** el plano deja de leerse como letras en `mapa.json`; para verlo está `assets/graficos/escenario.png`.

## 7. Un PNG por dibujo y atlas al compilar

**Por qué:** suelto es fácil ver, cambiar o sustituir un dibujo, y el historial dice cuál cambió. Junto, el móvil descarga una imagen de unos 20 kB en vez de unas 70 y dibuja más rápido.
**Alternativas:** atlas guardado en el repositorio (cada cambio lo toca entero); imágenes sueltas también en el móvil (muchas descargas); un atlas por zona (no compensa con tan poco peso).
**Límite:** si el atlas supera 2048×2048, se dividirá en varios.

## 8. Sin pull requests

**Por qué:** hay una sola persona responsable y trabaja desde el móvil. Las pruebas automáticas ya impiden publicar una versión rota.
**Coste:** no hay revisión previa; un error de criterio se corrige en la siguiente subida.

## 9. El dibujo como plano, no como fondo

**Por qué:** la casa se rehace con muros, suelos y muebles propios, siguiendo la distribución del dibujo. Así cada mueble se puede mover, tapar al personaje o accionar.
**Alternativa:** usar la imagen como fondo: las habitaciones son pequeñas para jugar, los muebles quedarían pegados y no encajaría con los personajes.
**Cambios respecto al dibujo:** puertas más anchas, menos muebles en medio, un solo camino al jardín y un cuarto para los perros donde había otro infantil.

## 10. Casa sin pasillos, con el salón como centro

**Por qué:** en la versión anterior se caminaba mucho por sitios vacíos. Con todas las puertas dando al salón, cada trayecto es corto y siempre se pasa por donde está la familia.
**Se quitan** las estancias sin papel en el guion: pasillo, despacho, aseo y cuarto de los perros.
**Alternativas:** caminar más rápido o alejar la cámara. Lo primero no quita el vacío y lo segundo empequeñece a los personajes, que gustan como están.

## 11. Volumen calculado, no pintado a mano

**Por qué:** una sola función de luz para todos los dibujos asegura que combinen y permite añadir muebles nuevos sin repintar sombras.
**Alfombras, cuadros y sombras van en el fondo:** el móvil dibuja menos piezas. A cambio, mover un mueble obliga a ejecutar `npm run assets`.
**Referencias:** guías generales de luz y sombra en pixel art y de interiores en juegos cenitales; no se ha usado ningún gráfico ajeno.

## 12. Distinguir estancias con marco, suelo y luz

**Por qué las tres cosas:** el marco dice por dónde, el suelo dice dónde y la luz dice cuándo. Una sola no bastaba.
**Alternativas:** ocultar del todo las demás estancias (se pierde de vista a la familia y no se puede tocar lejos); puertas que se abren y se cierran (más toques y más espera en cada paso).
**Carteles con dibujo y no con texto:** se entienden de un vistazo y no hay que traducirlos.

## 13. Contenido en YAML, comprobado al compilar

**Por qué:** antes, cambiar una frase obligaba a tocar dos archivos JSON unidos por claves, y un puzle solo se podía escribir en código. Ahora cada frase está en su escena y el fallo se ve antes de publicar, no jugando.
**Alternativas:** Ink y Yarn Spinner, pensados para diálogos con muchas ramas; aquí hay frases, condiciones sencillas y efectos, y añadirían un motor que descargar y otro lenguaje que aprender. JSON: sin comentarios y lleno de comillas.
**Coste:** una dependencia más (`yaml`, licencia ISC), solo al compilar: no llega al móvil.
**Textos junto a su contenido:** facilita reescribir. La traducción sigue siendo posible porque cada texto tiene su clave.

## 14. Un vocabulario corto para el guion

**Por qué:** cuatro desencadenantes, cinco condiciones y tres efectos cubren lo básico de los puzles y se aprenden en una tabla. Cada uno es una entrada en un archivo, así que se amplía cuando una escena lo pida, no antes.
**Una sola regla:** sale la primera escena que encaje. Es fácil de razonar y permite detectar las que no saldrían nunca.
**Alternativa:** guiones en TypeScript, con toda la libertad; cualquier cambio de historia sería un cambio de código.

## 15. Traducciones con el original al lado

**Por qué:** cada traducción se busca por la frase en castellano. Si la frase cambia, se detecta sola que la traducción es vieja, y al traducir se ve qué se está traduciendo.
**Alternativas:** los tres idiomas dentro de cada escena (triplica el guion y cuesta leerlo); un archivo de claves por idioma (una traducción vieja pasa desapercibida).
**Coste:** dos frases iguales en castellano comparten traducción.

## 16. Elegir el objeto y luego tocar

**Por qué:** son dos toques sencillos, sin precisión ni gestos escondidos, y mientras tanto se lee qué hacer.
**Alternativa:** arrastrar el objeto. En el móvil el dedo tapa el destino y no se puede llevar algo a otra estancia sin soltarlo.
**Solo responden los muebles con escena:** si contestaran todos, tocar el suelo cerca de uno interrumpiría el paseo.

## 17. La interfaz, con dibujos y letra propios

**Por qué:** los menús son lo primero que se ve y desentonaban con la casa. Libro y carta son objetos navideños y, además, papel liso sobre el que se lee bien.
**Sigue siendo HTML:** los textos se adaptan al tamaño elegido, los lee un lector de pantalla y las pruebas los encuentran. Los dibujos solo visten.
**Letra propia** (sustituida por la 20): las fuentes gratuitas son de terceros, y la del móvil rompe el dibujo. Coste: un idioma con signos nuevos obliga a dibujarlos.
**Alternativas:** imágenes completas por pantalla (no se adaptan a cada móvil ni al texto grande); interfaz dentro de Phaser (obliga a cargarlo ya en el menú y pierde accesibilidad).

## 18. El escenario se calcula a partir de lo que ha pasado

**Por qué:** cada cosa dice cómo está según las condiciones que ya usa el guion. Una sola pieza sirve para mover, esconder, hacer aparecer y cambiar de dibujo, en personajes, objetos y muebles.
**No se guarda dónde está cada cosa:** no hay posiciones que se contradigan con la historia, el formato de la partida no cambia y, si se reescribe el guion, las partidas empezadas se adaptan.
**Alternativa:** efectos como `{mover: zuco}`. Habría que guardar cada posición, deshacer a mano lo hecho y añadir un efecto por cada cosa que pueda cambiar.
**Coste:** rehacer los obstáculos al cambiar algo, unas centésimas de segundo mientras se lee un diálogo.

## 19. Una partida que juega sola

**Por qué:** con regalos en cualquier orden hay demasiadas combinaciones para probarlas a mano, y un atasco es lo peor que le puede pasar a un niño de 7 años.
**Cómo:** partidas al azar que siempre son las mismas, hasta que han salido todas las escenas. Si falla, se puede repetir.
**Límite:** no prueba todas las combinaciones; un atasco muy raro podría escaparse.

## 20. Una sola letra, pixel y gruesa: Jersey 10

**Por qué:** la primera, propia, tenía 10 píxeles por letra y trazos finos: cansaba en frases enteras. Jersey 10 sigue siendo pixel, pero con el trazo el doble de grueso y más detalle en cada letra.
**Una para todo:** se probó Andika, sin píxeles, en los textos y la propia en los títulos. Se leía bien, pero la mezcla quedaba extraña.
**Excepción a «nada de terceros»:** pedida por la persona responsable. Licencia libre (SIL OFL), que permite usarla y publicarla; va dentro de la compilación, sin CDN.
**Alternativas probadas en el diálogo real:** la propia en negrita o suavizada, Andika pasada a píxeles, Pixelify Sans, Jersey 15 y 20, VT323 y varias sin píxeles.
**Coste:** solo tiene un grosor; se destaca con el color y el tamaño.

## 21. Muebles modelados en volumen

**Por qué:** dibujados a mano por partes, cada uno tenía su propia perspectiva. Un sofá de espaldas o una silla de perfil salían mal, y girarlos obligaba a empezar de cero.
**Cómo:** se describen con piezas sencillas y un script calcula, píxel a píxel, qué se ve, con la luz y los seis tonos de siempre. Tarda un par de segundos y solo ocurre al generar los dibujos.
**Alternativas:** gráficos de otros juegos o paquetes (son de terceros y no casan con la paleta); retocar los dibujos a mano (la perspectiva seguiría siendo a ojo).
**Coste:** plantas, puertas, paredes y alfombras siguen dibujadas en plano; conviven los dos sistemas.

## 22. El ambiente, con tiras de ocho dibujos

**Por qué:** el escenario parecía una foto. El fuego y las luces dan vida sin tocar el guion.
**Cómo:** cada mueble animado tiene ocho dibujos completos en bucle y un ritmo en `data/`. El motor solo cambia uno por otro.
**Más de ocho:** cada tira puede ser más larga. La espuma de la bañera tiene 24 (unos tres segundos y medio): sus pompas nacen y estallan a destiempo, y en un bucle corto se vería la repetición. La cuenta sale del ancho de la tira, sin apuntarla en ningún sitio.
**Excepción:** la nieve, el vaho y el polvo de los pies no son muebles; son unos pocos dibujos sueltos que mueve el motor.
**Alternativas:** partículas también para el fuego (más gasto y píxeles sueltos que no casan con el estilo); cambiar colores en marcha, como los juegos clásicos (el motor no trabaja con paleta); piezas sueltas encima del mueble (hay que cuadrar su posición a mano).
**Coste:** el atlas crece; como los ocho dibujos se parecen mucho, comprimidos ocupan poco.

## 23. Sonidos fabricados por el móvil, con receta propia

**Por qué:** encaja con «nada de terceros», no descarga nada y se afinan cambiando un número en `data/sonidos.yaml`. Todos comparten instrumentos y escala, así que suenan a lo mismo.
**Alternativas:** grabaciones o bancos de sonidos (de terceros); archivos generados al compilar (más descarga y dos formatos que mantener); el audio de Phaser (se descarga al jugar, y los menús suenan antes).
**Volumen en una campanita** y no en un renglón de Ajustes: el renglón no cabía en móviles bajos y así también está en la pausa.
**Coste:** una voz o un instrumento realista no se pueden hacer así. Si la música lo pidiera, se añadirían archivos solo para ella.

## 24. Mirar con el dedo y tocar para andar

**Por qué:** quien coge el juego intenta desplazar y ampliar, y antes cada intento hacía andar al protagonista o ampliaba la página del navegador, que tapaba los botones.
**Cómo:** toda la interpretación de los dedos y de la cámara está en `src/logic/view/`, sin Phaser ni página, con sus tests. Se dejó de usar la entrada táctil de Phaser: solo daba el momento de apoyar el dedo.
**La lupa** existe porque pellizcar cuesta a los más pequeños, y lo que se hace con dos dedos tiene que poder hacerse con uno.
**Personas y objetos escondidos hasta entrar:** si no, desde lejos se verían los regalos y al Pelusón en el primer minuto.
**Alternativas:** arrastrar para andar (tapa el camino con el dedo y no deja mirar); un mando en pantalla (descartado desde el principio).
**Coste:** el navegador ya no puede ampliar la página. Para leer mejor está el texto grande de Ajustes.

## 25. Pedir ayuda sin que lo resuelva todo

**Por qué:** las pistas ya existían, pero había que volver al cuarto de los niños a buscarlas y decían la solución a la primera.
**Cómo:** un walkie-talkie siempre a mano, pistas de vaga a clara y un halo en la siguiente puerta solo cuando se pide ayuda dos veces. Si alguien se atasca, el walkie avisa pero no habla solo.
**Alternativas:** flechas permanentes (los niños seguirían la flecha en vez de mirar la casa); pistas que saltan solas (quitan la gracia a quien está pensando); una lista de tareas (ayuda, pero hay que leerla).
**Desde la 1.8.2** la puerta se señala con un halo suave en su marco y no con una estrella dorada, que resultaba exagerada.
**Coste:** hay que escribir una o dos frases más por cada paso nuevo del guion.

## 26. Una hoja del caso en vez de «¿Qué me falta?»

**Por qué:** la lista anterior decía a quién saludar y qué visitar, que no hace falta para terminar. Lo que se olvida al dejar el juego a medias es qué regalos quedan y quién los tiene.
**Cómo:** solo cuenta lo descubierto y no dice qué hacer: de eso se encarga el walkie-talkie. Los huecos se entienden sin leer.
**Alternativas:** mantener las dos (la pausa no cabe en móviles bajos); una lista de tareas (habría que leerla y quita la gracia de investigar).
**Coste:** quien quiera saludar a todos ve cuántos le faltan, pero no quiénes.

## 27. Atrás pulsa el botón de volver

**Por qué:** en Android, Atrás es lo primero que se pulsa para cerrar algo, y sacaba del juego.
**Cómo:** cada pantalla marca su botón de volver con `backButton` y Atrás lo pulsa. Para que el navegador avise, `src/ui/back.ts` guarda cuatro páginas iguales de reserva mientras haya algo que cerrar, y las retira al llegar al menú.
**Alternativas:** preguntar «¿Seguro que quieres salir?» (el navegador no deja poner texto propio y asusta); `CloseWatcher` (hecho para esto, pero no está en todos los navegadores).
**Coste:** el navegador decide la última palabra: tras varios Atrás seguidos sin tocar la pantalla puede salir igualmente.

## 28. Cada versión, entera en el móvil

**Por qué:** instalado, el juego tiene que abrirse sin conexión y aun así llegar siempre a la última versión, sin mezclar archivos de dos.
**Cómo:** `sw.js` guarda cada versión completa y sirve siempre una entera, así que abre al momento también con mala cobertura. La nueva se baja por detrás; cuando está completa, la página se recarga si está en el menú y, si no, al volver a él. Se conservan las tres últimas por si hay otra pestaña con una anterior.
**Alternativas:** pedir primero la página a internet (con mala cobertura llega la página, que es pequeña, y luego se espera a un juego de 2 MB teniendo uno entero guardado); esperar a que se cierren todas las pestañas (en el móvil casi nunca se cierran); una librería (de terceros, para cien líneas).
**Salida de emergencia:** poner `OFFLINE = false` en `vite.config.ts` y publicar. En el sitio de `sw.js` queda `tools/pwa/retired.js`, que al abrir el juego con conexión borra lo guardado, se quita y deja la página leyendo de internet. No toca la partida ni otros proyectos del mismo sitio. Hay que dejarlo publicado así, no borrar `sw.js`: un móvil que no lo haya abierto desde entonces aún lo necesita.
**Coste:** al abrir tras publicar se ve un momento el menú anterior antes de cambiar.

## 29. Lo que tapa al protagonista se transparenta

**Por qué:** detrás de un abeto o de la leñera desaparecía del todo, y un niño lo daba por perdido.
**Cómo:** cuando tiene tapado medio cuerpo, lo que lo tapa se queda al 45 %, y vuelve al salir. Cuenta el dibujo de verdad, no su caja: por eso el portón, que deja ver entre los barrotes, no cambia.
**Alternativas:** una silueta clara sobre el mueble (se pierde en la nieve y no se reconoce a nadie); impedir pasar por detrás (quita sitio para andar).
**Coste:** solo vale para el protagonista; los demás pueden quedar tapados.

## 30. La cámara centra en el hueco libre

**Por qué:** abajo del jardín, la carta y los objetos tapaban al protagonista y a quien hablaba con él. Tumbado pasaba en toda la casa.
**Cómo:** la interfaz dice cuántos píxeles tapa por abajo y la cámara trabaja con lo que queda. El límite del escenario se aplica a ese hueco y no a la pantalla entera, así que la vista baja justo lo tapado. La carta se mide al abrirse con su frase más larga, para no moverse entre frases. Nunca se enseña más nieve de fuera que la que hay dibujada: la cámara lo lee del tamaño de `alrededores.png`, que sobresale lo mismo por arriba que por abajo.
**Alternativas:** agrandar el jardín por abajo (no arregla el móvil tumbado, donde pasaba en toda la casa); poner la carta arriba cuando moleste (cambia de sitio y tapa otras cosas); centrar siempre en la pantalla entera pasando del borde (tumbado, el centro también queda bajo la carta).
**Arriba no hace falta:** el cartel y la bola solo ocupan las esquinas.
**Coste:** la vista se desliza un poco al abrir y cerrar cada conversación. Con «menos movimiento» cambia de golpe.

## 31. Lo que se toca contesta antes de llegar

**Por qué:** los muebles daban un saltito, pero las personas y los objetos no hacían nada hasta que llegaba el protagonista. Un niño pensaba que no había acertado y volvía a tocar.
**Qué hacen otros:** en las aventuras infantiles de Humongous (Pajama Sam, Putt-Putt) [todo lo que se toca hace algo](https://www.vice.com/en/article/from-putt-putt-to-freddi-fishhow-humongous-entertainment-made-edutainment-fun). Las guías piden [respuesta inmediata con imagen y sonido](https://developers.google.com/building-for-kids/designing-engaging-apps) para niños, [más de una señal a la vez](https://www.gamedeveloper.com/mobile/designing-better-controls-for-the-touchscreen-experience) porque una pantalla no se nota en el dedo, y [que se distinga con qué se puede interactuar](https://gameaccessibilityguidelines.com/give-a-clear-indication-that-interactive-elements-are-interactive/). Se consultaron por resúmenes de buscador, no enteras.
**Cómo:** saltito y sonido a la vez, y un resplandor que dura hasta llegar. Cada personaje responde a su manera sin escribir frases: la voz ya la tenía. El salto mueve el punto de apoyo del dibujo y no su posición, así que no estorba a quien anda.
**Alternativas:** un aro dorado en el suelo y un bocadillo dorado (se probó en la 1.1.0: llamaba más que el personaje); una luz en el suelo (los muebles altos la tapan y lava lo que está en la pared); que el personaje venga hacia el protagonista (rompe los puzles de quien no se mueve, como Zuco); abrir el diálogo desde lejos (el protagonista dejaría de andar y no se verían los dos).
**El resplandor** sale de la silueta de cada dibujo, así que vale para cualquier cosa que se añada sin dibujar nada.
**Coste:** un sonido más por toque. Las puertas de dentro siguen sin sonar.

## 32. El sitio desde el que se toca se elige por cómo se ve

**Por qué:** se elegía el suelo más cercano. Al espejo del baño se le hablaba desde el salón, a través del muro; el protagonista acababa detrás de las maletas, bajo una puerta o tapando la diana.
**Qué hacen otros:** las aventuras gráficas marcan a mano un punto por cosa, [en el suelo y junto a ella](https://www.adventuregamestudio.co.uk/site/ags/tutorial/ags/3/); los motores grandes, [un hueco y hacia dónde mirar](https://dev.epicgames.com/documentation/unreal-engine/smart-objects-in-unreal-engine-overview). Se consultaron por resúmenes de buscador, no enteras.
**Cómo:** se prueban los sitios de alrededor y cada uno lleva una nota: cuánto taparían al protagonista, cuánto taparía él, si está detrás, bajo una puerta o más cerca de otra persona, si cruza al otro lado, si queda desalineado con quien habla, y lo que hay que andar. Gana la mejor. Misma estancia y sin muros de por medio es obligatorio. Los pesos están juntos en `src/logic/world/stand.ts`.
**Alternativas:** un punto escrito a mano en `data/` por cada cosa (hay más de cincuenta, varias cambian de sitio durante la partida y habría que acordarse con cada mueble nuevo); prohibir ponerse detrás (en la mesa no hay otro sitio).
**Coste:** a veces se anda un poco más para ponerse bien.

## 33. La vibración comparte los momentos del sonido, pero va aparte

**Por qué:** una pantalla no se nota en el dedo. Un golpecito dice «te he hecho caso» sin mirar ni oír, y muchas veces se juega sin sonido.
**Cómo:** los componentes dicen qué momento es, con `feedback`, y los datos deciden si suena, vibra o las dos cosas. Los patrones llevan importancia, porque el móvil tiene un solo motor y cada vibración corta a la anterior. El motor está detrás de una interfaz pequeña: si un día el juego va dentro de una app, solo cambia ese archivo.
**Alternativas:** que vibre todo lo que suena (los pasos y las frases la harían cansina); un solo control para sonido y vibración (quien quita el sonido es quien más la aprovecha); solo sí o no (las guías de accesibilidad piden poder bajarla); un truco con un interruptor oculto para que vibre el iPhone (no es para eso y puede dejar de funcionar en cualquier actualización).
**Coste:** en iPhone no hay nada, y la fuerza real depende de cada móvil.

## 34. Con «No molestar», un consejo

**Por qué:** en ese modo el móvil no vibra, mucha gente lo lleva puesto siempre y parecía un fallo del juego.
**Cómo:** al tocar el ajuste de la vibración, que es donde se busca, una etiqueta lo recuerda.
**Alternativas:** saltárselo (una web no puede, y quien lo pone ha pedido calma); detectarlo (ningún navegador lo dice); mirar con el sensor de movimiento si el móvil tiembla (falla con el móvil en la mano y gasta batería); avisar al empezar la partida (molestaría a todos por algo que es un adorno); hacer una app de tienda (podría preguntar por el modo, pero es otro proyecto).
**Coste:** el consejo sale también a quien sí lo nota.

## 35. Zonas táctiles que se reparten el sitio

**Por qué:** cada cosa tenía un mínimo de 44 px desde su centro. Al borde de algo grande no había margen, y entre dos muebles ganaba el de delante aunque el otro estuviera más cerca.
**Cómo:** el margen, de 16 px, va alrededor del dibujo, y entre dos gana el más cercano. Es para todos, sin ajuste.
**Medido:** simulando dedos imprecisos por toda la casa (14 px de desviación típica), los toques que se perdían en el suelo bajan de 13 a 7 de cada 100, y los que acertaban suben de 84 a 90. Con 20 px se ganaba 1 o 2 puntos más, pero en las estancias pequeñas ya costaba andar.
**Alternativas:** agrandar los rectángulos (se pisan); un ajuste (una opción más que nadie buscaría, y ayuda a todos); agrandar los dibujos (rompe la escala); preguntar entre dos candidatos (un paso más en cada toque).
**Coste:** junto a algo que contesta hay menos suelo donde tocar para andar.

## 36. Un círculo de luz donde se toca el suelo

**Por qué:** la marca era un óvalo quieto que solo se desvanecía: ni contestaba al dedo ni parecía de este juego.
**Qué hacen otros:** los que se juegan tocando el suelo ponen una marca donde se ha tocado, casi siempre animada y breve. Las guías de Android piden [respuesta instantánea en el punto de contacto](https://developer.android.com/training/material/animations), y su onda se abre deprisa y se apaga.
**Cómo:** tres momentos. Al tocar, una onda y un círculo que se abre; al andar, respira como el resplandor de lo que se toca; al llegar, chispas. Cada tamaño es un dibujo, no uno estirado, para que siga siendo nítido.
**Alternativas:** una corona de Navidad con lucecitas (se probó en la 1.6.0: demasiado para algo que sale a cada paso, y distinta del resplandor); un aro hueco de la anchura del protagonista (seguía siendo grande); flechas que se juntan o una cruz (de juego de estrategia, frías); un copo de nieve (no se ve en la nieve); huellas por todo el camino (se confunden con las pistas del guion); solo la onda (en un camino largo se olvida adónde se iba).
**Coste:** es algo que se ve a cada paso; por eso es pequeño y sin sonido propio.

## 37. Suelos apagados, no oscurecidos, y dos clases de chispa

**Por qué:** costaba distinguir a los personajes de la madera, y lo importante de lo decorativo.
**Suelo:** la rampa de cada uno se acerca a su tono medio y pierde color, con la misma luz.
**Medido:** con un velo oscuro y cálido, la parte de Zuco que se confunde con el suelo de la cocina sube del 17 al 54 %, y la de Damián en la espiga, del 20 al 29 %. Apagando el suelo no empeoran. Además, oscuro ya significa «aquí no se está».
**Chispas:** se compararon tres animaciones: una grande que respira, tres casi a la vez y tres por turnos. Por turnos siempre hay una encendida y ninguna tapa el objeto.
**Alternativas:** una estrella grande con contorno (parecía una pegatina); la misma señal para todo (no dice qué importa); hacer brillar toda la casa (distrae de la estancia).
**Coste:** el regalo de la bañera y el del muñeco son parte del mueble y llevan la chispa pequeña.

## 38. En el hielo cambia cómo se va, no adónde se llega

**Por qué:** la piscina se cruzaba como cualquier suelo, y en ella pasan el regalo azul, Siro y una pelusa.
**Qué hacen otros:** los niveles de hielo tienen fama de [pesados](https://www.giantbomb.com/ice-stage/3015-2076/), sobre todo porque quitan control. En los [puzles de hielo](https://arxiv.org/pdf/1507.00559) se resbala hasta chocar con algo. En Terraria, unos [patines](https://terraria.wiki.gg/wiki/Ice_Skates) lo vuelven una ventaja: se acelera más y se resbala menos. Para niños se pide [tolerar los toques imprecisos](https://www.nngroup.com/articles/children-ux-physical-development/). Frenar al acercarse al destino es la [«llegada» de Reynolds](https://slsdo.github.io/steering-behaviors). Se consultaron por resúmenes de buscador, no enteras. No se encontró cómo lo resuelve ningún juego de tocar para moverse.
**Cómo:** el camino es el de siempre y solo cambia la velocidad: impulso, hasta 1,4 veces la de andar, y frenada en los últimos 28 px. Al cambiar de idea, una curva que acaba en el mismo sitio, comprobada tramo a tramo; si no cabe, se gira en seco.
**Medido:** entre todos los pares de una malla de puntos del hielo se para en el píxel tocado, sin entrar en nada. En los trayectos muy cortos se tarda como mucho una décima más que andando; en conjunto, menos.
**Alternativas:** pasarse y volver (los toques sobre Siro o el regalo parecerían fallos); física de verdad, con choques (hay que corregirla con más toques); resbalar hasta el borde (es un puzle, y cambia la historia); caídas graciosas (hacen gracia una vez y cuestan tiempo todas); patines en los pies (saldrían de la nada).
**Vibración:** ninguna. Es algo que se repite, como los pasos.
**Coste:** una hoja de dibujos más por niño.

## 39. Entregar más deprisa sin probar menos

**Por qué:** cada entrega esperaba unos 15 minutos, y publicar había pasado de 2,5 a 6 en un día.
**Cómo:** cuatro pruebas a la vez en las sesiones, seis máquinas en GitHub con dos cada una, nada de pruebas de móvil si el juego no cambia y capturas repetibles.
**Medido:** entre dos tandas de capturas iguales cambiaban 38 imágenes de 42; con el reloj parado, casi siempre ninguna y, en el peor caso visto, unas cinco. Las capturas eran casi todo el peso del repositorio.
**Alternativas:** quitar pruebas o hacer solo parte (se colaría algo roto); comparar imágenes con más margen (la nieve cambia tanto como una mejora de verdad); borrar las capturas viejas del historial (obliga a reescribirlo); cuatro a la vez también en GitHub (se probó: la máquina se satura y fallan pruebas que están bien).
**Coste:** la partida completa dura dos minutos y marca el mínimo.

## 40. Un borde crema casi transparente para los personajes

**Por qué:** el pelo de Nora y el pelaje de Zuco son del color de la madera, y de espaldas costaba verlos.
**Cómo:** un píxel crema por fuera del contorno oscuro, al 22 %, menos por debajo, donde está la sombra. La sombra es más oscura donde se pisa.
**Comparado:** seis variantes con cinco personajes sobre los suelos de verdad. Con el borde entero parecían pegatinas; al 60 %, como salió en la 1.11.0, la persona responsable lo vio demasiado destacado: se prefiere discreto aunque separe menos. Una sombra muy oscura se comía los zapatos.
**Alternativas:** cambiar el pelo de Nora (ya es ella); pintarlo en cada PNG (saldría también en retratos, viñetas y postal); calcularlo en el móvil como el resplandor (más trabajo para él).
**Coste:** el atlas pesa 26 KB más.
