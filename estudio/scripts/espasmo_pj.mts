// projeção rápida (conferência do quadro 0): mesma câmera da VazioCena
import * as THREE from "three";
const lente = (mm: number) => (2 * Math.atan(18 / mm) * 180) / Math.PI;
const c = new THREE.PerspectiveCamera(lente(50), 1080 / 1920, 0.1, 100); c.position.set(0, 0.2, 3.4); c.up.set(0, 1, 0); c.lookAt(0, 0.55, 0); c.updateMatrixWorld();
const args = process.argv.slice(2).map(Number);
for (let i = 0; i + 2 < args.length; i += 3) { const p = new THREE.Vector3(args[i], args[i + 1], args[i + 2]); const v = p.clone().project(c); const prof = -p.clone().applyMatrix4(c.matrixWorldInverse).z; const ppu = 960 / (Math.tan((lente(50) * Math.PI) / 360) * prof); console.log(args.slice(i, i + 3).join(","), "→", ((v.x * 0.5 + 0.5) * 1080).toFixed(0), ((1 - (v.y * 0.5 + 0.5)) * 1920).toFixed(0), "ppu", ppu.toFixed(0)); }
