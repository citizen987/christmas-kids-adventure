# Registro de iteraciones

## Iteración 66 — Un borde más discreto (1.11.1)

**Entregado**

- El borde claro de los personajes es casi transparente: menos de la mitad que antes. La sombra de los pies se queda igual.

**Para probar**

- Pasear por la casa. ¿Ya no llama la atención?

**Resultado:** aprobada. Se descarta la frase de «Qué hacer ahora».

## Iteración 65 — Personajes que saltan a la vista (1.11.0)

**Entregado**

- Todos los personajes llevan un borde claro muy fino que los despega del suelo, y una sombra más oscura bajo los pies.
- El Pelusón, mientras dice que es un cojín, no lo lleva: no se le delata.

**Para probar**

- Andar con Nora de espaldas por el salón y el comedor. ¿Se la ve de un vistazo?
- ¿El borde es discreto o parece una pegatina?
- Ir a la cabaña antes de hablar con el Pelusón. ¿Sigue pasando por cojín?

**Resultado:** el borde destaca demasiado. Se pide más transparente.

## Iteración 64 — Una postal al compartir (1.10.2)

**Entregado**

- Al pasar el enlace por WhatsApp y otras aplicaciones sale una postal con Aleix, el Pelusón y Nora en la nieve, el título y «¡El Pelusón ha escondido los regalos!».

**Para probar**

- Mandar el enlace a un chat y esperar a que salga la postal antes de enviarlo. Si sale sin ella, es que WhatsApp recuerda la de antes: probar añadiendo `?v=2` al final.

## Iteración 63 — Entregas más rápidas (1.10.1)

**Entregado**

- El juego no cambia. Cambia cómo se prueba y se publica: más pruebas a la vez, mejor repartidas, y ninguna de menos.
- Si solo cambian la documentación o las capturas, no se repiten las pruebas de móvil.
- Las capturas salen siempre iguales si el juego no cambia, y solo se guardan las que cambian.
- Arreglada la prueba de la lupa, que a veces tocaba con la vista aún en movimiento.

**Para probar**

- Abrir el juego y ver que en el menú pone 1.10.1. Lo demás, como estaba.

## Iteración 62 — Patinar sobre el hielo (1.10.0)

**Entregado**

- En la piscina helada se patina: impulsos con un pie y con el otro, algo más deprisa que andando, y frenada con los brazos abiertos. Se llega justo a donde se toca.
- Al tocar otro sitio a medio camino se traza una curva.
- Posturas nuevas de Nora y de Aleix, de frente, de espaldas y de lado.
- Rayas finas que se borran en un segundo y unas pocas virutas de hielo. El sonido es un susurro por impulso, sin vibración.
- Por el bordillo de la piscina se anda y suena a piedra: antes contaba como hielo.
- Con «menos movimiento», se cruza despacio, en una postura quieta y sin rastro.

**Para probar**

- Cruzar la piscina de lado a lado, y tocar otro sitio antes de llegar. ¿Es divertido? ¿Se nota distinto?
- Hablar con Siro, darle la pelota y coger el regalo azul y la pelusa. ¿Cuesta lo mismo que antes?
- El sonido. ¿Se oye lo justo?
- ¿Va deprisa, despacio o así?

## Iteración 61 — La bañera se vacía a la vista (1.9.0)

**Entregado**

- Al quitar el tapón y cerrar el diálogo, la bañera se vacía en tres segundos: baja el agua, la espuma gira hacia el desagüe, el patito da una vuelta y se posa, y salen unas últimas pompas. El regalo queda al descubierto poco a poco.
- Sonido nuevo mientras baja: burbujeo cada vez más rápido y un ronquido al final.
- El regalo que flota es ya el mismo dibujo que luego se coge.
- Un toque se salta el vaciado. Los primeros instantes no, para no perdérselo por un toque de más al pasar el diálogo.
- Cualquier mueble puede enseñar así cómo cambia, con `al_cambiar` en `data/mobiliario.yaml`.

**Para probar**

- Quitar el tapón con el bastón. ¿Se entiende? ¿Dura lo justo?
- El «glu, glu» suena en el diálogo y otra vez al vaciarse. ¿Sobra uno?
- Coger el regalo al acabar.

## Iteración 60 — Un halo en la puerta (1.8.2)

**Entregado**

- Al pedir la segunda pista, la puerta por la que ir ya no lleva una estrella grande: su marco tiene un halo dorado suave que respira.
- Visto bueno de los suelos en calma y las chispas (1.7.0).

**Para probar**

- Pedir dos pistas seguidas por el walkie-talkie. ¿Se ve la puerta señalada? ¿Es discreto, o se escapa?

## Iteración 59 — Un círculo dorado en el suelo (1.8.1)

**Entregado**

- La corona verde de la 1.6.0 era demasiado. Ahora es un círculo pequeño, con el interior semitransparente, de la misma luz dorada que rodea a personas y objetos al tocarlos. Respira a su ritmo.
- La onda al tocar es más pequeña, a juego. Las chispas al llegar se quedan igual.

**Para probar**

- Tocar el suelo y luego a una persona. ¿Parecen de la misma familia?
- El círculo en la nieve. ¿Se ve?

## Iteración 58 — Un baño de espuma (1.8.0)

**Análisis:** los muebles que se mueven son tiras de dibujos en bucle; el motor pasa uno tras otro al `ritmo` de `data/mobiliario.yaml`. La bañera no tenía ni tira ni ritmo. Además, su espuma eran nueve bolas iguales, en fila y del mismo blanco que la loza: parecía de porcelana.

**Entregado**

- Espuma nueva: unas sesenta pompas de tamaños distintos, algo azuladas y con irisado de jabón. Rebosa un poco por el borde.
- Se mece, y algunas pompas crecen y estallan. Otras se escapan y suben por el aire.
- El regalo morado y el patito flotan, cada uno a su compás. El grifo gotea.
- El bucle dura tres segundos y medio, el triple de dibujos que los demás, para que no se note que se repite.
- La viñeta de la hoja del caso lleva la espuma nueva.
- Al quitar el tapón, todo para: la bañera vacía sigue como estaba.

**Para probar**

- Entrar en el baño y mirar la bañera un rato. ¿Parece espuma? ¿Va deprisa, despacio o así?
- ¿Se sigue viendo bien el regalo?
- Con «menos movimiento» en el móvil, está quieta.

## Iteración 57 — Suelos en calma y chispas (1.7.0)

**Análisis:** los suelos de madera y baldosa tenían entre dos y tres veces más contraste interno que las moquetas claras. Las estrellas eran iguales para un objeto y para un mueble, algunas caían fuera de su dibujo (la del árbol, sobre el sillón de los abuelos) y en la nieve no se veían.

**Entregado**

- Suelos de madera y baldosa con la mitad de contraste y un 30 % menos de color. Las moquetas se quedan igual.
- Lo que se coge lleva un halo dorado y chispas finas que lo recorren por turnos. La nota también, hasta que se lee.
- Los muebles con algo nuevo, una sola chispa pequeña, siempre sobre su dibujo.
- Solo brilla la zona en la que se está.

**Para probar**

- Entrar en el salón por primera vez. ¿Se va el ojo a la nota?
- Buscar pelusas en la nieve y en la piscina.
- ¿Se nota la diferencia entre lo que se coge y lo que solo se curiosea?

## Iteración 56 — Una corona en el suelo (1.6.0)

**Entregado**

- Al tocar el suelo se abre una corona de Navidad con una onda. Sus luces parpadean mientras se anda y, al llegar, suelta unas chispas y se cierra.
- Con «menos movimiento», la corona sale quieta.
- Visto bueno de las zonas táctiles (1.5.0).

**Para probar**

- Andar por casa, por la nieve y por el hielo. ¿Se ve bien? ¿Cansa después de un rato?
- Tocar varios sitios seguidos.

## Iteración 55 — Tocar sin apuntar tanto (1.5.0)

**Entregado**

- Lo que contesta se puede tocar hasta 16 px más allá de su dibujo. Entre dos cosas juntas gana la más cercana, así que las zonas nunca se pisan.
- Los objetos pequeños tienen algo de ventaja sobre la persona que tienen al lado.
- El margen no pasa a otra estancia, ni se come las alfombras y las puertas.
- Visto bueno de la vibración (1.4.3). Se descarta leer los diálogos en voz alta.

**Para probar**

- Tocar deprisa y sin apuntar: personas, regalos y pelusas.
- Andar por el dormitorio de los padres y la cocina, que son las más llenas. ¿Alguna vez se quería andar y se ha tocado algo?

## Iteración 54 — Cara a cara (1.4.4)

**Análisis:** se probó a llegar a cada persona, objeto y mueble desde su izquierda y desde su derecha. Al hablar, el protagonista quedaba hasta 11 píxeles más arriba o más abajo. Con Sira, Román, Bruno, Elisa y el Pelusón cruzaba siempre al mismo lado.

**Entregado**

- Se habla siempre a la misma altura, cara a cara.
- Se queda en el lado del que viene, también con objetos y muebles. Solo cruza si ahí no cabe o no se le vería.
- En la comida final, justo detrás de la silla de cada uno, y sin arrimarse a otro.
- Sitio a los dos lados: el Pelusón, en el centro de su alfombra; un abeto pequeño junto a Bruno; Sira, Aleix y Livia, unos píxeles más lejos de la pared.

**Para probar**

- Sira y Román, llegando por la izquierda y por la derecha.
- Bruno y el Pelusón, por los dos lados.
- En la comida final, hablar con todos.

## Iteración 53 — Un consejo si no se nota (1.4.3)

**Análisis:** en «No molestar» el móvil calla todas las vibraciones de una web, también las largas. Una web no puede saltárselo ni saber si está puesto: el navegador contesta que ha vibrado.

**Entregado**

- Al tocar el móvil dorado, una etiqueta dice unos segundos: «¿No se nota? Quita el modo «No molestar» del móvil.» En los tres idiomas, en Ajustes y Pausa.
- Fuera la página de prueba.

**Para probar**

- Con «No molestar» y sin él, tocar el móvil dorado. ¿Se entiende?
- Jugando sin «No molestar»: ¿la vibración es poca, demasiada o así?

## Iteración 52 — De frente (1.4.2)

**Análisis:** la 1.3.0 miraba el espejo desde un lado, y a un espejo se mira uno de frente. Además, el lavabo era tan alto que lo tapaba casi entero.

**Entregado**

- El espejo, la diana y los cuadros se miran justo de frente, un paso atrás para que se sigan viendo por encima de la cabeza.
- El lavabo es más bajo, a la altura de un niño, y el espejo queda a la vista.
- El billar, un poco más abajo, para que quepa quien mira la diana sin meterse detrás de la mesa.
- Cualquier mueble puede pedir lo mismo con `de_frente` en `data/mobiliario.yaml`.

**Para probar**

- El espejo, tocándolo desde el salón y desde el baño.
- La diana y el cuadro del perro, en la sala de juegos.

## Iteración 51 — Vibraciones que se notan (1.4.1)

**Análisis:** en un Samsung, con el juego instalado, no se notaba nada. Los pulsos iban de 12 a 40 milésimas y hay motores que apenas responden por debajo de 25 o 30. Además, Android descarta estas vibraciones si la táctil está apagada en el móvil.

**Entregado**

- Todos los pulsos, más o menos el doble de largos. Siguen siendo golpecitos.
- La muestra del ajuste es más clara, para saber si el móvil vibra.
- Qué mirar si no se nota nada, en [vibración](vibracion.md#si-no-se-nota-nada).

**Para probar**

- El móvil dorado de Ajustes: ¿se nota al dejarlo en dos ondas?
- Después, botones, personajes y un regalo. ¿Demasiado, poco o así?

**Resultado:** en un S23 sigue sin notarse, tampoco con Chrome. Con una página de prueba se ve que era el modo «No molestar»: al quitarlo vibra todo.

## Iteración 50 — Vibración (1.4.0)

**Análisis:** Android, Apple y Meta coinciden: pocas, cortas y según lo que importe cada cosa. Xbox pide poder bajarla y quitarla. Está en [vibración](vibracion.md).

**Entregado**

- Un roce en los botones y en el inventario; un toque al tocar algo que contesta o al salir las estrellas.
- Algo más cuando el objeto usado era el bueno, cuando llama el walkie-talkie y al conseguir algo. Un redoble corto en el final.
- No vibran el suelo, el decorado, los pasos ni las frases. Tampoco los errores.
- Su ajuste, un móvil dorado junto a la campanita, en Ajustes y Pausa: normal, suave o nada. Se nota al cambiarlo.
- Funciona con los sonidos quitados. En iPhone no se puede y el ajuste no sale.

**Para probar** (en Android)

- Tocar a alguien, un mueble que brille y el suelo. ¿Se nota la diferencia?
- Los botones: ¿acompañan o molestan?
- Usar un objeto donde toca y coger un regalo.
- ¿Normal o suave? Cada móvil vibra distinto.

**Resultado:** en un Samsung no se nota nada.

## Iteración 49 — Que se vea lo que pasa (1.3.0)

**Análisis:** se probó cada persona, objeto y mueble que contesta, saliendo de varios sitios y en tres momentos de la partida. El juego elegía el suelo más cercano sin mirar si se veía. El protagonista se quedaba escondido (maletas, espejo, cajas, Bruno), bajo una puerta, o tapaba lo que miraba (la diana al 92 %, el cuadro del perro, la nota, el horno).

**Entregado**

- El protagonista se pone a un lado o por delante, donde se le ve a él y a lo que toca. Por detrás, solo con quien está sentado al fondo de la mesa.
- El espejo del baño se mira desde el baño, aunque se toque desde el salón.
- Nunca se queda bajo una puerta, tras un mueble ni al otro lado de un muro.
- Con las personas, de lado y cara a cara. Si hay varias juntas, más cerca de la que se ha tocado.
- Lo que está sobre un mueble se coge arrimándose a él.
- Vale para todo lo que se añada, sin escribir nada.

**Para probar**

- El espejo, tocándolo desde el salón.
- La diana y el cuadro del perro: ¿se ven mientras se leen?
- Las maletas de los tíos, el reloj, la bañera y la nota.
- En la comida final, hablar con todos los de la mesa.

## Iteración 48 — Un resplandor suave (1.2.0)

**Entregado**

- Fuera el aro y el bocadillo dorados. En su lugar, un resplandor fino y cálido rodea la silueta de lo que se ha tocado hasta que se llega.
- Es el mismo para personas, perros, objetos y muebles que contestan, también los de la pared y la nota del suelo.
- No tapa el dibujo: solo pinta por fuera.

**Para probar**

- Tocar a alguien, la pelota, el reloj, la diana y el trineo en la nieve. ¿Se nota sin molestar?
- ¿Más suave, más fuerte o así?

**Resultado:** aprobada.

## Iteración 47 — Todos contestan (1.1.0)

**Análisis:** solo los muebles reaccionaban al dedo. Las personas, los perros y los objetos no hacían nada hasta que llegaba el protagonista, y tampoco lo que va pintado en el fondo: la nota, el espejo, la diana, los cuadros y la escalerilla. Tocar el bocadillo rojo de alguien, o la estrella de un mueble, podía no contar.

**Entregado**

- Al tocar a alguien, da un saltito, saluda con su voz y sigue al protagonista con la mirada. Un aro y un bocadillo dorados lo señalan hasta que se llega.
- Los perros ladran; Siro dormido ronca. El Pelusón hecho cojín pita y disimula.
- Los objetos también saltan. Lo que está pegado a la pared o al suelo crece un poco. Todo suena.
- Valen como diana el bocadillo de cada uno y la estrella de cada mueble.
- La marca del suelo dura hasta llegar. Tocarse a uno mismo es saludar.
- Con «menos movimiento», sin saltos, pero con todo lo demás.

**Para probar**

- Tocar a Román desde lejos: ¿se nota que ha hecho caso? ¿Y si se cambia de idea a medio camino?
- Tocar solo el bocadillo rojo.
- Siro dormido y el Pelusón en la cabaña, antes de hablarles.
- ¿Cansa el golpecito de los muebles, o el saludo de la familia, después de un rato?

**Resultado:** aprobada, salvo el aro, demasiado llamativo. Se pide algo suave que sirva también para los muebles.

## Iteración 46 — Versión 1 (1.0.0)

**Entregado**

- Primera versión completa. El menú ya no dice «provisional».
- El juego es el mismo que en la 0.45.0.

**Para probar**

- Abrir el juego y esperar un momento en el menú: abajo pone «Versión 1.0.0».

## Iteración 45 — Todo recogido (0.45.0)

**Entregado**

- El juego se ve y se juega igual. Se ha ordenado por dentro para dejarlo cerrado.
- Las pruebas en móvil están en un archivo por tema, y las que empiezan a media historia comparten la misma ayuda.
- Prueba nueva: con «menos movimiento» no hay bola verde y el Pelusón está en su sitio.
- Fuera el código que ya no se usaba. README, arquitectura, diseño y guion, al día.

**Para probar**

- Nada nuevo. La versión del menú es la 0.45.0.

**Resultado:** aprobada. Se pide cerrar la primera versión mayor, sin «provisional».

## Iteración 44 — Viñetas en el caso (0.44.0)

**Entregado**

- En la hoja del caso, cada regalo descubierto lleva una viñeta de dónde está, en vez de la cara de quien lo tiene.
- La viñeta sigue a la partida: el muñeco con la nariz o la bufanda que se le haya puesto, la bañera sin agua, Siro con su pelota y el regalo ya en el suelo.

**Para probar**

- Hablar con Zuco y abrir la hoja: ¿se entiende sin leer dónde está el regalo?
- Ponerle solo la nariz al muñeco y volver a mirarla.
- Vaciar la bañera y mirarla antes de coger el regalo.

## Iteración 43 — ¿Qué ha sido eso? (0.43.0)

**Entregado**

- Junto a la cabaña hay una bola verde que parece un arbusto. Al acercarse, da un brinco, chilla y rueda hasta meterse dentro.
- Dentro, el Pelusón se hace pasar por cojín, con los ojos cerrados. A ratos abre uno. Al hablar con él se levanta.
- Solo huye hasta que se entra en la cabaña por primera vez. No cambia nada de la historia.
- Con «menos movimiento» en el móvil, no hay bola.

**Para probar**

- Ir a la cabaña por primera vez, en una partida nueva. ¿Da tiempo a ver la bola y adónde va?
- Entrar y esperar un poco antes de hablarle: ¿se le ve abrir el ojo?
- ¿Estropea la sorpresa, o da más ganas de entrar?

## Iteración 42 — Al otro lado de la verja (0.42.0)

**Entregado**

- Tras el portón, el camino sigue hasta una calle nevada. La casa está en medio de un bosque, por los cuatro lados. Es decorado: no se puede pasar.
- El Pelusón sale peinado en los diálogos después de abrir su regalo.

**Para probar**

- Bajar hasta el portón y mirar al otro lado. ¿Se entiende que no se puede ir?
- Alejar la vista, también con el móvil tumbado.
- Darle el regalo al Pelusón y volver a hablar con él.

## Iteración 41 — Nadie detrás de la carta (0.41.0)

**Entregado**

- La carta y los objetos ya no tapan a quien juega ni a quien habla con él: la vista los coloca en el hueco libre, también con el móvil tumbado y con texto grande.
- Abajo del jardín la vista baja un poco más y enseña la nieve de fuera, que no se puede pisar.
- La vista se desliza al abrir y cerrar una conversación, y se queda quieta de una frase a otra.

**Para probar**

- Abajo del jardín, hablar con Bruno y tocar el muñeco de nieve, de pie y tumbado: ¿se ven los dos?
- Con varios objetos, pegarse a la valla de abajo: ¿se ve bien al protagonista?
- ¿Marea el movimiento al empezar y acabar de hablar?

## Iteración 40 — El walkie llama (0.40.0)

**Análisis:** el walkie ya temblaba a los 75 segundos, pero casi nadie llegaba a verlo: cualquier chiste de un mueble ponía el reloj a cero.

**Entregado**

- Solo cuenta lo que hace avanzar la historia: coger algo de la trama, estrenar estancia o descubrir una pista. Muebles, saludos y pelusas ya no reinician la espera.
- Tiembla como un teléfono, dos veces seguidas y descansa, con ondas saliendo de la antena.

**Para probar**

- Pasear por la casa tocando muebles sin seguir la historia: a los 75 segundos tiene que llamar.
- ¿Llama demasiado pronto o demasiado tarde? ¿Molesta a quien solo quiere curiosear?

## Iteración 39 — Se ve a través (0.39.0)

**Entregado**

- Si un abeto, una farola o un mueble alto tapa al protagonista, se vuelve medio transparente hasta que sale de detrás.
- Con «menos movimiento» en el móvil, cambia de golpe, sin fundido.

**Para probar**

- Pasar por detrás de los abetos, la leñera, la fuente, el perchero y el árbol de Navidad.
- ¿Se reconoce siempre dónde está? ¿Distrae al pasar deprisa por detrás de una farola?

## Iteración 38 — Todos con expresión (0.38.0)

**Entregado**

- El Pelusón y el resto de la familia también cambian de cara al hablar, cada uno con las que pide su texto.
- Tres caras nuevas: el Pelusón y los perros disimulan, Zuco suplica y Siro duerme con una pompa.
- `npm run datos` avisa si el guion pide una cara que ese personaje no tiene dibujada.

**Para probar**

- El Pelusón en la cabaña: ¿se le nota que disimula, y que se ilusiona con su regalo?
- ¿Hacen gracia Zuco y Siro?
- ¿Alguna cara no pega con lo que dice?

## Iteración 37 — Cada cosa delante o detrás (0.37.0)

**Entregado**

- La valla y el portón tapan a quien está dentro del jardín, y a los abetos de abajo. Antes estaban pintados en el suelo.
- El portón es más bajo y con los barrotes separados, entre dos pilares: detrás se sigue viendo al protagonista.
- Las pelusas y los demás objetos del suelo ya no salen encima de quien está delante. Los que están sobre un mueble se ven igual que antes.

**Para probar**

- Pasear pegado a la valla de abajo, al portón y a los pilares de los lados.
- Ponerse delante de una pelusa, y cogerla tocándola aunque quede tapada.
- ¿Se sigue viendo algo por encima de lo que no debe?

## Iteración 36 — En la pantalla de inicio (0.36.0)

**Entregado**

- El juego se puede instalar: icono propio, pantalla completa y sin barras. El menú tiene un botón Instalar cuando el navegador lo ofrece.
- Se juega sin conexión después de la primera visita, instalado o no.
- Las versiones nuevas llegan solas, sin perder partida ni ajustes y nunca en mitad de una partida.

**Para probar**

- Instalarlo en Samsung y abrirlo en modo avión.
- Al publicar la siguiente versión: abrirlo y ver que cambia solo el número del menú.
- Atrás dentro del juego instalado: a pantalla completa puede hacer falta deslizar antes para que salgan los botones del móvil.
- En iPhone: Compartir, «Añadir a pantalla de inicio». Allí la partida instalada va aparte de la de Safari.

## Iteración 35 — Retratos con expresión (0.35.0)

**Entregado**

- Aleix, Nora y Román cambian de cara al hablar: contentos, sorprendidos, preocupados o riendo, además de la de siempre.
- En el guion se escribe `{cara: riendo}` delante de la frase. Hay 77 repartidas, sin cambiar ningún texto.

**Para probar**

- ¿Se distinguen las cuatro caras de un vistazo? ¿Se nota que son los mismos?
- ¿Alguna no pega con lo que dice?
- ¿Gustan para hacer al resto de la familia, los perros y el Pelusón?

## Iteración 34 — El regalo está libre (0.34.0)

**Entregado**

- La hoja del caso tiene una frase para cuando el regalo ya se puede coger y sigue en el suelo. Antes seguía diciendo que lo tenía Zuco, Siro o Bruno.
- En ese momento, la bañera de la hoja sale vacía.

**Para probar**

- Dar la galleta a Zuco y mirar la hoja antes de coger el regalo.

## Iteración 33 — Apuntado en el caso (0.33.0)

**Entregado**

- Al averiguar dónde está un regalo, un aviso dice que se ha apuntado en la hoja y el cartelito da un respingo. Sale al acabar de hablar y una sola vez por regalo.

**Para probar**

- ¿Se nota el aviso? ¿Hace que abran la hoja?

## Retoque — La frase de la fuente (0.32.1)

- Decía que el agua estaba quieta, pero en el dibujo corre y suena. Ahora la fuente ha salido a la tía Sira, pero al revés.

## Iteración 32 — Sorpresas (0.32.0)

**Entregado**

- Un petirrojo visita el jardín: llega volando, se posa cerca, canta, picotea y da saltitos. Si se le acercan o se le toca, se va; al rato vuelve.
- Los abetos, setos y arbustos sueltan un puñado de nieve al tocarlos. También la leñera y el árbol pelado.
- Tres sonidos nuevos: el canto, el aleteo y la nieve que cae.
- Con «menos movimiento» en el móvil, no hay pájaro ni cae nieve de los árboles.

**Para probar**

- ¿Aparece el pájaro a menudo, o demasiado? ¿Da tiempo a verlo antes de que se vaya?
- Tocar los árboles: ¿se entiende que cae nieve?
- ¿Molesta alguno de los sonidos?

**Resultado de la 26:** los personajes con vida gustan. El Pelusón no se asomará: se queda en secreto.

## Iteración 31 — Música del final y muebles que suenan (0.31.0)

**Entregado**

- Una pieza alegre para el final. Entra detrás del «¡Feliz Navidad!», dura unos 50 segundos y da paso a la de la casa.
- Los 20 muebles que contestan suenan al tocarlos: la puerta de la nevera, las campanadas del reloj, los muelles de las camas, la cisterna, las monedas del sofá…
- El papel del paquete del Pelusón.

**Para probar**

- El final entero: ¿se nota que es una fiesta? ¿Se hace corta?
- Tocar muebles por la casa. ¿Se reconoce cada uno? ¿Cuál no pega?

**Resultado de la 28:** la música gusta.

## Iteración 30 — El botón Atrás (0.30.0)

**Entregado**

- El botón o gesto Atrás del móvil ya no se sale del juego: jugando abre la pausa y, en las demás pantallas, hace lo mismo que su botón de volver.
- Desde el menú sale, como en cualquier página.

**Para probar**

- En el navegador de Samsung y en Chrome: Atrás jugando, en plena conversación y en Ajustes.
- Varias veces seguidas sin tocar nada: alterna entre pausa y juego. A partir de la quinta el navegador puede salir; la partida queda guardada.
- En iPhone, deslizar desde el borde izquierdo hace lo mismo.

**Resultado de la 27:** dejar el dedo quieto funciona bien.

## Iteración 29 — El caso de los regalos (0.29.0)

**Entregado**

- Una hoja de detective con los cuatro regalos: qué se sabe de cada uno, la cara de quien lo tiene y un lacre al recuperarlo. Al pie, el sospechoso.
- Se abre desde la pausa o tocando el cartelito de los regalos, que ahora sale al leer la nota.
- Sustituye a «¿Qué me falta?». La pausa sigue contando estancias y personajes, sin decir cuáles faltan.

**Para probar**

- ¿Descubren que el cartelito se puede tocar?
- ¿Les ayuda a decidir a por qué regalo ir?
- ¿Alguien echa de menos la lista de a quién le falta saludar?

## Iteración 28 — La música (0.28.0)

**Entregado**

- Dos piezas compuestas para el juego: un vals de caja de música en la portada y un tema tranquilo, junto al fuego, durante la partida.
- La de la casa dura dos minutos, tiene ratos casi vacíos y descansa antes de repetirse.
- Baja cuando alguien habla y al salir al jardín.
- Una nota dorada en la otra punta del lazo de Ajustes y Pausa cambia su volumen, aparte de los sonidos.

**Para probar**

- Una partida entera: ¿cansa? ¿Hay demasiado silencio entre vueltas?
- ¿Tapa las voces o los pasos? ¿Se oye bien por el altavoz del móvil?
- ¿Se entiende que la campana son los sonidos y la nota, la música?
- En iPhone: que empiece con el primer toque y siga al volver de otra app.

**Resultado de la 24:** las voces gustan.

## Iteración 27 — Dejar el dedo quieto (0.27.0)

**Entregado**

- Con el dedo quieto medio segundo, una ola de estrellas señala a las personas, los objetos y los muebles que contestan, en lo ya visitado. Funciona de cerca y de lejos.
- La primera vez que se juega, tres pistas con una manopla enseñan a arrastrar, pellizcar y dejar el dedo quieto. Las que ya se han descubierto no salen.
- De lejos y tumbado, la nieve de los lados llega hasta el borde en los móviles muy alargados.

**Para probar**

- ¿Salen las estrellas sin querer al tocar despacio? Es más probable con los pequeños.
- Las pistas, con alguien que no conozca el juego: ¿ayudan o estorban? En un móvil donde ya se ha jugado salen una vez, salvo las de los gestos que se hagan antes.
- ¿Se ven bien las estrellas de lejos?

**Resultado de la 23:** pellizcar funciona en el navegador de Samsung.

## Iteración 26 — Personajes con vida (0.26.0)

**Entregado**

- Toda la familia respira, cada uno a su ritmo.
- Al hablar mueven la boca y cada uno hace su gesto, también sentados a la mesa.
- Los perros mueven la cola y sacan la lengua al acercarse el protagonista. Despiertos, dan paseos cortos; Siro, empujando su pelota.
- Tras una conversación, cada uno vuelve a mirar de frente cuando el protagonista se va.
- Con «menos movimiento» en el móvil, solo parpadean.

**Para probar**

- Hablar con cada uno: ¿se reconoce su gesto? ¿Alguno cansa?
- Alejarse después de hablar: ¿vuelven a su postura en el momento justo?
- Tocar a un perro mientras pasea: ¿es fácil acertar?

**Resultado de la 21:** los saltitos, el vuelo y el confeti gustan.

## Iteración 25 — El walkie-talkie (0.25.0)

**Entregado**

- Un walkie-talkie bajo el cartel de la estancia para pedir ayuda al otro niño desde cualquier sitio.
- Pistas por niveles en todos los pasos hasta el final: vaga, dónde es y qué hacer. En persona son las mismas.
- Desde la segunda, una estrella señala la siguiente puerta del camino y se apaga al llegar.
- Tras 75 segundos sin nada nuevo, el walkie vibra y dice «¿Krrr?».
- En el guion: `pistas`, `donde` y `{llamar: acompanante}`.

**Para probar**

- ¿Descubren solos para qué sirve el walkie? ¿Lo usan demasiado o demasiado poco?
- ¿Con qué pista entienden lo que hay que hacer: la primera, la segunda o la tercera?
- ¿El aviso llega a tiempo, tarde o molesta?

## Iteración 24 — Las voces (0.24.0)

**Entregado**

- Cada personaje balbucea su frase mientras se escribe, como en Animal Crossing. Nueve voces: los niños, agudas y rápidas; el abuelo, lento; Bruno, el más grave; el Pelusón, de juguete.
- Suenan las vocales del texto, en los tres idiomas. La voz sube al preguntar y baja al terminar.
- Lo que cuenta el narrador, entre paréntesis, va en silencio. Zuco y Siro siguen con sus ladridos y ronquidos.
- Se calla al pasar la frase y en la pausa. La campanita también la controla.

**Para probar**

- Hablar con toda la familia. ¿Se reconoce a cada uno con los ojos cerrados? ¿Alguna voz no le pega?
- ¿Cansan tras diez minutos? ¿Están altas o bajas respecto a los pasos y la chimenea?
- ¿Hace gracia el Pelusón?

**Resultado de la 22:** los sonidos del mundo gustan.

## Iteración 23 — Pellizcar (0.23.0)

**Entregado**

- Dos dedos acercan y alejan la vista, y la mueven a la vez. Se puede acercar más que antes, para ver los detalles.
- Al soltar se queda en la distancia nítida más próxima y se conserva al andar. Desde lo más lejos, tocar un sitio sigue acercando la vista.
- La lupa y el pellizco van de acuerdo.

**Para probar**

- Pellizcar por toda la casa: ¿va fluido? ¿Se nota el ajuste al soltar?
- Andar un rato con la vista más cerca o más lejos de lo normal. ¿Conviene que vuelva sola a la de siempre?
- Pellizcar con la palma apoyada, o mientras se anda.

**Resultado de la 19:** los regalos de la bañera y del muñeco de nieve se quedan a la vista desde el principio.

## Iteración 22 — El mundo suena (0.22.0)

**Entregado**

- Pasos distintos en madera, baldosa, alfombra, piedra, nieve y hielo.
- Crepitan las chimeneas, corre el agua de la fuente, el reloj hace tictac, hierve la olla y fuera sopla el viento. Suben al acercarse, bajan mientras alguien habla y callan en la pausa.
- Los cascabeles de la corona suenan al cruzar la puerta de casa y la de la cabaña.
- Zuco ladra grave; Siro, agudo y dos veces. También ronquidos, olfateo, el pito de la pelota, el bocado de la galleta, el desagüe y lo que Zuco dice que no ha sido.
- En el guion, `{suena: …}` pone sonido a cualquier frase.

**Para probar**

- Caminar un minuto seguido: ¿cansan los pasos? ¿Se distingue la nieve del parqué?
- Acercarse y alejarse de la chimenea, la fuente y el reloj.
- Hablar con Zuco dos veces y con Siro dormido. ¿Hacen gracia?
- ¿El viento molesta en un rato largo en el jardín?

**Resultado de la 16:** los sonidos de la interfaz gustan.

## Iteración 21 — Todo responde (0.21.0)

**Entregado**

- El mueble que se toca da un saltito. Los altos, como el reloj o el árbol, solo se estiran.
- Al andar se levanta polvo dentro de casa y nieve fuera. También con la familia, cuando cambia de sitio.
- Lo que se consigue asoma sobre la cabeza del protagonista y vuela al inventario o al contador de regalos o pelusas.
- Confeti en el final.
- Con «menos movimiento» en el móvil, nada de esto.

**Para probar**

- Tocar muebles por toda la casa. ¿Se entiende que los que brillan tienen algo que decir y los demás no?
- Coger una pelusa y un objeto. ¿El vuelo gusta o se hace largo?
- El final entero, por el confeti.

## Iteración 20 — Muebles que contestan (0.20.0)

**Entregado**

- 18 muebles nuevos con frase, además de la nevera y el reloj. Hay al menos uno en cada estancia. Son opcionales y brillan hasta que se tocan.
- Si hay dos muebles muy juntos, como la diana y el cuadro, contesta el que está justo bajo el dedo.
- Un mueble grande solo contesta si se toca su dibujo. Antes, el árbol tapaba parte del suelo del cuarto de los padres.

**Para probar**

- ¿Apetece ir tocando lo que brilla, o hay demasiados brillos y despistan de los regalos?
- ¿Qué frase hace más gracia a los niños? ¿Y a los mayores? ¿Sobra alguna?

## Iteración 19 — Mirar alrededor (0.19.0)

**Análisis:** al enseñar el juego, la gente intenta desplazar y ampliar con los dedos. Cada intento hacía andar al protagonista, y pellizcar en el menú o en un diálogo ampliaba la página hasta cinco veces y dejaba el juego inutilizable.

**Entregado**

- Arrastrar con un dedo mueve la vista, con un poco de inercia. Vuelve sola al tocar para andar o cuando alguien habla.
- Lupa bajo la bola de pausa: se ve casi toda la casa. Al tocar un sitio desde lejos, se va hasta allí y la vista se acerca.
- El toque cuenta al levantar el dedo y admite un poco de temblor.
- Pellizcar ya no amplía la página ni hace andar.
- Las personas, los objetos y las pelusas de las zonas sin visitar no se ven hasta entrar.
- De lejos, el escenario continúa con nieve por los lados.

**Para probar**

- Dejar el móvil a quien no lo conozca, sin explicar nada. ¿Encuentra cómo mirar? ¿Se pierde?
- ¿Se entiende la lupa?
- ¿Se echa de menos ver a la familia a través de las puertas antes de entrar?
- En iPhone: pellizcar en el menú, en la casa y en un diálogo.

## Iteración 18 — Jardín vivo (0.18.0)

**Entregado**

- Nieva en el jardín, con copos de tres tamaños. Dentro de casa, nunca; desde dentro se ve caer fuera.
- La fuente tiene agua: cae de taza en taza y hace ondas.
- Las farolas respiran, con halo. El hielo de la piscina lanza reflejos. Sale humo de la chimenea de la cabaña.
- A quien está fuera se le ve el aliento.
- Tras probar la 15: el fuego y las luces del árbol van más lentos y con cambios más suaves.
- Con «menos movimiento» en el móvil no hay nieve ni vaho.

**Para probar**

- El jardín entero: ¿la nieve ambienta o estorba para ver lo que se puede tocar?
- La chimenea del salón y el árbol: ¿ahora van al ritmo que gusta?
- ¿Va fluido el jardín en el móvil?

## Iteración 17 — El Pelusín (0.17.0)

**Entregado**

- Diez pelusas verdes repartidas por la casa y el jardín. Son opcionales, se cuentan aparte y se pueden coger desde el principio.
- Después del final, el Pelusón las pide. Con las diez hace un Pelusín, que se queda dando saltitos a su lado en el comedor y contesta al tocarlo.
- Damián y Elisa tienen frase nueva para el Pelusín.
- Después del final, el otro niño dice en qué estancia queda alguna.
- En el guion: `{reunir: [pelusas, 5]}`, para decir algo a mitad de una colección.

**Para probar**

- ¿Se ven las pelusas sin estorbar para jugar a lo principal?
- ¿Apetece buscarlas después del final? ¿Bastan las pistas del otro niño?
- ¿Hace gracia el Pelusín?

## Iteración 16 — Sonidos de la interfaz (0.16.0)

**Análisis:** cómo lo hacen otros juegos y guías de estilo, y qué se toma de cada uno, en [sonido](sonido.md).

**Entregado**

- 14 sonidos propios para botones, inventario, diálogos, objetos, regalos y final: madera, papel, cristal, campanillas y cascabeles.
- Campanita en Ajustes y Pausa para dejarlos normales, suaves o en silencio. Se recuerda.
- Cada sonido es una receta en `data/sonidos.yaml`; no hay grabaciones ni nada que descargar.
- Cada componente trae su sonido, y las pruebas avisan si un botón se queda mudo.

**Para probar**

- Con el volumen del móvil a la mitad: ¿alguno cansa, molesta o casi no se oye?
- ¿Se nota la diferencia entre avanzar y volver? ¿Hace ilusión coger un regalo?
- En iPhone: con el interruptor de silencio no debería sonar, y al volver de otra app debería seguir sonando.

## Iteración 15 — Casa encendida (0.15.0)

**Entregado**

- Arden las chimeneas del salón y de la cabaña, con chispas y una luz viva en el suelo.
- Las luces del árbol se avivan por turnos. Se mueven las llamas de las velas y del aplique, y el péndulo del reloj.
- Sale vapor de la olla de la cocina y de la taza del salón.
- Durante las conversaciones sigue todo en marcha: fuego, luces, globos y parpadeo de los personajes. En la pausa se para.
- Si el móvil pide menos movimiento, el ambiente se queda quieto.

**Para probar**

- El salón, la cocina, la cabaña y el comedor. ¿Se nota la vida sin distraer?
- ¿Se siguen distinguiendo los brillos de lo que se puede tocar?
- Un diálogo largo junto a la chimenea.
- ¿El móvil se calienta o gasta más que antes?

**Resultado:** gusta. Se piden más lentos o suaves el fuego y las luces del árbol, y seguir con el jardín.

## Iteración 14.1 — Repaso del final (0.14.1)

**Corregido**

- El Pelusón ya no tapa a Damián en la mesa.
- Tras la confesión se dice adónde ir: «¡Pues corre al comedor, que la abuela ya está sirviendo!».
- El otro niño da las pistas del final aunque no se le haya saludado antes. Decía que no había regalos, con los cuatro ya encontrados.
- Si el juego falla al cargar, el aviso ya no enseña la foto del final.

**Para probar**

- La confesión en la cabaña y la llegada al comedor.

## Iteración 14 — El final (0.14.0)

**Entregado**

- La historia completa: huellas hasta la cabaña, confesión del Pelusón, comida con toda la familia sentada a la mesa y un regalo para él.
- Cada uno tiene su sitio y su frase en la mesa. La banqueta verde era la del Pelusón y los regalos vuelven bajo el árbol.
- Foto final con los once. El Pelusón se queda peinado, también en el escenario.
- El otro niño da pistas hasta el último paso.
- La mesa, las diez sillas y la banqueta son ahora muebles aparte: la gente se sienta entre la silla y el mantel, con las posturas de la 13.3.
- En el guion: `reunir`, para cuando se completa una colección; `mira`, hacia dónde mira un personaje; y varios personajes en la imagen del final.
- Para terminar ya no hace falta visitar todo ni saludar a todos. Las partidas que tenían los cuatro regalos pueden seguir y ver el final.

**Para probar**

- Partida entera, a poder ser con niños: ¿cuánto dura? ¿Dónde se paran?
- ¿Se entiende que hay que ir a la cabaña y luego al comedor?
- ¿Se hace larga la confesión?

## Iteración 13.3 — Todos a la mesa, en dibujo (0.13.3)

**Entregado**

- Postura sentada de las ocho personas, los dos perros y el Pelusón, de frente, de espaldas y de lado. Se verá en la comida final; la escena llega con la iteración 14.

**Para probar**

- Nada todavía: el juego se ve igual que en la 13.2.

## Iteración 13.2 — Perros y Pelusón (0.13.2)

**Entregado**

- Zuco y Siro, rehechos en volumen como bulldogs franceses: Zuco, canela con antifaz y orejas negros y pechera blanca; Siro, blanco con ojeras, orejas moteadas y los dientes de abajo asomando.
- Sus posturas: sentado en el regalo, dormido y con la pelota.
- El Pelusón, con mechones, ojos saltones y bufanda con punta.
- Retrato propio de los tres en los diálogos. Icono del juego con el Pelusón nuevo.

**Para probar**

- Hablar con los perros antes y después de sus regalos, y con el Pelusón.

**Resultado:** se pide dibujar a la familia sentada para la comida final.

## Iteración 13.1 — Personajes con cara propia (0.13.1)

**Entregado**

- Las ocho personas de la familia, rehechas en volumen: peinado, barba, gafas, cuerpo y ropa de cada cual, de frente, de espaldas y de lado.
- Retrato propio en los diálogos, con el doble de detalle: ojos, cejas, gafas y sonrisa.

**Para probar**

- Hablar con todos. ¿Se reconoce a cada cual en pequeño y en el retrato?
- Andar en las cuatro direcciones con Aleix y con Nora.

**Resultado:** visto bueno para seguir con los perros y el Pelusón.

## Iteración 13 — El regalo morado (0.13.0)

**Entregado**

- El regalo morado de principio a fin: flota en la bañera, bajo la espuma. Román deja su bastón, que está en el cuarto de los abuelos, y con él se quita el tapón.
- La bañera se vacía a la vista y el patito se queda en seco.
- Livia cuenta de quién era ese baño. Respuestas propias al usar el bastón con los perros, Román o el Pelusón, y al mojar la galleta o la pelota.
- Pistas para los cuatro regalos. El final provisional los pide todos; quien ya lo había visto puede seguir su partida.
- Hecho solo con contenido y dibujos, sin tocar el código del juego.

**Para probar**

- ¿Se ve el regalo en la bañera al entrar en el baño?
- ¿Se entiende que hace falta el bastón y dónde está?
- Partida entera con los cuatro regalos: ¿cuánto dura?

## Iteración 12.1 — Árbol del salón y puerta de casa (0.12.1)

**Análisis:** las dos hojas de la puerta estaban pintadas dentro del hueco de paso, así que se andaba por encima de ellas.

**Entregado**

- Puerta roja de dos hojas, abierta de par en par contra la fachada, con una corona en cada una. El paso queda libre y las hojas estorban como cualquier mueble. Sale luz de casa a los escalones.
- Farolas de la entrada, un poco más separadas para no tapar la puerta.
- Árbol de Navidad en volumen: ramas sueltas, bolas, guirnaldas con luces, estrella y macetero con lazo.

**Para probar**

- Entrar y salir de casa varias veces, también pegado a los lados.
- Pasar por delante y por detrás del árbol.

**Resultado:** visto bueno para seguir con los personajes.

## Iteración 12 — El regalo dorado (0.12.0)

**Entregado**

- El regalo dorado de principio a fin: el muñeco de nieve lo lleva de sombrero y Bruno lo cambia por una nariz y una bufanda. La zanahoria la da Damián; la bufanda está en el cuarto de los tíos y hace falta permiso de Sira.
- El muñeco cambia a la vista con cada cosa que se le pone, en cualquier orden, tocándolo a él o a Bruno.
- Pistas para los tres regalos.
- En el guion, `con` admite varios destinatarios.
- El jugador automático prueba también a acabar un regalo antes de empezar otro. Así salen todas las escenas en menos partidas.

**Para probar**

- ¿Se entiende el trato de Bruno y a quién pedir cada cosa?
- Poner la nariz y la bufanda en los dos órdenes.

## Iteración 11.1 — Todos los muebles en volumen (0.11.1)

**Entregado**

- Casa: billar con troneras y bolas, chimenea de ladrillo con repisa, vitrina con platos, estantería de libros sueltos, baúl con su osito, isla de cocina con masa y rodillo, bañera con patas doradas y patito, y el resto de muebles.
- Exterior: fuente helada de tres pisos con carámbanos, muñeco de nieve con chistera, leñera, trineo, farolas, tocón y rocas.
- Mismo sitio y mismo hueco en el suelo que antes: los recorridos no cambian.

**Para probar**

- Una vuelta por toda la casa y el jardín. ¿Se reconoce cada mueble? ¿Alguno desentona?

**Resultado:** muy bien. Se pide mejorar el árbol del salón y la puerta de casa.

## Iteración 11 — El regalo azul (0.11.0)

**Entregado**

- El regalo azul de principio a fin: Siro duerme abrazado a él sobre el hielo, y se va patinando tras su pelota, que está en el salón.
- Los dos regalos se consiguen en cualquier orden. El otro niño da la pista de lo que esté a medias y, si no hay nada, de por dónde seguir.
- Respuestas propias al ofrecer la pelota a Zuco, Damián o el Pelusón.
- El final provisional pide los dos regalos. Quien ya lo había visto puede seguir su partida y volver a verlo.

**Para probar**

- ¿Se entiende que Siro sueña con su pelota y dónde está?
- Empezar por el azul o dejar uno a medias. ¿Las pistas siguen teniendo sentido?

## Iteración 10.2 — Camas y litera (0.10.2)

**Entregado**

- Camas con almohadas mullidas, sábana doblada, colcha que cae por los lados y patas. Cada pareja tiene la suya: copos sobre azul con cabecero de arco, retales con barrotes torneados y cuadros escoceses con tablones.
- Litera con dos pisos de verdad: se ve la cama de abajo a la sombra de la de arriba, con barandilla y escalera. Ocupa menos suelo y deja más sitio para jugar.
- Banderines del cuarto de los niños, junto a la ventana.

**Para probar**

- Entrar en los cuatro cuartos. ¿Pega cada cama con sus dueños?

**Resultado:** gusta. Se pide seguir con todos los elementos de forma autónoma.

## Iteración 10.1 — Asientos con buena perspectiva (0.10.1)

**Análisis:** el sofá de espaldas era uno de frente con una tabla delante; las sillas de los lados, la de frente medio tapada; las de frente no tenían asiento.

**Entregado**

- Sofá, sillones, sillas, banqueta y banco del jardín, rehechos con asiento, grosor, patas y la misma perspectiva.
- Sillones girados hacia el centro de cada estancia; alguna silla, algo torcida.
- Manta navideña en el respaldo del sofá.

**Para probar**

- Salón, comedor, cabaña y cuarto de los abuelos. ¿Se entiende cada mueble de un vistazo?
- Pasear alrededor de la mesa y del sofá.

**Resultado:** gusta. Se sigue con las camas y la litera.

## Iteración 10 — El regalo rojo (0.10.0)

**Entregado**

- La nota del Pelusón, bajo el árbol del salón.
- El regalo rojo de principio a fin: Zuco está sentado encima, Elisa da permiso para coger la galleta y Zuco se levanta a cambio.
- El otro niño da siempre la pista del siguiente paso.
- Respuestas propias al ofrecer la galleta a Elisa, Siro o el Pelusón.
- Para llegar al final provisional también hace falta el regalo rojo.
- Partidas anteriores a la versión 0.7: las escenas con condiciones ya no se dan por vistas, porque dejarían el puzle sin salida.

**Para probar**

- Jugar sin ayuda desde el principio. ¿Se entiende que hay que pedir permiso?
- Volver a hablar con el otro niño tras cada paso. ¿Ayudan las pistas o dicen demasiado?

## Iteración 9.2 — Una sola letra pixel (0.9.2)

**Entregado**

- Jersey 10, una letra pixel gruesa y clara, en toda la interfaz: diálogos, títulos, botones y carteles.

**Para probar**

- Leer varios diálogos seguidos, también con los niños y con el tamaño Grande.

## Iteración 9.1 — Letra más fácil de leer (0.9.1)

**Análisis:** la letra pixel encaja con el juego, pero cuesta leerla en frases. Se compararon ocho opciones en el diálogo real, a tamaño de móvil.

**Entregado**

- Diálogos, avisos, opciones y listas, en Andika, una letra pensada para aprender a leer.
- La letra pixel queda para títulos, botones y carteles, siempre en negrita.

**Para probar**

- Leer varios diálogos seguidos, también con los niños.
- ¿Se leen bien los botones y carteles, que siguen en pixel?

**Resultado:** la mezcla de letra lisa y pixel queda extraña. Se pide una más pixel.

## Iteración 9 — Un escenario que cambia (0.9.0)

**Análisis:** se escribió en borrador el guion aprobado y se pasó por el comprobador. Los puzles cabían, pero el escenario no podía cambiar: ni Zuco levantarse, ni aparecer huellas, ni reunirse todos al final.

**Entregado**

- `estados`: personajes, objetos y muebles cambian de sitio, aparecen, desaparecen o cambian de dibujo según lo que haya pasado. Se escribe en `data/`.
- Colecciones: los regalos se cuentan aparte y no llenan el inventario. Sirven también para las pelusas.
- «¿Qué me falta?» en la pausa: a quién no se ha saludado y dónde no se ha estado.
- Condición `alguna`: basta con que se cumpla una.
- Un test que juega partidas enteras en distinto orden y avisa si alguien puede quedarse atascado.
- De muestra, provisional: Zuco se come la galleta, se aparta y deja ver un regalo.

**Para probar**

- Dar la galleta a Zuco, coger el regalo y salir y volver a entrar.
- ¿Se entiende el cartelito de los regalos?
- ¿Ayuda «¿Qué me falta?» o desvela demasiado?

## Iteración 8.1 — Medidas de la interfaz (0.8.1)

**Análisis:** se había probado con la pantalla entera (412 × 839), pero con las barras del navegador quedan unos 360 × 603. El menú pedía 812 de alto; Ajustes, 675; elegir protagonista, 628. Los botones medían entre 52 y 58, más de lo que recomiendan las guías (44 a 48), y los marcos de Aleix y Nora salían de distinto ancho.

**Entregado**

- Todas las pantallas caben sin desplazarlas, de pie y tumbado, también con texto grande. Una prueba lo comprueba en cuatro tamaños.
- Botones de 44 a 48; bola de pausa, cartel e inventario, algo menores.
- Diálogos como en los RPG japoneses: cara a la izquierda, nombre en una placa y texto que se va escribiendo. Un toque lo completa; otro lo pasa.
- Aleix y Nora, con marcos iguales y la misma estatura, también en la partida.

**Para probar**

- Que ninguna pantalla se corta, tampoco al girar el móvil.
- ¿Va bien la velocidad a la que se escribe el texto?

**Resultado:** todo correcto. La letra pixel cuesta leerla en los diálogos.

## Iteración 8 — Interfaz de cuento de Navidad (0.8.0)

**Análisis:** el escenario tenía luz, volumen y materiales, y encima había rectángulos planos con la letra del móvil. En los juegos pixel art con interfaces cuidadas se repiten tres ideas: los menús son objetos del mundo (libros, cartas, carteles), los marcos se estiran sin deformar las esquinas y todo comparte tamaño de píxel, también la letra.

**Entregado**

- Menú: la tapa de un cuento de cuero rojo y oro, sobre un pueblo nevado de noche, con guirnalda de luces y copos cayendo.
- Elegir protagonista, Ajustes y Pausa: páginas de ese libro, con lazo en el título y marcapáginas.
- Diálogos, avisos y confirmaciones: cartas con orla de correo aéreo y lacre. El retrato va en el sello.
- En la partida: cartel de madera colgante, bola del árbol para la pausa, cajitas para los objetos y etiqueta de regalo para los avisos.
- Botones de tela con puntadas; el principal, con nieve encima. El progreso se llena como un bastón de caramelo.
- Letra pixel propia, con los signos de los tres idiomas.

**Para probar**

- ¿Se lee bien la letra nueva en los diálogos, también quien está empezando a leer? En Ajustes está el tamaño grande.
- ¿Se reconoce la bola como botón de pausa?
- Girar el móvil en el menú y en Ajustes.

**Resultado:** gusta el estilo. Se piden botones menores, diálogos con la cara a la izquierda, protagonistas iguales y que todo quepa sin desplazar.

## Iteración 7 — Usar, tocar y tres idiomas (0.7.0)

**Entregado**

- Usar objetos del inventario con personajes, muebles u otros objetos, con respuesta cuando no sirven.
- Muebles que responden al tocarlos y brillan mientras tienen algo nuevo. De muestra, la nevera y el reloj, con las frases ya aprobadas.
- Juego completo en castellano, catalán e inglés: usa el idioma del móvil y se cambia en Ajustes.
- Comprobación automática de traducciones que faltan, sobran o se han quedado viejas.

**Para probar**

- ¿Se entiende cómo usar la galleta? Zuco tiene una respuesta propia.
- ¿Suenan naturales las frases en catalán y en inglés?

## Iteración 6 — Todo por piezas (0.6.0)

**Análisis:** cambiar una frase tocaba dos archivos, un puzle solo cabía en el código, el mapa era un único JSON con 153 muebles y varios archivos mezclaban tareas.

**Entregado**

- `data/` en YAML: un archivo por estancia y por capítulo, con las frases dentro de cada escena.
- Sistema de escenas con condiciones y efectos, para escribir puzles sin tocar código.
- Comprobación de los datos con mensajes en español, también antes de publicar.
- Código y scripts de dibujo repartidos por componentes.
- Corregido: una partida dañada podía dejar al personaje encerrado en el bosque.
- El juego se ve y se juega igual: los 106 gráficos son idénticos byte a byte.

**Para probar**

- Que todo sigue como estaba y la partida guardada continúa donde se dejó.

**Resultado:** aprobada. Se piden ya las dos funciones que faltaban y poder jugar en catalán e inglés.

## Iteración 5 — Puertas y estancias que se distinguen (0.5.0)

**Análisis:** casi toda la casa tenía el mismo suelo, los pasos eran huecos sin marco y todo estaba igual de iluminado.

**Entregado**

- Marcos de puerta con dintel, umbral y cartel con dibujo; se pasa por debajo.
- Suelo propio en cada estancia y paredes de color en los dormitorios.
- Columnas y cambio de parqué entre salón y comedor.
- La zona en la que se está se ilumina y las demás quedan en penumbra.
- El nombre de la estancia se anima al cambiar.

**Para probar**

- ¿Queda claro por dónde se sale y a dónde lleva cada puerta?
- ¿La penumbra tiene buena intensidad?

**Resultado:** aprobada, mucho mejor. Se pide dejar el proyecto modular antes de seguir con el guion.

## Iteración 4 — Más compacto y con volumen (0.4.0)

**Análisis:** los muebles ocupaban el 1 % del pasillo, el 6 % del salón y el 3 % del jardín. Recorrerlo todo llevaba 66 segundos de caminata.

**Entregado**

- Escenario a un tercio de su superficie y mitad de caminata: 33 segundos.
- Fuera pasillo, despacho, aseo y cuarto de los perros, cuya cama pasa al salón. La fuente es parte del jardín. Quedan 13 estancias.
- Todos los muebles, muros, suelos y el jardín redibujados con luz, volumen y sombras.
- Personajes con el mismo tamaño y un sombreado suave.
- Guion general aprobado y adaptado a la casa nueva.

**Para probar**

- ¿Se llega rápido a todas partes? ¿Falta o sobra algo?
- ¿Se distinguen bien los personajes sobre los muebles?

**Resultado:** aprobada, mucho mejor en general. Se pide distinguir mejor las estancias y sus entradas.

## Iteración 3 — La casa del dibujo (0.3.0)

**Entregado**

- Casa y jardín rehechos a partir del dibujo de la persona responsable: 18 estancias en un escenario más de cuatro veces mayor.
- Estancias nuevas: cuartos de los tíos y de los perros, aseo, despacho, sala de juegos y fuente helada. La caseta pasa a ser una cabaña con chimenea.
- Interior de madera, camino de adoquines, verja con portón y casi cincuenta muebles nuevos.
- Se ve un poco más de escenario y se camina algo más rápido.
- Borrador del guion adaptado a la casa nueva.

**Para probar**

- Recorrer la casa: ¿es fácil orientarse y pasar por las puertas?
- ¿El tamaño del jardín es cómodo o se hace largo?
- ¿Los personajes se ven a buen tamaño?

**Resultado:** los personajes se ven a buen tamaño, pero todo es demasiado grande y vacío, y los gráficos, planos. Guion general aprobado.

## Iteración 2 — Casa de una planta y borrador de guion (0.2.0)

**Entregado**

- Casa de una planta con las mismas 12 estancias y jardín rehecho.
- Escenario sin cuadrícula: muros finos, formas redondeadas y caminos en línea recta.
- Cuerpos distintos para cada personaje, barbas enteras y abuelo barrigón.
- Un PNG por dibujo en el repositorio; un único atlas en el móvil.
- Las partidas anteriores conservan el progreso.
- Borrador del guion en `docs/guion.md`, sin implementar.

**Para probar**

- Continuar la partida que ya había.
- Recorrer la casa y el jardín: ¿se sigue notando la cuadrícula?
- Hablar con todo el mundo y fijarse en los cuerpos y las barbas.

**Resultado:** gustan el movimiento y los personajes. Se pide otra casa y un jardín más grande, a partir de un dibujo. El guion queda pendiente.

## Iteración 1 — Versión jugable sin guion (0.1.0)

**Entregado**

- Estructura del repositorio, documentación, tests y publicación automática.
- Menú, elección de protagonista y nombre, ajustes, pausa y confirmaciones.
- Escenario completo: 12 estancias en dos plantas y jardín.
- 10 personajes con frases de prueba y un objeto para recoger.
- Autoguardado versionado y tolerante a daños.
- Aviso provisional al completar el recorrido.

**Para probar**

- Recorrer todo el escenario y hablar con todo el mundo.
- Cambiar de app a media partida, volver y reanudar.
- Cerrar el navegador y usar Continuar.
- Girar el móvil.

**Resultado:** aprobada. Se pide una sola planta, menos aspecto de casillas, personajes más distintos entre sí, barbas enteras, abuelo más gordo y dibujos por separado.
