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
