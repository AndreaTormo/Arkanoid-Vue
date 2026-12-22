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
    if (ball.dy <= 0) return false;

    const hitsVertically =
      ball.y + ball.radius >= paddle.y &&
      ball.y <= paddle.y + paddle.height;
    const hitsHorizontally =
      ball.x >= paddle.x &&
      ball.x <= paddle.x + paddle.width;

    if (!hitsVertically || !hitsHorizontally) return false;

    const paddleCenter = paddle.x + paddle.width / 2;
    const relativeImpact = (ball.x - paddleCenter) / (paddle.width / 2);
    const clampedImpact = Math.max(-1, Math.min(1, relativeImpact));
    const angle = clampedImpact * MAX_BOUNCE_ANGLE;

    ball.dx = ball.speed * Math.sin(angle);
    ball.dy = -ball.speed * Math.cos(angle);

    ball.y = paddle.y - ball.radius;
    ball.increaseSpeed();
    return true;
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

      if (distanceX * distanceX + distanceY * distanceY >= ball.radius * ball.radius) {
        continue;
      }

      const overlapX = ball.radius - Math.abs(distanceX);
      const overlapY = ball.radius - Math.abs(distanceY);

      if (overlapX < overlapY) {
        ball.dx = -ball.dx;
        ball.x += distanceX > 0 ? overlapX : -overlapX;
      } else {
        ball.dy = -ball.dy;
        ball.y += distanceY > 0 ? overlapY : -overlapY;
      }

      return { brick, points: brick.destroy() };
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
    particles.forEach((particle) => {
      particle.x += particle.dx;
      particle.y += particle.dy;
      particle.dy += 0.1;
      particle.life -= 1;
    });

    return particles.filter((particle) => particle.life > 0);
  }

  /**
   * Dibuja las partículas, más transparentes cuanta menos vida les queda.
   *
   * @param {Array<Object>} particles
   * @param {CanvasRenderingContext2D} ctx
   */
  static drawParticles(particles, ctx) {
    particles.forEach((particle) => {
      ctx.save();
      ctx.globalAlpha = particle.life / PARTICLE_LIFETIME;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }
}
