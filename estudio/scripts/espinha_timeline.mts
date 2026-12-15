// Exporta a linha do tempo do áudio do Short "espinha" (tempo.ts) para scripts/som_espinha.py.
// uso: npx tsx scripts/espinha_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/espinha/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
