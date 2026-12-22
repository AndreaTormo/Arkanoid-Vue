import {
  BALL_RADIUS,
  BALL_INITIAL_SPEED,
  BALL_MAX_SPEED,
  BALL_SPEED_INCREMENT,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
} from '../constants/gameConstants.js';

export default class Ball {
  /**
   * @param {number} x - Posición X inicial (centro de la pelota)
   * @param {number} y - Posición Y inicial (centro de la pelota)
   */
  constructor(x, y) {
    /** @type {number} Centro X */
    this.x = x;
    /** @type {number} Centro Y */
    this.y = y;
    /** @type {number} Radio en píxeles */
    this.radius = BALL_RADIUS;
    /** @type {number} Rapidez actual (módulo del vector velocidad) */
    this.speed = BALL_INITIAL_SPEED;
    /** @type {number} Velocidad horizontal (positiva = derecha) */
    this.dx = 0;
    /** @type {number} Velocidad vertical (negativa = hacia arriba) */
    this.dy = 0;
    /** @type {'attached'|'moving'} Estado de la pelota */
    this.state = 'attached';
  }

  launch() {
    if (this.state !== 'attached') return;
    if (!Number.isFinite(this.speed) || this.speed <= 0) return;

    this.state = 'moving';
    const angle = (Math.random() - 0.5) * (Math.PI / 6);
    this.dx = this.speed * Math.sin(angle);
    this.dy = -this.speed * Math.cos(angle);
  }

  /**
   
   
   @param {import('./Paddle.js').default} paddle - La paleta del juego
   */
  update(paddle) {
    // Pegada a la paleta (hecho): se coloca centrada justo encima.
    if (this.state === 'attached') {
      this.x = paddle.x + paddle.width / 2;
      this.y = paddle.y - this.radius - 2;
      return;
    }

    this.x += this.dx;
    this.y += this.dy;
  }

  /**
   * @returns {boolean} true si la pelota ha caído por debajo del canvas
   */
  checkWallCollision() {
    // Pared izquierda (hecha como ejemplo): se recoloca y se fuerza dx positivo.
    if (this.x - this.radius <= 0) {
      this.x = this.radius;
      this.dx = Math.abs(this.dx);
    }

    // Pared derecha: se recoloca y se fuerza dx negativo.
    if (this.x + this.radius >= CANVAS_WIDTH) {
      this.x = CANVAS_WIDTH - this.radius;
      this.dx = -Math.abs(this.dx);
    }

    // Techo: se recoloca y se fuerza dy positivo (que baje).
    if (this.y - this.radius <= 0) {
      this.y = this.radius;
      this.dy = Math.abs(this.dy);
    }

    // Suelo: no rebota; ha caído si su parte de arriba ya está por debajo.
    if (this.y - this.radius > CANVAS_HEIGHT) {
      return true;
    }

    return false;
  }

  increaseSpeed() {
    if (this.speed >= BALL_MAX_SPEED) return;

    this.speed = Math.min(this.speed + BALL_SPEED_INCREMENT, BALL_MAX_SPEED);

    const module = Math.hypot(this.dx, this.dy);
    if (module > 0) {
      this.dx = (this.dx / module) * this.speed;
      this.dy = (this.dy / module) * this.speed;
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx - Contexto 2D del canvas
   */
  draw(ctx) {
    ctx.save();

    const gradient = ctx.createRadialGradient(
      this.x - 2, this.y - 2, 1,
      this.x, this.y, this.radius,
    );
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.5, '#ffff00');
    gradient.addColorStop(1, '#ff8800');

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 10;
    ctx.fill();

    ctx.restore();
  }

  /**
   * @param {number} x - Nueva posición X
   * @param {number} y - Nueva posición Y
   */
  reset(x, y) {
    this.x = x;
    this.y = y;
    this.speed = BALL_INITIAL_SPEED;
    this.dx = 0;
    this.dy = 0;
    this.state = 'attached';
  }
}
