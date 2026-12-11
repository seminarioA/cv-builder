// La caída de la hoja como cuerpo rígido en 2D: una lámina delgada en el aire. No hay animación
// dibujada de antemano; en cada paso actúan:
//  - la gravedad;
//  - la resistencia del aire, mucho mayor de plano que de canto (crece con el cuadrado de la
//    velocidad), que al ir la hoja inclinada la desvía hacia un lado;
//  - el momento del aire, que tiende a ponerla de plano y, con la inercia, la hace pasarse y
//    mecerse de un lado a otro;
//  - el amortiguamiento del giro.
// Unidades: píxeles, segundos y radianes; la «y» crece hacia abajo.

// «curva» es cuánto se flexiona además de su forma propia, y «vcurva», lo rápido que cambia.
export type Cuerpo = { x: number; y: number; angulo: number; vx: number; vy: number; giro: number; curva: number; vcurva: number };

// La hoja es flexible: un resorte amortiguado que la carga del aire sobre ella va doblando.
const FLEXION = { frecuencia: 16, amortiguamiento: 0.25, cede: 0.1 }; // rad/s, fracción del crítico, unidades por carga

export const AIRE = {
  gravedad: 250,
  dePlano: 0.15, // resistencia perpendicular a la lámina (1/px)
  deCanto: 0.001, // resistencia a lo largo de la lámina (1/px)
  momento: 0.007, // cuánto la gira el aire (rad/px²)
  frenoGiro: 5, // amortiguamiento del giro (1/s)
};

export function paso(c: Cuerpo, dt: number, a = AIRE): Cuerpo {
  const cos = Math.cos(c.angulo);
  const sen = Math.sin(c.angulo);
  const canto = c.vx * cos + c.vy * sen; // velocidad a lo largo de la lámina
  const plano = -c.vx * sen + c.vy * cos; // velocidad perpendicular
  const fc = -a.deCanto * canto * Math.abs(canto);
  const fp = -a.dePlano * plano * Math.abs(plano);
  const vx = c.vx + (fc * cos - fp * sen) * dt;
  const vy = c.vy + (a.gravedad + fc * sen + fp * cos) * dt;
  const giro = c.giro + (-a.momento * canto * plano - a.frenoGiro * c.giro) * dt;
  const { frecuencia: w, amortiguamiento: z, cede } = FLEXION;
  const carga = a.dePlano * plano * Math.abs(plano);
  const vcurva = c.vcurva + (w * w * (cede * carga - c.curva) - 2 * z * w * c.vcurva) * dt;
  return { x: c.x + vx * dt, y: c.y + vy * dt, angulo: c.angulo + giro * dt, vx, vy, giro, curva: c.curva + vcurva * dt, vcurva };
}
