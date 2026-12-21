<!--
  App.vue
  =======
  Componente raíz: decide qué pantalla se ve y guarda el marcador.

  Pantallas (gameState):
  - 'menu':     portada con el botón JUGAR
  - 'playing':  marcador (GameUI) + tablero (GameBoard)
  - 'gameover': sin vidas
  - 'victory':  todos los niveles superados

  Flujo de datos de una sola dirección:
  - App pasa score, lives y level a GameUI por props.
  - GameBoard avisa a App con eventos y App actualiza su estado.

  👉 PASOS 1 y 6 de la tarea.
-->
<template>
  <div class="app-container">
    <h1 class="game-title">ARKANOID</h1>

    <div v-if="gameState === 'menu'" class="menu-screen">
      <p class="menu-text">Juego clásico tipo Arkanoid</p>
      <p class="menu-instructions">
        Mueve la paleta con el ratón o las teclas ← →<br />
        Pulsa ESPACIO o haz clic para lanzar la bola
      </p>
      <button class="start-button" @click="startGame">JUGAR</button>
    </div>

    <div v-else-if="gameState === 'playing'" class="game-screen">
      <!-- TODO (paso 1.8): <GameUI> con las props score, lives y level. -->
      <!-- TODO (paso 1.9): <GameBoard> escuchando sus eventos:
           score-update, lives-update y level-change guardan el valor recibido
           ($event) en score, lives y level. -->
      <!-- TODO (paso 6.7): game-over cambia gameState a 'gameover'
           y victory lo cambia a 'victory'. -->
    </div>

    <!-- TODO (paso 6.8): pantalla 'gameover' (div con la clase gameover-screen):
         título GAME OVER (gameover-title), puntuación final (gameover-score),
         nivel alcanzado (gameover-level) y botón REINTENTAR (start-button)
         que llama a startGame. -->

    <!-- TODO (paso 6.9): pantalla 'victory' (victory-screen): título ¡VICTORIA!,
         puntuación final, texto «¡Has completado los N niveles!» con MAX_LEVELS
         y botón JUGAR DE NUEVO. -->
  </div>
</template>

<script setup>
import { ref } from 'vue';
import GameBoard from './components/GameBoard.vue';
import GameUI from './components/GameUI.vue';
import { INITIAL_LIVES, MAX_LEVELS } from './constants/gameConstants.js';

/** @type {import('vue').Ref<'menu'|'playing'|'gameover'|'victory'>} Pantalla visible */
const gameState = ref('menu');

// TODO (paso 1.10): crea con ref() el marcador: score (0), lives (INITIAL_LIVES)
//   y level (1).

/**
 * Reinicia el marcador y muestra el tablero.
 * Al pasar a 'playing', v-if monta un GameBoard nuevo, que crea un Game nuevo.
 */
function startGame() {
  // TODO (paso 1.11): pon score, lives y level a sus valores iniciales
  //   (recuerda .value) y cambia gameState a 'playing'.
}
</script>

<style scoped>
/**
 * Estilos del componente App
 * 
 * Se utiliza 'scoped' para que los estilos solo afecten a este componente.
 * La fuente 'Press Start 2P' da un estilo retro al juego.
 */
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
