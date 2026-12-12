const { CORTES, TRANS } = await import("../src/video/pontas/tempo");
console.log(JSON.stringify({ cortes: CORTES, trans: Object.values(TRANS).map((x) => [x.a, x.b]) }));
