// Exporta a linha do tempo do áudio do Short "comprimido sem água" (tempo.ts) para scripts/som_comprimido.py.
// uso: npx tsx scripts/respirar_timeline.mts > /caminho/timeline.json
const { DURACAO, FPS, SFX, TRILHA, VOZ } = await import("../src/video/comprimido/tempo");
console.log(JSON.stringify({ dur: DURACAO / FPS, trilha: TRILHA, sfx: SFX, linhas: VOZ }));
