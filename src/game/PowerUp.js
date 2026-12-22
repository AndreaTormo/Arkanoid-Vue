import {
  CANVAS_HEIGHT,
  POWERUP_FALL_SPEED,
} from '../constants/gameConstants.js';

export default class PowerUp {
  /**
   * @param {number} x - Centro X de la cápsula
   * @param {number} y - Centro Y de la cápsula
   */
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 26;
    this.height = 14;
    this.speed = POWERUP_FALL_SPEED;
    this.active = true;
  }

  update() {
    this.y += this.speed;

    if (this.y - this.height / 2 > CANVAS_HEIGHT) {
      this.active = false;
    }
  }

  /**
   * @param {import('./Paddle.js').default} paddle
   * @returns {boolean} true si la cápsula toca la paleta
   */
  collidesWith(paddle) {
    return (
      this.x + this.width / 2 >= paddle.x &&
      this.x - this.width / 2 <= paddle.x + paddle.width &&
      this.y + this.height / 2 >= paddle.y &&
      this.y - this.height / 2 <= paddle.y + paddle.height
    );
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  draw(ctx) {
    ctx.save();

    const left = this.x - this.width / 2;
    const top = this.y - this.height / 2;
    const gradient = ctx.createLinearGradient(left, top, left, top + this.height);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.5, '#00ff88');
    gradient.addColorStop(1, '#008844');

    ctx.shadowColor = '#00ff88';
    ctx.shadowBlur = 10;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(left, top, this.width, this.height, 7);
    ctx.fill();

    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }
}
