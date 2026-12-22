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

const emit = defineEmits([
  'score-update',
  'lives-update',
  'level-change',
  'game-over',
  'victory',
]);


const canvasRef = ref(null);

let game = null;

onMounted(() => {
  game = new Game(canvasRef.value, {
    onScoreUpdate: (score) => emit('score-update', score),
    onLivesUpdate: (lives) => emit('lives-update', lives),
    onLevelChange: (level) => emit('level-change', level),
    onGameOver: () => emit('game-over'),
    onVictory: () => emit('victory'),
  });
  game.start();
});

onBeforeUnmount(() => {
  if (game) {
    game.destroy();
    game = null;
  }
});
</script>

<style scoped>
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
