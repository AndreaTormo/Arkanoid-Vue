/**
 * Brick.js
 * ========
 * Clase que representa un ladrillo del juego Arkanoid.
 * 
 * Responsabilidades:
 * - Definir la posición y dimensiones de un ladrillo individual
 * - Almacenar su estado (activo/destruido)
 * - Almacenar sus puntos y color
 * - Renderizarse en el canvas
 * 
 * Cada ladrillo tiene:
 * - Una posición (x, y) en el canvas
 * - Unas dimensiones (ancho, alto)
 * - Un color que indica su fila/nivel de dificultad
 * - Un valor en puntos que se otorga al destruirlo
 * - Un estado booleano (activo = visible y destruible)
 * 
 * Los ladrillos son estáticos (no se mueven). Solo cambian
 * de estado cuando son golpeados por la pelota.
 */

export default class Brick {
  /**
   * Constructor de un ladrillo.
   * 
   * @param {number} x - Posición X (esquina superior izquierda)
   * @param {number} y - Posición Y (esquina superior izquierda)
   * @param {number} width - Ancho del ladrillo en píxeles
   * @param {number} height - Alto del ladrillo en píxeles
   * @param {string} color - Color del ladrillo (hex CSS)
   * @param {number} points - Puntos que otorga al ser destruido
   */
  constructor(x, y, width, height, color, points) {
    /** @type {number} Posición X (esquina superior izquierda) */
    this.x = x;
    
    /** @type {number} Posición Y (esquina superior izquierda) */
    this.y = y;
    
    /** @type {number} Ancho del ladrillo en píxeles */
    this.width = width;
    
    /** @type {number} Alto del ladrillo en píxeles */
    this.height = height;
    
    /** @type {string} Color del ladrillo */
    this.color = color;
    
    /** @type {number} Puntos que otorga al destruirlo */
    this.points = points;
    
    /**
     * @type {boolean} Estado del ladrillo
     * true = activo (visible y destruible)
     * false = destruido (invisible, no interactúa)
     */
    this.active = true;
    
    /**
     * @type {number} Opacidad para animación de destrucción
     * Se usa para un efecto de fade-out cuando es golpeado
     */
    this.opacity = 1;
  }

  /**
   * Destruye el ladrillo.
   * 
   * Cambia el estado a inactivo.
   * En una implementación más avanzada, aquí se podría
   * iniciar una animación de partículas.
   * 
   * @returns {number} Los puntos que otorga este ladrillo
   */
  destroy() {
    this.active = false;
    return this.points;
  }

  /**
   * Renderiza el ladrillo en el canvas.
   * 
   * Solo se dibuja si está activo.
   * Incluye un gradiente para darle profundidad y un borde brillante.
   * 
   * @param {CanvasRenderingContext2D} ctx - Contexto 2D del canvas
   */
  draw(ctx) {
    // No dibujar si está destruido
    if (!this.active) return;
    
    ctx.save();
    ctx.globalAlpha = this.opacity;
    
    // Crear gradiente para efecto de profundidad
    const gradient = ctx.createLinearGradient(
      this.x, this.y,
      this.x, this.y + this.height
    );
    
    // Aclarar el color para la parte superior
    gradient.addColorStop(0, this.lightenColor(this.color, 30));
    gradient.addColorStop(1, this.color);
    
    // Dibujar el cuerpo del ladrillo
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, 3);
    ctx.fill();
    
    // Borde sutil
    ctx.strokeStyle = this.lightenColor(this.color, 50);
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Efecto de brillo en la parte superior
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.roundRect(this.x + 2, this.y + 2, this.width - 4, this.height / 3, 2);
    ctx.fill();
    
    ctx.restore();
  }

  /**
   * Utilidad para aclarar un color hexadecimal.
   * 
   * @param {string} color - Color en formato hex (#RRGGBB)
   * @param {number} amount - Cantidad a aclarar (0-255)
   * @returns {string} Nuevo color en formato rgb()
   */
  lightenColor(color, amount) {
    // Convertir hex a RGB
    const hex = color.replace('#', '');
    const r = Math.min(255, parseInt(hex.slice(0, 2), 16) + amount);
    const g = Math.min(255, parseInt(hex.slice(2, 4), 16) + amount);
    const b = Math.min(255, parseInt(hex.slice(4, 6), 16) + amount);
    return `rgb(${r}, ${g}, ${b})`;
  }

  /**
   * Obtiene el rectángulo delimitador del ladrillo.
   * 
   * Útil para la detección de colisiones.
   * 
   * @returns {Object} Objeto con {x, y, width, height}
   */
  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }
}
