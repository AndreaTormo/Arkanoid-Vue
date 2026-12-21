/**
 * CollisionDetector.js
 * ====================
 * Funciones de física del juego, agrupadas como métodos estáticos.
 *
 * Responsabilidades:
 * - Rebote de la pelota en la paleta (con ángulo según el punto de impacto)
 * - Rebote de la pelota en los ladrillos (círculo contra rectángulo)
 * - Partículas que saltan al romper un ladrillo
 *
 * Los métodos son estáticos porque no guardan estado: reciben los objetos,
 * los modifican o calculan algo y devuelven el resultado.
 * Se usan así: CollisionDetector.checkPaddleCollision(ball, paddle)
 *
 * 👉 PASO 5 (colisiones) y PASO 6 (partículas) de la tarea.
 */

import {
  PARTICLE_COUNT,
  PARTICLE_LIFETIME,
  PARTICLE_SPEED,
} from '../constants/gameConstants.js';

/** Ángulo máximo de rebote respecto a la vertical: 60° */
const MAX_BOUNCE_ANGLE = Math.PI / 3;

export default class CollisionDetector {
  /**
   * Comprueba si la pelota toca la paleta y, si es así, la hace rebotar.
   *
   * El ángulo de salida depende de dónde golpea: en el centro sale vertical
   * y, cuanto más cerca del borde, más inclinada (hasta 60°).
   * Así el jugador puede apuntar.
   *
   * @param {import('./Ball.js').default} ball
   * @param {import('./Paddle.js').default} paddle
   * @returns {boolean} true si ha habido rebote
   */
  static checkPaddleCollision(ball, paddle) {
    // TODO (paso 5.1): si la pelota no está bajando (dy <= 0), devuelve false.
    // TODO (paso 5.2): comprueba si la toca:
    //   - en vertical: la parte de abajo de la pelota (y + radio) ha llegado a
    //     paddle.y y el centro (y) aún no ha pasado de paddle.y + paddle.height
    //   - en horizontal: el centro x está entre paddle.x y paddle.x + paddle.width
    //   Si no se cumplen las dos, devuelve false.
    // TODO (paso 5.3): calcula el punto de impacto relativo, de -1 (borde
    //   izquierdo) a 1 (borde derecho), y multiplícalo por MAX_BOUNCE_ANGLE.
    // TODO (paso 5.4): nueva velocidad con ese ángulo (igual que en Ball.launch):
    //   dx = speed · sen(ángulo)     dy = −speed · cos(ángulo)
    // TODO (paso 5.5): saca la pelota de la paleta (y = paddle.y − radio),
    //   acelérala con ball.increaseSpeed() y devuelve true.
    return false; // ← bórralo
  }

  /**
   * Busca el primer ladrillo activo que toca la pelota, lo destruye
   * y hace rebotar la pelota.
   *
   * Círculo contra rectángulo: se busca el punto del rectángulo más cercano
   * al centro de la pelota. Si está a menos de un radio, hay choque.
   *
   * @param {import('./Ball.js').default} ball
   * @param {import('./Brick.js').default[]} bricks - Ladrillos activos
   * @returns {{brick: import('./Brick.js').default, points: number} | null}
   */
  static checkBrickCollisions(ball, bricks) {
    for (const brick of bricks) {
      if (!brick.active) continue;

      // Punto del ladrillo más cercano al centro de la pelota (hecho):
      // se "recorta" la posición de la pelota a los límites del rectángulo.
      const closestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width));
      const closestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height));
      const distanceX = ball.x - closestX;
      const distanceY = ball.y - closestY;

      // TODO (paso 5.6): si distanceX² + distanceY² es mayor o igual que el
      //   radio², no hay choque con este ladrillo: continue.
      //   (Se compara al cuadrado para no tener que hacer raíces cuadradas.)

      // TODO (paso 5.7): calcula cuánto se ha metido la pelota por cada eje:
      //   overlapX = radio − |distanceX|      overlapY = radio − |distanceY|
      // TODO (paso 5.8): si overlapX < overlapY el choque es lateral:
      //   invierte dx y empuja x hacia fuera (+overlapX si distanceX > 0, si no −overlapX).
      //   Si no, el choque es por arriba o por abajo: haz lo mismo con dy e y.
      // TODO (paso 5.9): devuelve { brick, points: brick.destroy() }
    }

    return null;
  }

  /**
   * Crea las partículas de una explosión en el punto (x, y). (Ya está hecho.)
   *
   * @param {number} x
   * @param {number} y
   * @param {string} color - Color del ladrillo roto
   * @returns {Array<Object>} Partículas nuevas
   */
  static createParticles(x, y, color) {
    return Array.from({ length: PARTICLE_COUNT }, () => ({
      x,
      y,
      dx: (Math.random() - 0.5) * 2 * PARTICLE_SPEED,
      dy: (Math.random() - 0.5) * 2 * PARTICLE_SPEED,
      radius: Math.random() * 3 + 1,
      color,
      life: PARTICLE_LIFETIME,
    }));
  }

  /**
   * Mueve las partículas un fotograma (con un poco de gravedad)
   * y devuelve solo las que siguen vivas.
   *
   * @param {Array<Object>} particles
   * @returns {Array<Object>}
   */
  static updateParticles(particles) {
    // TODO (paso 6.1): para cada partícula: suma dx a x y dy a y,
    //   añade 0.1 a dy (gravedad) y resta 1 a life.
    // TODO (paso 6.2): devuelve solo las que tienen life > 0 (filter).
    return particles; // ← bórralo
  }

  /**
   * Dibuja las partículas, más transparentes cuanta menos vida les queda.
   *
   * @param {Array<Object>} particles
   * @param {CanvasRenderingContext2D} ctx
   */
  static drawParticles(particles, ctx) {
    // TODO (paso 6.3): para cada partícula, entre ctx.save() y ctx.restore():
    //   - globalAlpha = vida que le queda / PARTICLE_LIFETIME
    //   - fillStyle = su color
    //   - un círculo con beginPath(), arc(x, y, radius, 0, 2π) y fill()
  }
}
