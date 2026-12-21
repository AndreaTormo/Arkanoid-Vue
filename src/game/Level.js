/**
 * Level.js
 * ========
 * Un nivel del juego: crea los ladrillos y sabe cuándo se ha superado.
 *
 * Responsabilidades:
 * - Colocar los ladrillos según el patrón del nivel
 * - Asignar a cada ladrillo el color y los puntos de su fila
 * - Contar los ladrillos destruidos y decir si el nivel está completo
 * - Dibujar todos sus ladrillos
 *
 * Patrones:
 * - Nivel 1: cuadrícula completa (5 × 10 = 50 ladrillos)
 * - Nivel 2: damero (solo donde fila + columna es par) → 25 ladrillos
 * - Nivel 3: pirámide invertida (cada fila tiene dos ladrillos menos) → 30 ladrillos
 *
 * 👉 PASO 4 de la tarea.
 */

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

  /**
   * Crea los ladrillos recorriendo filas y columnas.
   * La cuadrícula se centra en horizontal.
   */
  generateBricks() {
    this.bricks = [];

    // TODO (paso 4.1): calcula el ancho total de la cuadrícula:
    //   columnas · (ancho + separación) − separación     (la última no lleva hueco)
    // TODO (paso 4.2): calcula el margen izquierdo para centrarla:
    //   (CANVAS_WIDTH − ancho total) / 2
    // TODO (paso 4.3): recorre las filas (row) y, dentro, las columnas (col).
    //   - Si this.shouldPlaceBrick(row, col) es false, pasa a la siguiente (continue).
    //   - x = margen izquierdo + col · (BRICK_WIDTH + BRICK_PADDING)
    //   - y = BRICK_OFFSET_TOP + row · (BRICK_HEIGHT + BRICK_PADDING)
    //   - color y puntos salen de BRICK_COLORS[row] y BRICK_POINTS[row]
    //   - crea el ladrillo con new Brick(...) y añádelo a this.bricks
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
        // TODO (paso 4.4): damero. Hay ladrillo si (fila + columna) es par.
        return true; // ← cámbialo

      case 3: {
        // TODO (paso 4.5): pirámide invertida. Calcula el centro de las columnas,
        //   (BRICK_COLUMNS − 1) / 2, y la distancia de col a ese centro (Math.abs).
        //   Hay ladrillo si esa distancia es menor que BRICK_COLUMNS / 2 − row.
        //   Comprueba en papel que la fila 0 tiene 10 ladrillos y la fila 4 solo 2.
        return true; // ← cámbialo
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
    // TODO (paso 4.6): suma 1 a destroyedBricks y devuelve this.isComplete()
    return false; // ← bórralo
  }

  /** @returns {boolean} true si ya no quedan ladrillos */
  isComplete() {
    // TODO (paso 4.7): el nivel está completo cuando los destruidos
    //   llegan al total (this.totalBricks).
    return false; // ← bórralo
  }

  /** @returns {Brick[]} Solo los ladrillos que siguen en pie */
  getActiveBricks() {
    // TODO (paso 4.8): devuelve los ladrillos con active a true (usa filter).
    return []; // ← bórralo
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
