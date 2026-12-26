# data/

Todo el contenido del juego, separado del código. Está en YAML, que admite comentarios y frases sin comillas. `npm run datos` lo comprueba.

| Archivo | Contenido |
|---|---|
| `juego.yaml` | Idiomas, portada, punto de inicio, colecciones, orden de los capítulos y final |
| `guion/` | Un archivo por capítulo: diálogos, condiciones y efectos. [Guía para escribirlo](../docs/escribir-el-guion.md) |
| `caso.yaml` | La hoja del detective: [qué se sabe de cada regalo](../docs/escribir-el-guion.md#la-hoja-del-caso) |
| `personajes.yaml` | Nombre, [voz](../docs/sonido.md#las-voces), lugar y [estados](../docs/escribir-el-guion.md#que-las-cosas-cambien) de cada uno, cuáles son protagonistas, quién mueve la cola, cómo responde al tocarlo y quién [corre a esconderse](../docs/escribir-el-guion.md#quien-corre-a-esconderse) |
| `objetos.yaml` | Nombre, descripción, lugar, estados y colección de lo que se puede coger |
| `estancias/` | Un archivo por estancia: nombre, forma, luz, suelo y muebles |
| `escenario.yaml` | Lo común a todas: tamaño, muros, vallas, camino, piscina, bosque y lo que canta el pájaro |
| `mobiliario.yaml` | Tipos de mueble, el hueco que ocupan, si se mueven solos o enseñan cómo cambian, si sueltan nieve y si un pájaro puede posarse |
| `interfaz.yaml` | Textos de menús y botones |
| `musica.yaml` | Partituras de la música. [Guía](../docs/sonido.md#la-música) |
| `sonidos.yaml` | Instrumentos, sonidos, pisadas y vocales de las voces. [Guía](../docs/sonido.md) |
| `vibraciones.yaml` | Patrones de vibración y en qué momento va cada uno. [Guía](../docs/vibracion.md) |
| `traducciones/` | Todo lo anterior en catalán y en inglés, con el original al lado |

Cada nombre y cada frase está junto a lo que describe. El juego les pone una clave (`char.elisa`, `room.cocina`, `guion.saludos.elisa_saludo.1`) y la busca en el idioma elegido.

## Escenario

- Todo va en píxeles. Los rectángulos son `[x, y, ancho, alto]`.
- `forma` es `[rect, x, y, ancho, alto]` o `[ellipse, centro x, centro y, radio x, radio y]`. Si dos estancias se solapan, gana la más pequeña.
- Muebles, personajes y objetos se colocan por el centro de su base.
- No se escribe desde dónde se toca cada cosa: el juego elige el sitio donde mejor se ve. Con `de_frente: true` en `mobiliario.yaml`, siempre justo delante, como un espejo. Basta con dejar suelo libre a un lado o por delante.
- Lo que cambia durante la partida lleva `estados`. Un mueble así se escribe `tipo: {lugar: [x, y], estados: […]}`.
- Los muros indican su remate; la cara frontal, de `cara_muro` píxeles, se pinta debajo y también bloquea el paso.
- `luz` es la zona que se ilumina al entrar, sin contar los muros. Con `luz_de` se comparte la de otra estancia.
- Con `aire_libre: true`, en esa zona nieva y se ve el aliento.
- `camino`, `losas` y `piscina` solo se pintan: no bloquean el paso.
- Una puerta nueva necesita su hueco en el muro y un mueble `puerta_…` con la base 40 px por debajo del borde superior del muro.
- **Tras mover cualquier mueble o cambiar suelos y muros hay que repintar el fondo con `npm run assets`.** Un test avisa si se olvida.
