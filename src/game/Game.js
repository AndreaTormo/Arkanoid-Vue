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
    this.particles = [];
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
        // TODO (paso 3): usar keys.space para lanzar la pelota con launchBall().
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
    if (this.state !== 'waiting') return;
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
    // TODO (paso 6.4): actualiza las partículas con CollisionDetector.updateParticles
    //   y guarda en this.particles lo que devuelve.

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
    this.ball.update(this.paddle);

    if (this.state === 'waiting') return;

    // TODO (paso 3.12): si this.ball.checkWallCollision() devuelve true,
    //   llama a this.handleBallLost() y sal de la función.

    // TODO (paso 5.10): comprueba el rebote con la paleta
    //   (CollisionDetector.checkPaddleCollision).
    // TODO (paso 5.11): comprueba el choque con los ladrillos activos
    //   (CollisionDetector.checkBrickCollisions con this.level.getActiveBricks()).
    //   Si devuelve algo, pásaselo a this.handleBrickHit().
  }

  /**
   * Suma los puntos, lanza las partículas y comprueba si el nivel ha acabado.
   *
   * @param {{brick: import('./Brick.js').default, points: number}} hit
   */
  handleBrickHit({ brick, points }) {
    // TODO (paso 5.12): suma los puntos a this.score y avisa a Vue con
    //   this.callbacks.onScoreUpdate(this.score).

    // TODO (paso 6.5): añade a this.particles las partículas que crea
    //   CollisionDetector.createParticles en el centro del ladrillo, con su color.
    //   Pista: push(...array) añade todos los elementos de un array.

    // TODO (paso 5.13): apunta la destrucción con this.level.registerDestruction().
    //   Si el nivel no se ha completado, sal.
    // TODO (paso 5.14): si era el último nivel (levelNumber >= MAX_LEVELS):
    //   estado 'finished' y this.callbacks.onVictory().
    //   Si no: estado 'levelTransition' y transitionTimer = LEVEL_TRANSITION_FRAMES.
  }

  /**
   * Resta una vida. Si no quedan, se acaba la partida; si quedan,
   * la pelota vuelve a la paleta.
   */
  handleBallLost() {
    // TODO (paso 3.13): resta una vida y avisa con this.callbacks.onLivesUpdate.
    // TODO (paso 3.14): si no quedan vidas: estado 'finished' y
    //   this.callbacks.onGameOver(). Si quedan: this.resetBall() y estado 'waiting'.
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
    // TODO (paso 6.6): dibuja las partículas con CollisionDetector.drawParticles
    //   (después de los ladrillos y antes de la paleta).
    this.paddle.draw(ctx);
    this.ball.draw(ctx);

    if (this.state === 'waiting') this.drawWaitingText();
    if (this.state === 'levelTransition') this.drawLevelTransitionText();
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
