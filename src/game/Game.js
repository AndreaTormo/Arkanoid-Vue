/**
 * Game.js
 * =======
 * El motor del juego: une todas las piezas y ejecuta el bucle principal.
 *
 * Responsabilidades:
 * - Crear la paleta, la pelota y el nivel
 * - Escuchar el teclado y el ratón y pasárselos a la paleta
 * - Ejecutar el bucle del juego (game loop) con requestAnimationFrame
 * - En cada fotograma: actualizar (update) y después dibujar (draw)
 * - Llevar la puntuación, las vidas y el nivel
 * - Avisar a Vue de lo que pasa mediante callbacks
 *
 * Esta clase es JavaScript puro: no sabe nada de Vue. GameBoard.vue la crea
 * y le pasa un objeto `callbacks` con funciones que emiten eventos de Vue.
 *
 * 👉 Se completa poco a poco: pasos 1, 2, 3, 5 y 6 de la tarea.
 *
 * Estados de la partida:
 * - 'waiting':         pelota pegada a la paleta, esperando el lanzamiento
 * - 'playing':         pelota en movimiento
 * - 'levelTransition': mensaje «nivel completado» antes del siguiente nivel
 * - 'finished':        partida acabada (sin vidas o todos los niveles superados)
 */

import Ball from './Ball.js';
import Paddle from './Paddle.js';
import Level from './Level.js';
import PowerUp from './PowerUp.js';
import CollisionDetector from './CollisionDetector.js';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  BACKGROUND_COLOR,
  BORDER_COLOR,
  BORDER_WIDTH,
  INITIAL_LIVES,
  MAX_LEVELS,
  LEVEL_TRANSITION_FRAMES,
} from '../constants/gameConstants.js';

export default class Game {
  /**
   * @param {HTMLCanvasElement} canvas - Canvas donde se dibuja
   * @param {Object} callbacks - Funciones para avisar a Vue
   * @param {(score: number) => void} callbacks.onScoreUpdate
   * @param {(lives: number) => void} callbacks.onLivesUpdate
   * @param {(level: number) => void} callbacks.onLevelChange
   * @param {() => void} callbacks.onGameOver
   * @param {() => void} callbacks.onVictory
   */
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;

    this.score = 0;
    this.lives = INITIAL_LIVES;
    this.levelNumber = 1;
    this.state = 'waiting';
    this.paused = false;
    this.particles = [];
    this.powerUps = [];
    this.transitionTimer = 0;
    this.animationId = null;

    this.paddle = new Paddle();
    this.ball = new Ball(0, 0);
    this.loadLevel(1);

    // bind() fija `this`: sin él, dentro del manejador `this` sería el canvas
    // o el documento. Guardamos la referencia para poder quitarlo al final.
    this.onMouseMove = this.handleMouseMove.bind(this);
    this.onClick = this.handleClick.bind(this);
    this.onKeyDown = this.handleKeyDown.bind(this);
    this.onKeyUp = this.handleKeyUp.bind(this);

    this.canvas.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('click', this.onClick);
    document.addEventListener('keydown', this.onKeyDown);
    document.addEventListener('keyup', this.onKeyUp);
  }

  /* ------------------------------------------------------------------ */
  /*  Niveles                                                            */
  /* ------------------------------------------------------------------ */

  /**
   * Prepara un nivel: ladrillos nuevos, paleta centrada y pelota pegada.
   *
   * @param {number} levelNumber
   */
  loadLevel(levelNumber) {
    this.levelNumber = levelNumber;
    this.level = new Level(levelNumber);
    this.paddle.reset();
    this.resetBall();
    this.particles = [];
    this.powerUps = [];
    this.paused = false;
    this.state = 'waiting';
  }

  /** Pega la pelota encima de la paleta. */
  resetBall() {
    this.ball.reset(this.paddle.x + this.paddle.width / 2, this.paddle.y - this.ball.radius - 2);
  }

  /* ------------------------------------------------------------------ */
  /*  Entrada: ratón y teclado                                           */
  /* ------------------------------------------------------------------ */

  /**
   * El canvas puede verse más pequeño que su tamaño real (por CSS),
   * así que la X del ratón se convierte a coordenadas del canvas.
   *
   * @param {MouseEvent} event
   */
  handleMouseMove(event) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    this.paddle.handleMouseMove((event.clientX - rect.left) * scaleX);
  }

  /** Un clic en el canvas lanza la pelota. */
  handleClick() {
    this.launchBall();
  }

  /**
   * ← / A y → / D mueven la paleta; espacio lanza la pelota.
   *
   * @param {KeyboardEvent} event
   */
  handleKeyDown(event) {
    const key = event.key.toLowerCase();

    switch (key) {
      case 'arrowleft':
      case 'a':
        this.paddle.keys.left = true;
        this.paddle.useMouse = false;
        break;
      case 'arrowright':
      case 'd':
        this.paddle.keys.right = true;
        this.paddle.useMouse = false;
        break;
      case ' ':
        event.preventDefault();
        this.paddle.keys.space = true;
        if (!event.repeat) this.launchBall();
        break;
      case 'p':
        if (!event.repeat && this.state !== 'finished') {
          this.paused = !this.paused;
        }
        break;
    }
  }

  /**
   * Al soltar la tecla, la paleta deja de moverse hacia ese lado.
   *
   * @param {KeyboardEvent} event
   */
  handleKeyUp(event) {
    const key = event.key.toLowerCase();

    switch (key) {
      case 'arrowleft':
      case 'a':
        this.paddle.keys.left = false;
        break;
      case 'arrowright':
      case 'd':
        this.paddle.keys.right = false;
        break;
      case ' ':
        this.paddle.keys.space = false;
        break;
    }
  }

  /** Lanza la pelota si está esperando. */
  launchBall() {
    if (this.state !== 'waiting' || this.ball.state !== 'attached') return;
    this.ball.launch();
    this.state = 'playing';
  }

  /* ------------------------------------------------------------------ */
  /*  Bucle del juego                                                    */
  /* ------------------------------------------------------------------ */

  /** Arranca el bucle. */
  start() {
    this.gameLoop();
  }

  /**
   * Un fotograma: primero se actualiza el estado y después se dibuja.
   * requestAnimationFrame vuelve a llamar a gameLoop en el siguiente
   * refresco de pantalla (unas 60 veces por segundo).
   */
  gameLoop() {
    this.update();
    this.draw();

    if (this.state !== 'finished') {
      this.animationId = requestAnimationFrame(() => this.gameLoop());
    }
  }

  /**
   * Actualiza todo lo que se mueve. Aquí no se dibuja nada.
   */
  update() {
    if (this.paused) return;

    this.particles = CollisionDetector.updateParticles(this.particles);

    if (this.state === 'levelTransition') {
      this.transitionTimer--;
      if (this.transitionTimer <= 0) {
        this.loadLevel(this.levelNumber + 1);
        this.callbacks.onLevelChange(this.levelNumber);
      }
      return;
    }

    if (this.state === 'finished') return;

    this.paddle.update();
    this.updatePowerUps();
    this.ball.update(this.paddle);

    if (this.state === 'waiting') return;

    if (this.ball.checkWallCollision()) {
      this.handleBallLost();
      return;
    }

    CollisionDetector.checkPaddleCollision(this.ball, this.paddle);

    const hit = CollisionDetector.checkBrickCollisions(
      this.ball,
      this.level.getActiveBricks(),
    );
    if (hit) this.handleBrickHit(hit);
  }

  /**
   * Mueve las cápsulas y comprueba si la paleta recoge alguna.
   */
  updatePowerUps() {
    for (const powerUp of this.powerUps) {
      powerUp.update();

      if (powerUp.active && powerUp.collidesWith(this.paddle)) {
        powerUp.active = false;
        this.paddle.activatePowerUp();
      }
    }

    this.powerUps = this.powerUps.filter((powerUp) => powerUp.active);
  }

  /**
   * Suma los puntos, lanza las partículas y comprueba si el nivel ha acabado.
   *
   * @param {{brick: import('./Brick.js').default, points: number}} hit
   */
  handleBrickHit({ brick, points }) {
    const destroyed = !brick.active;

    if (points > 0) {
      this.score += points;
      this.callbacks.onScoreUpdate(this.score);
    }

    if (destroyed) {
      const centerX = brick.x + brick.width / 2;
      const centerY = brick.y + brick.height / 2;
      this.particles.push(
        ...CollisionDetector.createParticles(centerX, centerY, brick.color),
      );

      if (brick.hasPowerUp) {
        this.powerUps.push(new PowerUp(centerX, centerY));
      }
    }

    if (!destroyed) return;
    if (!this.level.registerDestruction()) return;

    if (this.levelNumber >= MAX_LEVELS) {
      this.state = 'finished';
      this.callbacks.onVictory();
    } else {
      this.state = 'levelTransition';
      this.transitionTimer = LEVEL_TRANSITION_FRAMES;
    }
  }

  /**
   * Resta una vida. Si no quedan, se acaba la partida; si quedan,
   * la pelota vuelve a la paleta.
   */
  handleBallLost() {
    if (this.state !== 'playing') return;

    this.lives--;
    this.callbacks.onLivesUpdate(this.lives);

    if (this.lives > 0) {
      this.resetBall();
      this.state = 'waiting';
    } else {
      this.state = 'finished';
      this.callbacks.onGameOver();
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Dibujo                                                             */
  /* ------------------------------------------------------------------ */

  /**
   * Dibuja un fotograma completo. El orden importa: lo último que se dibuja
   * queda por encima (fondo → ladrillos → partículas → paleta → pelota → textos).
   */
  draw() {
    const { ctx } = this;

    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.drawBorder();

    this.level.draw(ctx);
    CollisionDetector.drawParticles(this.particles, ctx);
    this.powerUps.forEach((powerUp) => powerUp.draw(ctx));
    this.paddle.draw(ctx);
    this.ball.draw(ctx);

    if (this.state === 'waiting') this.drawWaitingText();
    if (this.state === 'levelTransition') this.drawLevelTransitionText();
    if (this.paused) this.drawPauseText();
  }

  /** Marco del área de juego. */
  drawBorder() {
    this.ctx.strokeStyle = BORDER_COLOR;
    this.ctx.lineWidth = BORDER_WIDTH;
    this.ctx.strokeRect(
      BORDER_WIDTH / 2,
      BORDER_WIDTH / 2,
      CANVAS_WIDTH - BORDER_WIDTH,
      CANVAS_HEIGHT - BORDER_WIDTH,
    );
  }

  /** Texto parpadeante mientras la pelota espera. */
  drawWaitingText() {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(Date.now() / 300);
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PULSA ESPACIO O CLIC PARA LANZAR', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    ctx.restore();
  }

  /** Texto de pausa. */
  drawPauseText() {
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#ffffff';
    ctx.font = '30px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSA', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    ctx.restore();
  }

  /** Mensaje entre niveles. */
  drawLevelTransitionText() {
    const { ctx } = this;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00ff00';
    ctx.font = '20px "Press Start 2P", monospace';
    ctx.fillText(`¡NIVEL ${this.levelNumber} COMPLETADO!`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px "Press Start 2P", monospace';
    ctx.fillText(`Preparando nivel ${this.levelNumber + 1}...`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /*  Limpieza                                                           */
  /* ------------------------------------------------------------------ */

  /**
   * Para el bucle y quita los listeners. Si no se hiciera, al volver a
   * jugar habría dos bucles y cada tecla se procesaría dos veces.
   */
  destroy() {
    this.state = 'finished';
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.animationId = null;

    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('click', this.onClick);
    document.removeEventListener('keydown', this.onKeyDown);
    document.removeEventListener('keyup', this.onKeyUp);
  }
}
