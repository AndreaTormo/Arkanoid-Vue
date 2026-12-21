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

// TODO (paso 1.3): declara las props con defineProps y guárdalas en `props`:
//   score (Number, por defecto 0), lives (Number, por defecto INITIAL_LIVES)
//   y level (Number, por defecto 1).
//   Recuerda: un hijo nunca modifica sus props, solo las lee.

// TODO (paso 1.4): crea el computed `formattedScore`: la puntuación como texto
//   con ceros a la izquierda hasta 5 cifras (120 → "00120").
//   Pista: String(...).padStart(5, '0')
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
