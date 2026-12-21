<!--
  GameBoard.vue
  =============
  Puente entre Vue y el motor del juego (Game.js).

  Responsabilidades:
  - Pintar el <canvas>
  - Al montarse, crear el Game y arrancar el bucle
  - Traducir los avisos del motor (callbacks) a eventos de Vue (emits)
  - Al desmontarse, destruir el Game para que no queden bucles ni listeners

  Eventos que emite:
  - score-update (score)   cambia la puntuación
  - lives-update (lives)   cambian las vidas
  - level-change (level)   empieza un nivel nuevo
  - game-over              se han acabado las vidas
  - victory                se han superado todos los niveles

  👉 PASO 1 de la tarea.
-->
<template>
  <div class="game-board-container">
    <canvas
      ref="canvasRef"
      :width="CANVAS_WIDTH"
      :height="CANVAS_HEIGHT"
      class="game-canvas"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import Game from '../game/Game.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants/gameConstants.js';

// TODO (paso 1.5): declara con defineEmits los cinco eventos de la cabecera
//   y guarda la función que devuelve en `emit`.

/** Referencia al elemento <canvas> real (vale null hasta que se monta) */
const canvasRef = ref(null);

/**
 * El motor del juego. No es reactivo a propósito: Vue no necesita
 * vigilar sus cambios (cambian 60 veces por segundo) y sería muy lento.
 */
let game = null;

// TODO (paso 1.6): en onMounted (el canvas ya existe en el DOM), crea el juego:
//   game = new Game(canvasRef.value, { ...callbacks... })
//   Cada callback emite el evento de Vue correspondiente, por ejemplo:
//   onScoreUpdate: (score) => emit('score-update', score)
//   Haz lo mismo con onLivesUpdate, onLevelChange, onGameOver y onVictory.
//   Después arranca el bucle con game.start().

// TODO (paso 1.7): en onBeforeUnmount, si hay juego, llama a game.destroy()
//   y deja game a null. ¿Qué pasaría al pulsar REINTENTAR si no lo hicieras?
</script>

<style scoped>
/**
 * Estilos del componente GameBoard
 * 
 * El canvas se centra y se le da un aspecto de "pantalla de arcade"
 * con un borde brillante y sombra.
 */
.game-board-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px;
}

.game-canvas {
  border: 3px solid #3333aa;
  border-radius: 5px;
  box-shadow: 
    0 0 20px rgba(51, 51, 170, 0.5),
    0 0 40px rgba(51, 51, 170, 0.3),
    inset 0 0 20px rgba(0, 0, 0, 0.5);
  cursor: none;
  max-width: 100%;
  height: auto;
}
</style>
