<template>
  <div class="app-container">
    <h1 class="game-title">ARKANOID</h1>

    <div v-if="gameState === 'menu'" class="menu-screen">
      <p class="menu-text">Juego clásico tipo Arkanoid</p>
      <p class="menu-record">RÉCORD: {{ bestScore }}</p>
      <p class="menu-instructions">
        Mueve la paleta con el ratón o las teclas ← →<br />
        Pulsa ESPACIO o haz clic para lanzar la bola
      </p>
      <button class="start-button" @click="startGame">JUGAR</button>
    </div>

    <div v-else-if="gameState === 'playing'" class="game-screen">
      <GameUI :score="score" :lives="lives" :level="level" />
      <GameBoard
        @score-update="score = $event"
        @lives-update="lives = $event"
        @level-change="level = $event"
        @game-over="gameState = 'gameover'"
        @victory="gameState = 'victory'"
      />
    </div>

    <div v-else-if="gameState === 'gameover'" class="gameover-screen">
      <h2 class="gameover-title">GAME OVER</h2>
      <p class="gameover-score">Puntuación: {{ score }}</p>
      <p class="gameover-level">Nivel: {{ level }}</p>
      <p class="gameover-score">Récord: {{ bestScore }}</p>
      <button class="start-button" @click="startGame">REINTENTAR</button>
    </div>

    <div v-else-if="gameState === 'victory'" class="victory-screen">
      <h2 class="victory-title">¡VICTORIA!</h2>
      <p class="victory-score">Puntuación: {{ score }}</p>
      <p class="victory-score">Récord: {{ bestScore }}</p>
      <p class="victory-text">Has superado todos los niveles</p>
      <button class="start-button" @click="startGame">REINTENTAR</button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import GameBoard from './components/GameBoard.vue';
import GameUI from './components/GameUI.vue';
import { INITIAL_LIVES, MAX_LEVELS } from './constants/gameConstants.js';

const RECORD_KEY = 'arkanoid-best-score';

/** @type {import('vue').Ref<'menu'|'playing'|'gameover'|'victory'>} Pantalla visible */
const gameState = ref('menu');

const score = ref(0);
const lives = ref(INITIAL_LIVES);
const level = ref(1);
const bestScore = ref(0);

function loadBestScore() {
  try {
    const saved = Number(localStorage.getItem(RECORD_KEY));
    if (Number.isFinite(saved) && saved > 0) bestScore.value = saved;
  } catch {
    bestScore.value = 0;
  }
}

function saveBestScore() {
  try {
    localStorage.setItem(RECORD_KEY, String(bestScore.value));
  } catch {
    // Si el almacenamiento no está disponible, se mantiene solo en memoria.
  }
}

onMounted(loadBestScore);

watch(score, (value) => {
  if (value > bestScore.value) {
    bestScore.value = value;
    saveBestScore();
  }
});

function startGame() {
  score.value = 0;
  lives.value = INITIAL_LIVES;
  level.value = 1;
  gameState.value = 'playing';
}
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a2e 0%, #1a1a4e 50%, #0a0a2e 100%);
  font-family: 'Press Start 2P', monospace;
  color: #ffffff;
  padding: 20px;
}

.game-title {
  font-size: 2.5rem;
  margin-bottom: 20px;
  text-shadow: 0 0 10px #00ffff, 0 0 20px #00ffff;
  color: #00ffff;
  letter-spacing: 8px;
}

.menu-screen,
.gameover-screen,
.victory-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 40px;
  background: rgba(0, 0, 0, 0.5);
  border: 2px solid #00ffff;
  border-radius: 10px;
}

.menu-text {
  font-size: 0.8rem;
  color: #aaaaff;
}

.menu-record {
  font-size: 0.7rem;
  color: #ffdd00;
  text-shadow: 0 0 6px #ffdd00;
}

.menu-instructions {
  font-size: 0.6rem;
  color: #8888cc;
  text-align: center;
  line-height: 2;
}

.start-button {
  font-family: 'Press Start 2P', monospace;
  font-size: 1rem;
  padding: 15px 40px;
  background: transparent;
  border: 2px solid #00ff00;
  color: #00ff00;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 20px;
}

.start-button:hover {
  background: #00ff00;
  color: #000000;
  box-shadow: 0 0 20px #00ff00;
}

.gameover-title,
.victory-title {
  font-size: 2rem;
  color: #ff4444;
  text-shadow: 0 0 10px #ff4444;
}

.victory-title {
  color: #ffdd00;
  text-shadow: 0 0 10px #ffdd00;
}

.gameover-score,
.gameover-level,
.victory-score,
.victory-text {
  font-size: 0.7rem;
  color: #cccccc;
}

.game-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
</style>
