export default class Brick {
  /**
   * @param {number} x - Posición X (esquina superior izquierda)
   * @param {number} y - Posición Y (esquina superior izquierda)
   * @param {number} width - Ancho del ladrillo en píxeles
   * @param {number} height - Alto del ladrillo en píxeles
   * @param {string} color - Color del ladrillo (hex CSS)
   * @param {number} points - Puntos que otorga al ser destruido
   * @param {number} hits - Golpes necesarios para destruirlo
   */
  constructor(x, y, width, height, color, points, hits = 1) {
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

    /** @type {number} Golpes que resiste antes de romperse */
    this.maxHits = hits;

    /** @type {number} Golpes recibidos hasta ahora */
    this.hitsTaken = 0;

    /** @type {boolean} true si este ladrillo suelta una cápsula */
    this.hasPowerUp = false;
    
    /**
     * @type {boolean} Estado del ladrillo
     */
    this.active = true;
    
    /**
     * @type {number} 
     */
    this.opacity = 1;
  }

  /**
   * Golpea el ladrillo. Si aún le quedan golpes, cambia de color
   * para mostrar que está dañado.
   *
   * @returns {number} Puntos ganados (0 si todavía no se ha destruido)
   */
  hit() {
    if (!this.active) return 0;

    this.hitsTaken++;

    if (this.hitsTaken >= this.maxHits) {
      return this.destroy();
    }

    this.color = '#888888';
    return 0;
  }

  /**
   * @returns {number} Los puntos que otorga este ladrillo
   */
  destroy() {
    this.active = false;
    return this.points;
  }

  /**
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
