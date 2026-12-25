# Decisiones

Se añaden al final; si una cambia, se anota cuál la sustituye.

## 1. Phaser 4 + TypeScript + Vite

**Por qué:** Phaser resuelve cámara, táctil, animación y, más adelante, sonido y partículas en móviles. TypeScript detecta errores antes de probar. Vite compila todo en archivos propios, sin CDN.
**Alternativas:** lienzo propio (más ligero, pero habría que rehacer lo que Phaser ya da); Godot (descarga mayor y peor de revisar desde el móvil).
**Coste:** unos 415 kB comprimidos, que se descargan al empezar a jugar.

## 2. Las dos plantas en un solo mapa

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
