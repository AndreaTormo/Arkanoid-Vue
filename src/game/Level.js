import Brick from './Brick.js';
import {
  BRICK_ROWS,
  BRICK_COLUMNS,
  BRICK_WIDTH,
  BRICK_HEIGHT,
  BRICK_PADDING,
  BRICK_OFFSET_TOP,
  BRICK_POINTS,
  BRICK_COLORS,
  CANVAS_WIDTH,
  POWERUP_CHANCE,
} from '../constants/gameConstants.js';

export default class Level {
  /**
   * @param {number} levelNumber - Número del nivel (1, 2, 3…)
   */
  constructor(levelNumber) {
    /** @type {number} Número del nivel */
    this.levelNumber = levelNumber;
    /** @type {Brick[]} Todos los ladrillos del nivel */
    this.bricks = [];
    /** @type {number} Ladrillos destruidos hasta ahora */
    this.destroyedBricks = 0;

    this.generateBricks();
  }

  generateBricks() {
    this.bricks = [];

    const totalWidth = BRICK_COLUMNS * (BRICK_WIDTH + BRICK_PADDING) - BRICK_PADDING;
    const marginLeft = (CANVAS_WIDTH - totalWidth) / 2;

    for (let row = 0; row < BRICK_ROWS; row++) {
      for (let col = 0; col < BRICK_COLUMNS; col++) {
        if (!this.shouldPlaceBrick(row, col)) continue;

        const x = marginLeft + col * (BRICK_WIDTH + BRICK_PADDING);
        const y = BRICK_OFFSET_TOP + row * (BRICK_HEIGHT + BRICK_PADDING);
        const color = BRICK_COLORS[row];
        const points = BRICK_POINTS[row];
        const hits = this.levelNumber === 3 && row === 0 ? 2 : 1;

        const brick = new Brick(x, y, BRICK_WIDTH, BRICK_HEIGHT, color, points, hits);
        brick.hasPowerUp = Math.random() < POWERUP_CHANCE;
        this.bricks.push(brick);
      }
    }
  }

  /**
   * Decide si en la posición (fila, columna) hay ladrillo según el nivel.
   *
   * @param {number} row - Fila (0 = arriba)
   * @param {number} col - Columna (0 = izquierda)
   * @returns {boolean} true si hay que poner un ladrillo
   */
  shouldPlaceBrick(row, col) {
    switch (this.levelNumber) {
      case 1:
        return true;

      case 2:
        return (row + col) % 2 === 0;

      case 3: {
        const center = (BRICK_COLUMNS - 1) / 2;
        const distance = Math.abs(col - center);
        return distance < BRICK_COLUMNS / 2 - row;
      }

      default:
        return true;
    }
  }

  /** @returns {number} Número total de ladrillos del nivel */
  get totalBricks() {
    return this.bricks.length;
  }

  /**
   * Apunta que se ha destruido un ladrillo.
   *
   * @returns {boolean} true si con este ladrillo se completa el nivel
   */
  registerDestruction() {
    this.destroyedBricks++;
    return this.isComplete();
  }

  /** @returns {boolean} true si ya no quedan ladrillos */
  isComplete() {
    return this.bricks.every((brick) => !brick.active);
  }

  /** @returns {Brick[]} Solo los ladrillos que siguen en pie */
  getActiveBricks() {
    return this.bricks.filter((brick) => brick.active);
  }

  /**
   * Dibuja todos los ladrillos (cada uno decide si está activo).
   *
   * @param {CanvasRenderingContext2D} ctx - Contexto 2D del canvas
   */
  draw(ctx) {
    this.bricks.forEach((brick) => brick.draw(ctx));
  }
}
