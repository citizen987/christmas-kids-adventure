# Sonido

Guía de estilo y manual para añadir sonidos. Las recetas están en `data/sonidos.yaml`.

## Qué hacen otros

| Referencia | Qué dice | Qué se hace aquí |
|---|---|---|
| [Material Design](https://m2.material.io/design/sound/applying-sound-to-ui.html) | Cada sonido, según su importancia. Los que se repiten, cortos. Los de logro, reservados. El silencio también se diseña | Tres niveles; caminar y cambiar de estancia no suenan |
| [Android, avisos sonoros](https://developer.android.com/design/ui/ai-glasses/guides/interaction/earcons) | Pocos y fáciles de distinguir: hay que aprenderlos | Un sonido por significado, no por pantalla |
| [Menús en juegos](https://www.getly.store/store/procedural-pixel-works-mwgcav1z/posts/menu-sounds-in-godot-4-hover-confirm-back-and-error-sounds-on-every-button-automatically) | Aceptar sube, volver baja, y se ponen a todos los botones de una vez | Igual, y cada clase de botón trae el suyo |
| [Audiokinetic](https://www.audiokinetic.com/en/blog/approaching-ui-audio-ui-design-perspective-1) | Diseñar el sonido como parte de la interfaz | Suena el material que se ve: madera, papel, cristal, campanillas |
| [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/provide-separate-volume-controls-or-mutes-for-effects-speech-and-background-music/) y [Xbox 105](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/105) | Volumen aparte para efectos y música; nada importante solo con sonido | Campanita para los sonidos; la música tendrá su control. Todo lo que suena también se ve |
| [Celeste](https://www.thegamer.com/celeste-sound-designer-reveals-how-the-games-dialogue-audio-was-created/), Undertale, Animal Crossing | Los personajes «hablan» con ruiditos, cada uno con su tono | Propuesto para más adelante |

## Estilo

**Una caja de juguetes de Navidad.** Sonidos pequeños, redondos y cálidos.

- **Suena lo que se ve:** madera en los botones, papel en las cartas, cristal en la bola de pausa y campanillas y cascabeles en lo bueno.
- **Una escala de cinco notas** (do, re, mi, sol, la): ninguna combinación desafina. La música futura irá en la misma.
- **Subir es avanzar o coger; bajar es volver o guardar.**
- **Tres niveles:**

| Nivel | Cuáles | Volumen |
|---|---|---|
| Susurro | Diálogos | Hasta 0,2 |
| Discreto | Botones, inventario, pausa | De 0,2 a 0,4 |
| Premio | Objeto, tesoro, final | Más de 0,4 |

- **Un toque, un sonido.** Se pueden sumar un premio y el papel del diálogo que se cierra; nada más.
- **Sin errores que riñan.** No hay zumbidos: si algo no sirve, contesta un personaje.
- **En silencio:** tocar el suelo, caminar, cambiar de estancia y lo que ocurre solo, como la pausa al cambiar de app.

## Cuándo suena cada uno

| Sonido | Cuándo |
|---|---|
| `boton`, `principal`, `peligro` | Botón verde, rojo o de papel |
| `volver` | Volver, cancelar o salir |
| `elegir` | Protagonista y opciones de Ajustes |
| `pausa` | La bola del árbol |
| `campana` | Cambiar el volumen; suena ya con el nuevo |
| `sacar`, `guardar` | Elegir o soltar un objeto del inventario |
| `carta`, `pasar` | Empieza un diálogo; se completa o pasa una frase |
| `objeto`, `tesoro` | Se consigue un objeto o algo de una colección |
| `final` | Se termina la partida |

## Escribir un sonido

```yaml
principal:
  volumen: 0.4        # de 0 a 1: el punto más alto de la onda
  variacion: 1        # opcional: cambia un poco el tono cada vez, en %
  notas:
    - {con: campanilla, nota: do6}
    - {con: campanilla, nota: sol6, en: 80, fuerza: 0.8}   # 80 milésimas después
```

- Los instrumentos se definen arriba, en el mismo archivo: cambiar `campanilla` cambia todos los sonidos que la usan.
- `npm run datos` avisa de notas fuera de la escala, instrumentos que no existen, sonidos que faltan y los que duran demasiado.
- `npm run sonidos` los guarda en WAV en `test-results/sonidos/`, para oírlos sin abrir el juego.

## Ponerlo en un componente

- **Botón normal:** `button(texto, acción, clase)` ya suena según su clase. El cuarto parámetro lo cambia: `button(t('hero.back'), onBack, '', 'volver')`.
- **Cualquier otro elemento:** `el('button', { sound: 'elegir', onClick })`.
- **Algo que no es un toque:** `sounds.play('objeto')`.
- **Un momento nuevo:** se añade su nombre a `CUES`, en `src/logic/sound/types.ts`, y su receta a los datos. Si falta uno de los dos, no compila.

Las pruebas fallan si un botón de una pantalla no tiene sonido.

## Límites del móvil

- El navegador no deja sonar nada hasta el primer toque: el menú no puede recibir con música.
- Al cambiar de app, el audio se duerme. El siguiente toque lo despierta.
- En iPhone se pide el modo `ambient`: respeta el interruptor de silencio y no corta la música que ya suene. Las pruebas usan Chrome: en Safari hay que comprobarlo a mano.

## Después

1. **Mundo:** pasos según el suelo, puertas, perros, el tapón de la bañera. Harán falta sonidos en los muebles y un efecto `sonar` en el guion.
2. **Voces:** un ruidito por personaje mientras se escribe su frase.
3. **Música:** una pieza corta en bucle para el menú y otra para la casa, con las mismas notas e instrumentos, y su propio control junto a la campana.
