/**
 * Dónde pone las manos cada uno al hablar. `x` va en hombros, `y` en píxeles hacia delante y `z` en partes
 * del tronco, de la cadera (0) a los hombros (1). Lo que falta queda como en reposo. Dos momentos por gesto.
 */
const dos = (x, y, z) => ({ izq: [x, y, z], der: [x, y, z] });

export const GESTOS = {
  /** Saluda con la mano en alto. */
  saluda: [{ der: [1.8, 2, 0.98] }, { der: [2.0, 2, 0.8] }],
  /** Explica con el brazo levantado. */
  explica: [{ der: [1.45, 1.8, 0.98] }, { der: [1.5, 2.2, 0.78] }],
  /** Junta las manos delante, encantada. */
  palmas: [dos(0.35, 5, 0.74), dos(0.62, 4.6, 0.7)],
  /** Abre los brazos. */
  brazos: [dos(1.75, 2.5, 0.78), dos(1.6, 2.5, 0.62)],
  /** Una mano en la cadera y la otra acompaña. */
  cadera: [{ izq: [1.15, 2, 0.24], der: [1.6, 4, 0.8] }, { izq: [1.15, 2, 0.24], der: [1.75, 3.5, 0.66] }],
  /** Las manos a media altura, enseñando las palmas. */
  hombros: [dos(1.55, 3.5, 0.66), dos(1.5, 3.5, 0.52)],
  /** Las manos en la barriga, riéndose. */
  barriga: [dos(0.6, 5, 0.44), dos(0.6, 5.4, 0.54)],
};
