// Geometria pura do Short "cachorro" (sem React/three): câmera que olha para um alvo e projeção mundo → tela.
export type V3 = [number, number, number];
export type PovG = { p: V3; yaw?: number; pitch?: number; rol?: number; fov?: number };
export const mixN = (a: number, b: number, k: number) => a + (b - a) * k;
export const l3 = (a: V3, b: V3, k: number): V3 => [mixN(a[0], b[0], k), mixN(a[1], b[1], k), mixN(a[2], b[2], k)];
/** câmera em `p` olhando para `a` */
export const olha = (p: V3, a: V3, fov = 60, rol = 0): Required<PovG> => { const dx = a[0] - p[0], dy = a[1] - p[1], dz = a[2] - p[2]; return { p, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)), fov, rol }; };
/** projeta um ponto do mundo na tela 1080x1920 (px) e devolve também a profundidade */
export const proj = (pov: PovG, q: V3): V3 => {
  const cp = Math.cos(pov.pitch ?? 0), f: V3 = [-Math.sin(pov.yaw ?? 0) * cp, Math.sin(pov.pitch ?? 0), -Math.cos(pov.yaw ?? 0) * cp], n = Math.hypot(f[2], f[0]) || 1, r: V3 = [-f[2] / n, 0, f[0] / n];
  const u: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], v: V3 = [q[0] - pov.p[0], q[1] - pov.p[1], q[2] - pov.p[2]];
  const z = v[0] * f[0] + v[1] * f[1] + v[2] * f[2], k = 960 / Math.tan(((pov.fov ?? 60) * Math.PI) / 360);
  return [540 + ((v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / z) * k, 960 - ((v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / z) * k, z];
};
