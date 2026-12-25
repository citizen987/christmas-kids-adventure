# Diseño del juego

## Idea

Es la mañana de Navidad y no hay regalos bajo el árbol. El Pelusón los ha escondido. Partida cortita, familiar y con humor.

## Reglas

- **Un único escenario**, sin niveles ni fases: planta alta, planta baja y jardín, conectados y accesibles desde el principio.
- **Para terminar** hay que visitar todas las estancias y hablar al menos una vez con todos los personajes, perros incluidos. El guion añadirá los regalos y los puzles.
- **Protagonista** a elegir, Aleix o Nora, con nombre editable (12 caracteres). El otro aparece como personaje.

## Escenario

| Zona | Estancias |
|---|---|
| Planta alta | Cuarto de los niños (inicio), de los padres, de los abuelos, baño, pasillo |
| Planta baja | Recibidor, salón, cocina, comedor |
| Jardín | Jardín, piscina helada, caseta |

La planta alta está dibujada al norte de la baja, con un trozo de tejado en medio y la escalera uniéndolas. Se sube y se baja andando, sin cortes. Del recibidor y del comedor se sale al jardín.

## Personajes y dónde están ahora

| Personaje | Lugar provisional |
|---|---|
| Aleix o Nora (el no elegido) | Cuarto de los niños |
| Livia | Cuarto de los padres |
| Román | Salón |
| Elisa, Zuco | Cocina |
| Damián | Comedor |
| Sira | Recibidor |
| Bruno | Jardín, junto al muñeco de nieve |
| Siro | Piscina helada |
| Pelusón | Caseta |

## Controles

- Tocar el suelo: caminar. Si se toca un muro o un mueble, se va al punto accesible más cercano.
- Tocar un personaje u objeto: acercarse y hablar o recoger.
- Tocar el inventario: descripción del objeto. Usarlo sobre algo llegará con los puzles.
- Un bocadillo señala a quien aún no se ha saludado; un brillo, los objetos que se pueden coger.

## Pantallas

- **Menú:** Continuar (si hay partida), Nueva partida, Ajustes.
- **Ajustes:** tamaño del texto, velocidad al caminar, borrar partida.
- **Pausa:** progreso, Reanudar, Reiniciar, Salir. Se abre sola al cambiar de app.
- Sustituir, reiniciar o borrar una partida pide confirmación. Al empezar otra, la anterior no se pierde hasta pulsar «¡A jugar!».

## Estilo

Pixel art propio de 16×16 por casilla, vista cenital inclinada, contorno oscuro y paleta navideña común (`assets/scripts/paleta.mjs`). El aspecto de los personajes es provisional.
