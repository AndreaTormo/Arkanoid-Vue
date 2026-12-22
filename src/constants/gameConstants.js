/* ---------- Área de juego (canvas) ---------- */

/** Ancho del canvas en píxeles */
export const CANVAS_WIDTH = 800;
/** Alto del canvas en píxeles */
export const CANVAS_HEIGHT = 600;

/* ---------- Pelota ---------- */

/** Radio de la pelota en píxeles */
export const BALL_RADIUS = 8;
/** Velocidad inicial (módulo del vector velocidad, en píxeles por fotograma) */
export const BALL_INITIAL_SPEED = 5;
/** Velocidad máxima: a partir de aquí ya no acelera más */
export const BALL_MAX_SPEED = 12;
/** Lo que acelera la pelota cada vez que toca la paleta */
export const BALL_SPEED_INCREMENT = 0.3;

/* ---------- Paleta ---------- */

/** Ancho de la paleta en píxeles */
export const PADDLE_WIDTH = 120;
/** Alto de la paleta en píxeles */
export const PADDLE_HEIGHT = 15;
/** Posición vertical fija de la paleta (cerca del borde inferior) */
export const PADDLE_Y = CANVAS_HEIGHT - 40;
/** Píxeles que avanza la paleta por fotograma al usar el teclado */
export const PADDLE_SPEED = 8;
/** Color principal de la paleta */
export const PADDLE_COLOR = '#00ffff';
/** Ancho de la paleta mientras dura el potenciador */
export const PADDLE_WIDE_WIDTH = 180;

/* ---------- Ladrillos ---------- */

/** Número de filas de ladrillos */
export const BRICK_ROWS = 5;
/** Número de columnas de ladrillos */
export const BRICK_COLUMNS = 10;
/** Ancho de un ladrillo */
export const BRICK_WIDTH = 70;
/** Alto de un ladrillo */
export const BRICK_HEIGHT = 25;
/** Separación entre ladrillos */
export const BRICK_PADDING = 5;
/** Margen superior de la primera fila */
export const BRICK_OFFSET_TOP = 60;

/**
 * Puntos de cada fila (índice 0 = fila de arriba).
 * Las filas de arriba son más difíciles de alcanzar y valen más.
 */
export const BRICK_POINTS = [70, 50, 30, 20, 10];

/** Color de cada fila (índice 0 = fila de arriba) */
export const BRICK_COLORS = [
  '#ff0055', // rojo     · 70 puntos
  '#ff6600', // naranja  · 50 puntos
  '#ffcc00', // amarillo · 30 puntos
  '#00cc44', // verde    · 20 puntos
  '#0088ff', // azul     · 10 puntos
];

/* ---------- Partida ---------- */

/** Vidas al empezar la partida */
export const INITIAL_LIVES = 3;
/** Número de niveles: al superar el último se gana la partida */
export const MAX_LEVELS = 3;
/** Fotogramas que dura el mensaje «Nivel completado» (60 ≈ 1 segundo) */
export const LEVEL_TRANSITION_FRAMES = 60;

/* ---------- Aspecto ---------- */

export const BACKGROUND_COLOR = '#0d0d3b';
export const BORDER_COLOR = '#3333aa';
export const BORDER_WIDTH = 3;

/* ---------- Partículas ---------- */

/** Partículas que salen al romper un ladrillo */
export const PARTICLE_COUNT = 8;
/** Fotogramas que vive cada partícula */
export const PARTICLE_LIFETIME = 30;
/** Velocidad máxima de salida de una partícula */
export const PARTICLE_SPEED = 3;

/* ---------- Potenciadores ---------- */

/** Probabilidad de que un ladrillo suelte una cápsula */
export const POWERUP_CHANCE = 0.25;
/** Píxeles que cae la cápsula por fotograma */
export const POWERUP_FALL_SPEED = 2.5;
/** Fotogramas que dura el ensanchamiento de la paleta (480 ≈ 8 segundos) */
export const POWERUP_DURATION_FRAMES = 480;
