<!--
  GameUI.vue
  ==========
  Marcador del juego: puntuación, nivel y vidas.

  Es un componente "presentacional": no tiene lógica de juego ni estado propio.
  Recibe todo por props desde App.vue y solo lo pinta.

  Props:
  - score: puntuación actual
  - lives: vidas que quedan
  - level: nivel actual

  👉 PASO 1 de la tarea.
-->
<template>
  <div class="game-ui">
    <div class="ui-item score">
      <span class="ui-label">SCORE</span>
      <span class="ui-value">{{ formattedScore }}</span>
    </div>

    <div class="ui-item level">
      <span class="ui-label">LEVEL</span>
      <span class="ui-value">{{ level }}</span>
    </div>

    <div class="ui-item lives">
      <span class="ui-label">LIVES</span>
      <div class="lives-display">
        <!-- Una bola por vida: encendida si queda, apagada si se ha perdido -->
        <span
          v-for="n in INITIAL_LIVES"
          :key="n"
          class="life-icon"
          :class="n <= lives ? 'active' : 'lost'"
        >●</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { INITIAL_LIVES } from '../constants/gameConstants.js';

const props = defineProps({
  score: { type: Number, default: 0 },
  lives: { type: Number, default: INITIAL_LIVES },
  level: { type: Number, default: 1 },
});

const formattedScore = computed(() => String(props.score).padStart(5, '0'));
</script>

<style scoped>
/**
 * Estilos del componente GameUI
 * 
 * Layout horizontal con tres secciones:
 * [SCORE] [LEVEL] [LIVES]
 * 
 * Usa la fuente retro 'Press Start 2P' y colores neón
 * para mantener la estética del juego.
 */
.game-ui {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 800px;
  max-width: 100%;
  padding: 10px 20px;
  background: rgba(0, 0, 0, 0.6);
  border: 2px solid #3333aa;
  border-radius: 5px;
  font-family: 'Press Start 2P', monospace;
}

.ui-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.ui-label {
  font-size: 0.5rem;
  color: #8888cc;
  letter-spacing: 2px;
}

.ui-value {
  font-size: 1rem;
  color: #00ffff;
  text-shadow: 0 0 5px #00ffff;
}

.score .ui-value {
  color: #ffdd00;
  text-shadow: 0 0 5px #ffdd00;
}

.level .ui-value {
  color: #00ff88;
  text-shadow: 0 0 5px #00ff88;
}

.lives-display {
  display: flex;
  gap: 8px;
}

.life-icon {
  font-size: 1rem;
  transition: all 0.3s ease;
}

.life-icon.active {
  color: #ff4444;
  text-shadow: 0 0 8px #ff4444;
}

.life-icon.lost {
  color: #333333;
  text-shadow: none;
}
</style>
