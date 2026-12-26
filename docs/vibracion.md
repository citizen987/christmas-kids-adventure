# Vibración

Guía de estilo y manual para añadir vibraciones. Los patrones y los momentos están en `data/vibraciones.yaml`.

## Qué hacen otros

Consultado por resúmenes de buscador, no página a página.

| Referencia | Qué dice | Qué se hace aquí |
|---|---|---|
| [Android, principios](https://developer.android.com/develop/ui/views/haptics/haptics-principles) | Menos es más. Toques secos, no zumbidos. Según lo frecuente y lo importante que sea | Pulsos de 25 a 90 milésimas. Lo que se repite no vibra |
| [Android, base de diseño](https://source.android.com/docs/core/interaction/haptics/haptics-ux-foundation) | Una vibración larga y de golpe sobresalta | Ninguna pasa de 500 milésimas, silencios incluidos |
| [Apple](https://developer.apple.com/design/human-interface-guidelines/playing-haptics) | La mejor es la que no se nota y se echa de menos al quitarla. Que se pueda apagar | Roces en los botones y un ajuste con tres niveles |
| [Meta](https://developers.meta.com/horizon/design/haptics-best-practices/) | Dar prioridad a unas sobre otras y evitar que se pisen | Tres importancias: un toque nunca corta un premio |
| [Instant Games](https://developers.facebook.com/documentation/games/build/haptic-feedback) | Pulso corto en los botones; varios pulsos al completar un nivel | Igual: uno en los toques, varios en los premios |
| [Xbox 110](https://devdocs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-110-haptic-feedback) y [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/include-toggle-slider-for-any-haptics/) | Poder quitarla y elegir la intensidad: a algunas personas les molesta o les duele. Nunca como único aviso | Normal, suave o nada. Todo lo que vibra también se ve |

## Estilo

**Como tocar un juguete de madera:** un golpecito seco, y a otra cosa.

- **Se nota lo que contesta.** Tocar a alguien, un objeto o un mueble con algo que decir vibra; el suelo y el decorado, no. Así el dedo aprende con qué se puede jugar.
- **Acertar se nota.** Si el objeto usado era el bueno, dos pulsos. Si no, nada: no hay vibraciones que riñan.
- **Lo que se repite, callado:** pasos, patinar, frases, puertas, ambientes, perros y lo que hace el mundo solo. La única que llega sin tocar nada es la llamada del walkie-talkie.
- **Tres importancias:**

| Importancia | Patrones | Cuándo |
|---|---|---|
| 1, un roce | `roce`, `toque` | Botones e inventario; algo contesta o salen las estrellas |
| 2, ha pasado algo | `encaje`, `llamada`, `prueba` | El objeto encaja; avisa el walkie-talkie; se cambia el ajuste |
| 3, un premio | `premio`, `tesoro`, `fiesta` | Un objeto, un regalo o una pelusa, el final |

- **Va aparte del sonido:** con el juego en silencio ayuda aún más.

## Escribir una

```yaml
patrones:
  premio: {importancia: 3, pulsos: [40, 60, 80]}   # vibra 40 milésimas, calla 60, vibra 80
momentos:
  objeto: premio
```

- Un pulso, de 20 a 100. Un silencio, de 40 a 200: con menos, dos pulsos se notan como uno.
- `npm run datos` avisa de patrones largos, cojos o sin usar y de momentos que no existen. `npm test`, si algo de poca importancia se nota más que un premio.
- Un momento que ya suena solo necesita su línea en `momentos`. Quitarla lo deja sonando sin vibrar.
- Uno que solo vibra: su nombre en `TOUCHES`, en `src/logic/haptics/types.ts`, y `haptics.play('nombre')` donde ocurra.

## Ponerla en un componente

- **Botones y todo lo que lleve `sound`:** ya vibra, si su momento está en los datos.
- **Un momento que suena y vibra:** `feedback('objeto')`.
- **Solo vibra:** `haptics.play('contesta')`.

## Límites del móvil

- **iPhone:** ningún navegador deja vibrar. El ajuste no aparece y se juega igual. En Android, Firefox tampoco vibra desde 2024.
- El navegador no deja elegir la fuerza, solo la duración. «Suave» acorta los pulsos al 60 %, sin bajar de 15.
- No vibra hasta el primer toque ni con el juego en segundo plano.
- Cada motor es distinto: lo que en un móvil es un roce, en otro casi no se nota. Hay que probarlo en la mano; las pruebas solo comprueban qué se pide.
- **El móvil manda, y no avisa.** En «No molestar» no vibra nada: comprobado en un S23, con Chrome y con el navegador de Samsung. También puede callar con la vibración táctil apagada o ahorrando batería, pero eso no se ha probado.
- El juego no puede saberlo ni saltárselo: ninguna web puede preguntar por ese modo, y el navegador contesta que ha vibrado aunque no sea verdad. Por eso el consejo sale siempre al cambiar el ajuste, y nunca en plena partida.

## Si no se nota nada

1. Quitar «No molestar» y tocar el móvil dorado de Ajustes hasta que tenga dos ondas. Su muestra es de las más claras.
2. Mirar en los ajustes del móvil, en Sonidos y vibración, que la vibración del sistema o táctil esté encendida y con intensidad.
3. Si el móvil dorado no sale, ese navegador no sabe vibrar.
