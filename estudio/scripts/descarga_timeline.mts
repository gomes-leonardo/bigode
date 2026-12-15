// Exporta a linha do tempo do áudio do Short "descarga" (tempo.ts) para scripts/som_descarga.py.
// uso: npx tsx scripts/espinha_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/descarga/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
