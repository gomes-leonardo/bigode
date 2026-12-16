// Exporta a linha do tempo do áudio do Short "pele pendurada" (tempo.ts) para scripts/som_pelinha.py.
// uso: npx tsx scripts/pelinha_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/pelinha/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
