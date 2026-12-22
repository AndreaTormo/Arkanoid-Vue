/**
 * Paddle.js
 * =========
 * La paleta que controla el jugador.
 *
 * Responsabilidades:
 * - Guardar su posición y tamaño
 * - Moverse con el teclado (← → o A D) o siguiendo al ratón
 * - No salirse nunca del canvas
 * - Dibujarse en el canvas
 *
 * La paleta no lee el teclado ni el ratón directamente: es Game quien
 * escucha los eventos y le dice qué teclas están pulsadas (this.keys)
 * o dónde está el ratón (handleMouseMove). Así esta clase no depende del DOM.
 *
 * 👉 PASO 2 de la tarea.
 */

import {
  PADDLE_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_Y,
  PADDLE_SPEED,
  PADDLE_COLOR,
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
  }

  /**
   * Mueve la paleta en cada fotograma.
   */
  update() {
    // El último dispositivo usado manda: handleMouseMove activa useMouse y
    // handleKeyDown lo desactiva al pulsar una tecla de dirección, así que
    // un targetX antiguo nunca bloquea el teclado.
    if (this.useMouse) {
      this.x += (this.targetX - this.x) * 0.2;
    } else {
      if (this.keys.left) this.x -= this.speed;
      if (this.keys.right) this.x += this.speed;
    }

    this.clampPosition();
  }

  /**
   * Impide que la paleta se salga por la izquierda o por la derecha.
   */
  clampPosition() {
    this.x = Math.max(0, Math.min(this.x, CANVAS_WIDTH - this.width));
  }

  /**
   * Recibe la X del ratón (ya en coordenadas del canvas) y fija el objetivo
   * para que el centro de la paleta quede bajo el cursor.
   *
   * @param {number} mouseX - Posición X del ratón dentro del canvas
   */
  handleMouseMove(mouseX) {
    this.useMouse = true;
    this.targetX = mouseX - this.width / 2;
  }

  /**
   * Dibuja la paleta: rectángulo redondeado con degradado y brillo neón.
   * (Ya está hecho: fíjate en save/restore y en cómo se crea el degradado.)
   *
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
    this.x = (CANVAS_WIDTH - this.width) / 2;
    this.targetX = this.x;
    this.keys = { left: false, right: false, space: false };
    this.useMouse = false;
  }
}
