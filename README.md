# Christmas Kids Adventure

Aventura point and click en 2D, con vista cenital, estilo pixel art, humor y colores navideños.

## La historia

Es la mañana de Navidad y debajo del árbol no hay nada. El **Pelusón**, un bicho verde, redondito y peludo, ha escondido todos los regalos por la casa y el jardín. Toca encontrarlos.

## Personajes

| Personaje | Quién es |
|---|---|
| **Aleix** o **Nora** | Protagonista, a elegir; puedes cambiarle el nombre |
| Román y Elisa | Abuelos |
| Damián y Livia | Padres |
| Sira y Bruno | Tíos |
| Zuco | Bulldog francés canela |
| Siro | Bulldog francés blanco |
| Pelusón | El villano |

Al empezar se elige protagonista y se puede escribir otro nombre. El nombre se guarda solo en el navegador del jugador.

## Escenarios

- Casa de una planta, con dormitorios, salón, cocina y sala de juegos
- Jardín con verja, fuente helada y cabaña
- Piscina congelada, convertida en pista de hielo

## Cómo se juega

- Toca el suelo para caminar.
- Toca objetos para recogerlos o accionarlos.
- Toca a la familia o a los perros para interactuar.
- Lo que lleva un halo dorado se coge o hace avanzar la historia. Los muebles con una chispa pequeña tienen algo que decir.
- Usa los objetos del inventario para resolver puzles y conseguir pistas.

## Jugar

<https://citizen987.github.io/christmas-kids-adventure/>

Se puede instalar en la pantalla de inicio y jugar sin conexión. Se actualiza solo.

## Técnica

- [Phaser](https://phaser.io), TypeScript y Vite, sin CDN ni controles en pantalla.
- Gráficos pixel art y sonidos originales, hechos por código con Claude.
- Pensado para móvil y publicado con GitHub Pages.

| Carpeta | Contenido |
|---|---|
| [`docs/`](docs/) | [Diseño](docs/diseno.md), [guion](docs/guion.md), [cómo escribirlo](docs/escribir-el-guion.md), [arquitectura](docs/arquitectura.md), [decisiones](docs/decisiones.md), [sonido](docs/sonido.md), [vibración](docs/vibracion.md), [backlog](docs/backlog.md) e [iteraciones](docs/iteraciones.md) |
| [`src/`](src/) | Código: `logic` (reglas), `engine` (gráficos), `ui` (menús), `audio` (sonidos), `haptics` (vibración) y `app` (los une) |
| [`data/`](data/) | Guion, personajes, objetos, estancias y textos, sin código |
| [`tools/`](tools/) | Comprueba y compila `data/` |
| [`assets/`](assets/) | Gráficos y los scripts que los dibujan |
| [`tests/`](tests/) | Pruebas de la lógica y en Chrome con tamaño de móvil |

## Estado

Versión 1, completa: se juega de principio a fin en castellano, catalán e inglés, con sonido y música. Cada entrega está en las [iteraciones](docs/iteraciones.md) y lo que podría venir después, en el [backlog](docs/backlog.md).
