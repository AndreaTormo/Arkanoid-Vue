# Respuestas

Nombre y apellidos:

Responde con tus palabras y cita fragmentos de tu propio código.

## 1. ¿Por qué el motor (carpeta game/) es JavaScript puro y no está hecho con componentes de Vue? ¿Cómo los conecta GameBoard.vue?

Porque el motor solo necesita el canvas y JavaScript: no pinta interfaz de Vue, sino que mueve objetos y dibuja en cada fotograma. Así queda desacoplado de la vista, se puede probar sin montar un componente y no paga el coste de la reactividad de Vue 60 veces por segundo. Vue solo se encarga de la interfaz (marcador, vidas, pantallas).

`GameBoard.vue` crea el motor en `onMounted`, le pasa el canvas y una serie de callbacks que traducen los avisos del juego a eventos de Vue:

```js
game = new Game(canvasRef.value, {
  onScoreUpdate: (score) => emit('score-update', score),
  onLivesUpdate: (lives) => emit('lives-update', lives),
  onLevelChange: (level) => emit('level-change', level),
  onGameOver: () => emit('game-over'),
  onVictory: () => emit('victory'),
});
game.start();
```

Y en el desmontaje llama a `game.destroy()`.

## 2. ¿Por qué `game` es en GameBoard una variable normal (`let`) y no un `ref()`?

Porque no se usa en la plantilla: solo es una referencia interna para poder arrancar y destruir el juego. No necesito que Vue observe sus cambios.

```js
let game = null;
```

Si fuera un `ref()`, Vue envolvería el objeto `Game` (y todo lo que cuelga de él) en un proxy reactivo. No aporta nada y añadiría trabajo en cada fotograma, cuando se modifican continuamente `x`, `y`, `dx`, `dy` de la pelota, etc.

## 3. Explica el bucle del juego: qué hace gameLoop, por qué se separan update() y draw() y por qué se pasa una función flecha a requestAnimationFrame

`gameLoop` ejecuta un fotograma: primero actualiza el estado y después dibuja. Si la partida no ha terminado, se vuelve a programar para el siguiente refresco de pantalla:

```js
gameLoop() {
  this.update();
  this.draw();

  if (this.state !== 'finished') {
    this.animationId = requestAnimationFrame(() => this.gameLoop());
  }
}
```

Se separan `update()` y `draw()` porque son responsabilidades distintas: `update()` calcula la nueva posición, colisiones, puntuación y partículas; `draw()` solo pinta el estado actual. Mezclarlos haría el código más difícil de leer y de probar.

Se usa una función flecha porque conserva el `this` léxico del método. Si se pasara directamente `this.gameLoop`, al invocarla `requestAnimationFrame` el `this` ya no sería la instancia de `Game` y fallarían las llamadas internas como `this.update()`. La flecha garantiza que dentro de `gameLoop` `this` siga siendo el juego.

## 4. ¿Por qué checkWallCollision usa Math.abs() en vez de cambiar el signo (dx = -dx)? Pruébalo y explica lo que ocurre

Porque `Math.abs()` no depende del sentido en el que llegue la pelota: siempre la empuja hacia dentro del campo.

```js
if (this.x - this.radius <= 0) {
  this.x = this.radius;
  this.dx = Math.abs(this.dx);
}
```

Con `dx = -dx` solo funciona si la pelota venía hacia esa pared. Pero puede ocurrir que ya esté solapada con la pared y su velocidad apunte hacia fuera (por un rebote de ladrillo, por el recolocado tras otra colisión o por un fotograma que se pasó de posición). En ese caso `-dx` la mandaría de nuevo contra la pared; al siguiente fotograma se volvería a invertir y la pelota quedaría vibrando o atascada en el borde. `Math.abs()` evita ese problema porque fuerza la dirección correcta (positiva en la pared izquierda y negativa en la derecha) sin importar el signo anterior.

## 5. ¿Cómo calcula checkPaddleCollision el ángulo de rebote? ¿Con qué ángulo sale la pelota si golpea justo en el centro? ¿Y en el borde derecho?

Calcula el punto de impacto relativo al centro de la paleta, lo normaliza entre −1 y 1 y lo multiplica por el ángulo máximo de 60° (`MAX_BOUNCE_ANGLE = Math.PI / 3`):

```js
const paddleCenter = paddle.x + paddle.width / 2;
const relativeImpact = (ball.x - paddleCenter) / (paddle.width / 2);
const clampedImpact = Math.max(-1, Math.min(1, relativeImpact));
const angle = clampedImpact * MAX_BOUNCE_ANGLE;

ball.dx = ball.speed * Math.sin(angle);
ball.dy = -ball.speed * Math.cos(angle);
```

- En el centro, `relativeImpact = 0`, así que el ángulo es 0°: la pelota sale vertical (`dx = 0`, `dy = -speed`).
- En el borde derecho, `relativeImpact = 1`, así que sale con 60° hacia la derecha: `dx = speed · sen(60°) ≈ 0,866 · speed` y `dy = −speed · cos(60°) = −0,5 · speed`.

Además, después del rebote se llama a `ball.increaseSpeed()`, con lo que la pelota acelera un poco en cada toque.

## 6. ¿Qué pasaría si GameBoard no llamara a game.destroy() al desmontarse? Pruébalo pulsando REINTENTAR varias veces y explica lo que ves

Que el juego anterior seguiría vivo: su `requestAnimationFrame` seguiría ejecutándose y sus listeners de teclado seguirían registrados en `document`. Al pulsar REINTENTAR se crearía otro `Game` encima, y cada reinicio acumularía otro bucle y otro conjunto de listeners.

El resultado visible es que, tras varios reintentos, hay varios juegos actualizándose a la vez y consumiendo CPU (aunque alguno dibuje sobre un canvas ya retirado). Además, los eventos de teclado se procesan varias veces y, en el caso de compartir instancia o canvas, la paleta avanzaría varias posiciones por fotograma: se movería el doble o el triple de rápido. También se acumularía memoria sin liberar.

Por eso `GameBoard.vue` destruye el juego al desmontarse:

```js
onBeforeUnmount(() => {
  if (game) {
    game.destroy();
    game = null;
  }
});
```

Y `destroy()` cancela la animación y elimina los listeners:

```js
destroy() {
  this.state = 'finished';
  if (this.animationId) cancelAnimationFrame(this.animationId);
  this.animationId = null;

  this.canvas.removeEventListener('mousemove', this.onMouseMove);
  this.canvas.removeEventListener('click', this.onClick);
  document.removeEventListener('keydown', this.onKeyDown);
  document.removeEventListener('keyup', this.onKeyUp);
}
```
