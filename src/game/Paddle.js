import {
  PADDLE_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_Y,
  PADDLE_SPEED,
  PADDLE_COLOR,
  PADDLE_WIDE_WIDTH,
  POWERUP_DURATION_FRAMES,
  CANVAS_WIDTH,
} from '../constants/gameConstants.js';

export default class Paddle {
  constructor() {
    /** @type {number} Ancho en píxeles */
    this.width = PADDLE_WIDTH;
    /** @type {number} Alto en píxeles */
    this.height = PADDLE_HEIGHT;
    /** @type {number} Esquina superior izquierda X (empieza centrada) */
    this.x = (CANVAS_WIDTH - PADDLE_WIDTH) / 2;
    /** @type {number} Esquina superior izquierda Y (fija) */
    this.y = PADDLE_Y;
    /** @type {number} Píxeles por fotograma con el teclado */
    this.speed = PADDLE_SPEED;
    /** @type {string} Color del brillo */
    this.color = PADDLE_COLOR;

    /** Teclas pulsadas en este momento (las actualiza Game) */
    this.keys = { left: false, right: false, space: false };

    /** @type {boolean} true si el último control usado ha sido el ratón */
    this.useMouse = false;
    /** @type {number} Posición X a la que quiere llegar siguiendo al ratón */
    this.targetX = this.x;
    /** @type {number} Fotogramas que le quedan al potenciador */
    this.wideTimer = 0;
  }

  /**
   * Mueve la paleta en cada fotograma.
   */
  update() {
    if (this.useMouse) {
      this.x += (this.targetX - this.x) * 0.2;
    } else {
      if (this.keys.left) this.x -= this.speed;
      if (this.keys.right) this.x += this.speed;
    }

    if (this.wideTimer > 0) {
      this.wideTimer--;
      if (this.wideTimer === 0) this.setWidth(PADDLE_WIDTH);
    }

    this.clampPosition();
  }

  /**
   * Ensancha la paleta durante unos segundos manteniéndola centrada.
   */
  activatePowerUp() {
    this.setWidth(PADDLE_WIDE_WIDTH);
    this.wideTimer = POWERUP_DURATION_FRAMES;
  }

  /**
   * @param {number} width - Nuevo ancho de la paleta
   */
  setWidth(width) {
    const center = this.x + this.width / 2;
    this.width = width;
    this.x = center - this.width / 2;
    this.targetX = this.x;
    this.clampPosition();
  }

  /**
   * Impide que la paleta se salga por la izquierda o por la derecha.
   */
  clampPosition() {
    this.x = Math.max(0, Math.min(this.x, CANVAS_WIDTH - this.width));
  }

  /**
   * @param {number} mouseX - Posición X del ratón dentro del canvas
   */
  handleMouseMove(mouseX) {
    this.useMouse = true;
    this.targetX = mouseX - this.width / 2;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx - Contexto 2D del canvas
   */
  draw(ctx) {
    ctx.save();

    const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
    gradient.addColorStop(0, '#00ffff');
    gradient.addColorStop(0.5, '#0088ff');
    gradient.addColorStop(1, '#0044aa');

    ctx.shadowColor = this.color;
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, 5);
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Vuelve a centrar la paleta y olvida las teclas pulsadas.
   * Se usa al empezar un nivel nuevo.
   */
  reset() {
    this.width = PADDLE_WIDTH;
    this.wideTimer = 0;
    this.x = (CANVAS_WIDTH - this.width) / 2;
    this.targetX = this.x;
    this.keys = { left: false, right: false, space: false };
    this.useMouse = false;
  }
}
