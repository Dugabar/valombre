// Sons et musique synthétisés, sans fichier audio.
(function (V) {
  let ac = null, sortie, actif = true, musique = true, prochain = 0, pas = 0, ambiance = 'jour';
  try { actif = localStorage.getItem('valombre-son') !== 'non'; musique = localStorage.getItem('valombre-musique') !== 'non'; } catch {}
  const note = (f, t, d, type, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(sortie); o.start(t); o.stop(t + d + .02); };
  const bruit = (d, v, f) => { const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); q.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(q).connect(g).connect(sortie); s.start(); };
  const suite = (l, d, type, v) => l.forEach((f, i) => note(f, ac.currentTime + i * d, d * 1.8, type, v));
  const SONS = {
    epee: () => bruit(.12, .22, 2600), coup: () => { bruit(.1, .4, 900); note(160, ac.currentTime, .1, 'square', .12); }, mal: () => suite([220, 150], .07, 'sawtooth', .16),
    bois: () => { bruit(.07, .5, 600); note(130, ac.currentTime, .07, 'triangle', .3); }, gain: () => suite([660, 880], .05, 'square', .05), mort: () => suite([330, 262, 196, 131], .16, 'triangle', .25),
    poof: () => bruit(.2, .25, 1400), menu: () => note(520, ac.currentTime, .05, 'square', .04), age: () => suite([392, 494, 587, 784, 988], .13, 'square', .08), quete: () => suite([523, 659, 784], .09, 'square', .07),
    gros: () => { bruit(.18, .32, 1700); note(210, ac.currentTime, .12, 'sawtooth', .05); }, roule: () => bruit(.16, .16, 700), esquive: () => suite([988, 1319], .05, 'triangle', .16), boule: () => { bruit(.2, .16, 1200); note(300, ac.currentTime, .2, 'sine', .16); }, eclat: () => { bruit(.25, .45, 700); note(90, ac.currentTime, .22, 'triangle', .3); }, lueur: () => suite([740, 988], .08, 'sine', .1),
    fleche: () => bruit(.09, .2, 4200), plouf: () => { bruit(.15, .25, 800); note(300, ac.currentTime, .12, 'sine', .15); }, mord: () => suite([880, 1175], .06, 'square', .09), bloc: () => note(980, ac.currentTime, .12, 'triangle', .22), seisme: () => bruit(.4, .7, 220), alerte: () => suite([440, 330, 440, 330], .13, 'sawtooth', .1), soin: () => suite([523, 784, 1047], .07, 'triangle', .18),
  };
  V.son = n => { if (ac && actif) SONS[n](); };
  V.sonActif = () => actif; V.musiqueActive = () => musique;
  V.basculerMusique = () => { musique = !musique; try { localStorage.setItem('valombre-musique', musique ? 'oui' : 'non'); } catch {} };
  V.basculerSon = () => { actif = !actif; try { localStorage.setItem('valombre-son', actif ? 'oui' : 'non'); } catch {} if (sortie) sortie.gain.value = actif ? .6 : 0; };
  V.reveillerSon = () => { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); sortie = ac.createGain(); sortie.gain.value = actif ? .6 : 0; sortie.connect(ac.destination); } catch { return; } if (ac.state === 'suspended') ac.resume(); };
  V.pauseSon = () => { if (ac) ac.suspend(); };
  V.ambiance = a => { if (!M[a]) a = 'jour'; if (a !== ambiance) { ambiance = a; pas = 0; } };
  // Petite mélodie originale en boucle, une version par ambiance
  const M = {
    jour: { t: .24, b: 98, m: [0, 0, 4, 7, 9, 7, 4, 2, 0, 0, 4, 9, 12, 9, 7, 0, 5, 5, 9, 12, 14, 12, 9, 7, 4, 7, 2, 4, 0, 0, null, null], l: [0, 0, 5, 7] },
    foret: { t: .28, b: 87.3, m: [0, null, 3, 7, 10, null, 7, 3, 5, null, 8, 12, 10, 7, null, null, 0, null, 3, 7, 12, null, 10, 7, 8, 7, 5, 3, 0, null, null, null], l: [0, 0, 5, 0] },
    marais: { t: .32, b: 77.8, m: [0, null, 1, 5, null, 7, null, 5, 8, null, 7, null, 5, 1, null, null, 0, null, 5, 7, null, 12, null, 10, 8, 7, null, 5, 1, null, 0, null], l: [0, 0, -4, 0] },
    neige: { t: .34, b: 110, m: [7, null, 12, null, 14, null, 11, null, 7, null, null, 4, 7, null, null, null, 5, null, 9, null, 12, null, 16, 14, 12, null, null, 11, 7, null, null, null], l: [0, 0, 5, 7] },
    desert: { t: .25, b: 82.4, m: [0, 1, 4, null, 5, 4, 1, 0, 7, null, 8, 7, 5, 4, null, null, 0, 1, 4, 5, 7, 8, 7, null, 11, 12, null, 8, 7, 5, 4, 1], l: [0, 0, 1, 0] },
    monts: { t: .3, b: 98, m: [0, 7, null, 12, null, 11, 7, null, 5, 9, null, 12, null, null, null, null, 2, 9, null, 14, null, 12, 9, null, 7, 11, null, 7, null, null, null, null], l: [0, 5, 2, 7] },
    iles: { t: .22, b: 116.5, m: [0, 4, 7, null, 9, 7, null, 4, 5, 9, 12, null, 14, 12, null, 9, 7, 11, 14, null, 16, 14, null, 11, 12, null, 7, 4, 0, null, null, null], l: [0, 5, 7, 0] },
    volcan: { t: .27, b: 65.4, m: [0, null, 0, 3, null, 6, null, 3, 0, null, 0, 7, null, 6, 3, null, 0, null, 0, 3, null, 10, null, 8, 7, 6, null, 3, 1, null, 0, null], l: [0, 0, 1, 6] },
    gardien: { t: .17, b: 73.4, m: [0, 0, 3, 0, 7, 0, 6, 3, 0, 0, 3, 0, 8, 7, 6, 3, 5, 5, 8, 5, 12, 5, 11, 8, 7, 6, 7, 11, 12, null, 12, null], l: [0, 0, 5, 7] },
    nuit: { t: .36, b: 82.4, m: [0, null, 7, null, 3, null, 10, 7, 0, null, 5, null, 3, null, null, null], l: [0, 0, -4, -2] },
    crypte: { t: .3, b: 73.4, m: [0, null, null, 1, null, null, 7, 6, 0, null, null, 3, null, 1, null, null], l: [0, 0, 1, 1] },
  };
  setInterval(() => {
    if (!ac || !actif || !musique || ac.state !== 'running') return; const a = M[ambiance]; if (prochain < ac.currentTime) prochain = ac.currentTime + .05;
    while (prochain < ac.currentTime + .4) { const n = a.m[pas % a.m.length]; if (n !== null) note(a.b * 4 * 2 ** (n / 12), prochain, a.t * 1.9, 'triangle', .07); if (pas % 4 === 0) note(a.b * 2 ** (a.l[(pas >> 3) % a.l.length] / 12), prochain, a.t * 3.6, 'triangle', .13); pas++; prochain += a.t; }
  }, 150);
})(globalThis.V);
