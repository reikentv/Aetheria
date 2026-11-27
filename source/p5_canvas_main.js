// ======================= CANVAS DU CŒUR =======================
const fc = $("factory-canvas"), fx = fc.getContext("2d"), CX = 170, CY = 170;
let pulseAmt = 0, lastDraw = 0, ringFlash = 0;
// ---- chaos du cœur : plus on avance, plus il y a d'icônes, d'arcs et d'anneaux (repart de zéro à chaque Singularité, car les générateurs sont remis à zéro) ----
let _chaosK = 1, _slowAvg = 0, _lastTs = 0;
const chaosLevel = () => totS() + 3 * (state.genesis || 0);
const chaosSmall = () => (window.matchMedia && matchMedia("(pointer:coarse)").matches) || innerWidth < 700;
const chaosHash = (a, b, d) => { const x = Math.sin(a * 127.1 + b * 311.7 + d * 74.7) * 43758.5453; return x - Math.floor(x); };
function chaosTune(ts) { // réglage automatique : si l'affichage ralentit, on réduit le nombre d'icônes ; on le remonte quand ça va mieux
    if (_lastTs) { const target = state.settings.eco ? 100 : 33 + (1 - _animK) * 90, late = Math.min(300, ts - _lastTs) - target;
        _slowAvg += (late - _slowAvg) * 0.05;
        if (_slowAvg > 25) _chaosK = Math.max(0.2, _chaosK - 0.01); else if (_slowAvg < 8) _chaosK = Math.min(1, _chaosK + 0.002); }
    _lastTs = ts; }
const TAU = Math.PI * 2;
const ln = (c, a, b, d, e) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); };
function drawGen(c, i, x, y, s, t, col) {
    c.save(); c.translate(x, y); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(1.2, s / 8);
    switch (i) {
        case 0: c.rotate(-0.3); c.globalAlpha = .85; c.fillRect(-s, -s * .55, s * 2, s * 1.1); c.globalAlpha = 1; c.strokeStyle = "#fff"; c.lineWidth = 1; ln(c, -s / 3, -s * .55, -s / 3, s * .55); ln(c, s / 3, -s * .55, s / 3, s * .55); ln(c, -s, 0, s, 0); const g = (t * 2 % 3) / 3 * s * 2 - s; c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(g - 2, -s * .55, 4, s * 1.1); break;
        case 1: ln(c, 0, 0, 0, s * 1.1); c.rotate(t * 3); for (let k = 0; k < 3; k++) { c.rotate(TAU / 3); ln(c, 0, 0, 0, -s); } c.beginPath(); c.arc(0, 0, 2, 0, TAU); c.fill(); break;
        case 2: c.beginPath(); c.arc(0, 0, s * .28, 0, TAU); c.fill(); for (let k = 0; k < 2; k++) { c.save(); c.rotate(k * 1.05 + 0.2); c.beginPath(); c.ellipse(0, 0, s, s * .38, 0, 0, TAU); c.globalAlpha = .5; c.stroke(); c.globalAlpha = 1; const a = t * 4 + k * 2; c.beginPath(); c.arc(Math.cos(a) * s, Math.sin(a) * s * .38, 2.2, 0, TAU); c.fill(); c.restore(); } break;
        case 3: c.beginPath(); c.moveTo(-s, s * .8); c.lineTo(-s * .3, -s * .4); c.lineTo(s * .3, -s * .4); c.lineTo(s, s * .8); c.closePath(); c.globalAlpha = .8; c.fill(); c.globalAlpha = 1; for (let k = 0; k < 3; k++) { const p = (t * .8 + k / 3) % 1; c.globalAlpha = 1 - p; c.beginPath(); c.arc(Math.sin(k * 2 + t) * s * .25, -s * .4 - p * s, 2.4 - p, 0, TAU); c.fillStyle = "#fde047"; c.fill(); } c.globalAlpha = 1; break;
        case 4: c.beginPath(); c.arc(0, 0, s * .28, 0, TAU); c.fill(); c.rotate(t * 1.2); c.fillRect(-s, -2, s * .6, 4); c.fillRect(s * .4, -2, s * .6, 4); c.globalAlpha = .4; c.beginPath(); c.arc(0, 0, s, 0, TAU); c.stroke(); c.globalAlpha = 1; break;
        case 5: c.beginPath(); c.arc(0, 0, s * .25, 0, TAU); c.fillStyle = "#fde68a"; c.fill(); c.fillStyle = col; c.save(); c.scale(1, .4); c.rotate(t); c.setLineDash([5, 4]); c.beginPath(); c.arc(0, 0, s, 0, TAU); c.stroke(); c.restore(); break;
        case 6: c.fillStyle = "#05010a"; c.beginPath(); c.arc(0, 0, s * .45, 0, TAU); c.fill(); c.save(); c.rotate(-t * 1.6); c.scale(1, .35); c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, s * .85, 0, TAU * .8); c.stroke(); c.restore(); break;
        case 7: for (let k = 0; k < 2; k++) { c.save(); c.rotate((k ? -1 : 1) * t * 1.5 + k * .8); c.strokeRect(-s * .55, -s * .55, s * 1.1, s * 1.1); c.restore(); } c.beginPath(); c.arc(0, 0, 2.5 + Math.sin(t * 6) * 1.5, 0, TAU); c.fill(); break;
        case 8: for (let k = 0; k < 14; k++) { const a = k * .55 + t * 1.4, r = s * (0.18 + k / 14 * .85); c.globalAlpha = .35 + k / 20; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 1.8, 0, TAU); c.fill(); } c.globalAlpha = 1; break;
        default: c.rotate(t * .8); for (let k = 0; k < 8; k++) { c.rotate(TAU / 8); const L = s * (.6 + .4 * Math.sin(t * 5 + k)); ln(c, s * .2, 0, L, 0); } c.beginPath(); c.arc(0, 0, s * .22 + Math.sin(t * 4), 0, TAU); c.fill();
    }
    c.restore();
}
function drawCooler(c, i, x, y, s, t, col) {
    c.save(); c.translate(x, y); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(1.1, s / 8);
    switch (i) {
        case 0: for (let k = -2; k <= 2; k++) ln(c, k * s * .3, -s * .7, k * s * .3, s * .7); ln(c, -s * .8, s * .7, s * .8, s * .7); c.globalAlpha = .4 + .3 * Math.sin(t * 3); c.fillRect(-s * .8, -s * .8, s * 1.6, 3); c.globalAlpha = 1; break;
        case 1: c.beginPath(); c.arc(0, 0, s * .8, 0, TAU); c.globalAlpha = .45; c.stroke(); c.globalAlpha = 1; c.beginPath(); c.arc(Math.cos(t * 2.5) * s * .8, Math.sin(t * 2.5) * s * .8, 2.4, 0, TAU); c.fill(); break;
        case 2: { const b = Math.sin(t * 3) * 2; c.beginPath(); c.moveTo(0, -s * .9 + b); c.quadraticCurveTo(s * .9, s * .2 + b, 0, s * .8 + b); c.quadraticCurveTo(-s * .9, s * .2 + b, 0, -s * .9 + b); c.globalAlpha = .75; c.fill(); c.globalAlpha = 1; break; }
        case 3: c.rotate(t); c.beginPath(); for (let k = 0; k < 3; k++) { const a = k * TAU / 3; c.lineTo(Math.cos(a) * s, Math.sin(a) * s); } c.closePath(); c.stroke(); c.rotate(-t * 2); c.beginPath(); c.arc(0, 0, 2.5, 0, TAU); c.fill(); break;
        case 4: for (let k = -1; k <= 1; k += 2) { c.save(); c.rotate(k * (.5 + .15 * Math.sin(t * 2))); c.fillRect(k > 0 ? s * .1 : -s * 1.1, -s * .35, s, s * .7); c.restore(); } c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); break;
        case 5: for (let k = 0; k < 3; k++) { const p = (t * .7 + k / 3) % 1; c.globalAlpha = p; c.beginPath(); c.arc(0, 0, s * (1 - p), 0, TAU); c.stroke(); } c.globalAlpha = 1; c.beginPath(); c.arc(0, 0, 2.5, 0, TAU); c.fill(); break;
        case 6: c.beginPath(); for (let k = 0; k < 40; k++) { const a = k * .4 + t * 2.5, r = s * (1 - k / 44); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); break;
        case 7: for (let k = 0; k < 2; k++) { c.beginPath(); for (let u = -s; u <= s; u += 2) c.lineTo(u, Math.sin(u * .5 + t * 4 + k * Math.PI) * s * .4); c.stroke(); } break;
        case 8: c.rotate(Math.PI / 4); { const q = s * (.7 + .12 * Math.sin(t * 3)); c.strokeRect(-q / 1.4, -q / 1.4, q * 1.4, q * 1.4); } c.globalAlpha = .4; c.fillRect(-s * .25, -s * .25, s * .5, s * .5); c.globalAlpha = 1; break;
        default: c.rotate(t * .6); for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); ln(c, 0, 0, 0, -s); c.beginPath(); c.arc(0, -s, 2, 0, TAU); c.fill(); }
    }
    c.restore();
}
function drawCore(c, tier, hue, eps, t) {
    const pr = 36 + pulseAmt * 8;
    if (tier === 0) {
        const g = c.createRadialGradient(CX - 10, CY - 12, 4, CX, CY, pr); g.addColorStop(0, `hsl(${hue} 100% 85%)`); g.addColorStop(.5, `hsl(${hue} 85% 55%)`); g.addColorStop(1, `hsl(${hue} 80% 25%)`);
        c.fillStyle = g; c.shadowColor = `hsl(${hue} 100% 60%)`; c.shadowBlur = 24; c.beginPath(); c.arc(CX, CY, pr * (1 + .03 * Math.sin(t * 2)), 0, TAU); c.fill(); c.shadowBlur = 0;
    } else if (tier === 1) {
        const p = pr * (1 + .08 * Math.sin(t * 3)); c.save(); c.translate(CX, CY); c.rotate(t * .2); c.strokeStyle = `hsla(${hue},100%,70%,.5)`; c.lineWidth = 2;
        for (let k = 0; k < 12; k++) { c.rotate(TAU / 12); ln(c, p * .8, 0, p * (1.25 + .25 * Math.sin(t * 4 + k)), 0); } c.restore();
        const g = c.createRadialGradient(CX, CY, 2, CX, CY, p); g.addColorStop(0, "#fff"); g.addColorStop(.35, `hsl(${hue + 20} 100% 70%)`); g.addColorStop(1, `hsl(${hue} 90% 40%)`);
        c.fillStyle = g; c.shadowColor = `hsl(${hue} 100% 60%)`; c.shadowBlur = 30; c.beginPath(); c.arc(CX, CY, p, 0, TAU); c.fill(); c.shadowBlur = 0;
    } else {
        c.save(); c.translate(CX, CY); c.rotate(-0.35);
        for (let k = 0; k < 4; k++) { c.save(); c.scale(1, .32); c.rotate(t * (0.4 + k * .15)); c.strokeStyle = `hsla(${hue + k * 18},100%,${60 + k * 6}%,${.75 - k * .12})`; c.lineWidth = 5 - k; c.setLineDash([30 + k * 10, 12]); c.beginPath(); c.arc(0, 0, pr * (1.5 + k * .28), 0, TAU); c.stroke(); c.restore(); }
        c.restore();
        c.fillStyle = "#020006"; c.shadowColor = `hsl(${hue} 100% 60%)`; c.shadowBlur = 20; c.beginPath(); c.arc(CX, CY, pr * .8, 0, TAU); c.fill(); c.shadowBlur = 0;
        c.strokeStyle = `hsla(${hue},100%,75%,.8)`; c.lineWidth = 1.5; c.beginPath(); c.arc(CX, CY, pr * .8 + 1, 0, TAU); c.stroke();
    }
}
// couche de détails du cœur : réseau cristallin, quanta en orbite, filaments d'énergie, effets de chaleur / froid
function drawCoreExtras(c, tier, hue, eps, t, temp) {
    const pr = 36 + pulseAmt * 8, lg = Math.min(1, Math.log10(1 + eps) / 9), poly = (n, rad, rot, w, col) => {
        c.beginPath(); for (let k = 0; k <= n; k++) { const a = rot + k * TAU / n; k ? c.lineTo(CX + Math.cos(a) * rad, CY + Math.sin(a) * rad) : c.moveTo(CX + Math.cos(a) * rad, CY + Math.sin(a) * rad); }
        c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    c.save();
    // filaments d'énergie : longueur et nombre croissent avec la production et le palier du cœur
    const nf = Math.round((8 + tier * 4 + Math.round(lg * 6)) * _animK);
    c.lineCap = "round";
    for (let k = 0; k < nf; k++) {
        const a = k * TAU / nf + t * 0.12 * (k % 2 ? -1 : 1), len = pr * (0.35 + 0.35 * lg + 0.18 * Math.sin(t * 2.2 + k * 1.7)), r0 = pr * 0.95;
        c.strokeStyle = `hsla(${hue + (k % 3) * 14},100%,${68 + (k % 2) * 10}%,${0.18 + 0.18 * Math.sin(t * 3 + k)})`; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0);
        c.quadraticCurveTo(CX + Math.cos(a + 0.35 * Math.sin(t + k)) * (r0 + len * 0.6), CY + Math.sin(a + 0.35 * Math.sin(t + k)) * (r0 + len * 0.6), CX + Math.cos(a) * (r0 + len), CY + Math.sin(a) * (r0 + len)); c.stroke();
    }
    // réseau cristallin : polygones imbriqués en contre-rotation (triangle, hexagone, carré, octogone selon le palier)
    const shapes = [[3, 0.50, 0.25], [6, 0.74, -0.18], [4, 0.9, 0.12], [8, 1.06, -0.09]].slice(0, 2 + tier);
    shapes.forEach(([n, f, sp], k) => poly(n, pr * f * (1 + 0.025 * Math.sin(t * 2 + k)), t * sp * (tier ? 1.6 : 1) + k, 1.1, `hsla(${hue + 25 * k},100%,${72 - k * 4}%,${0.42 - k * 0.05})`));
    // quanta : petites particules sur micro-orbites elliptiques avec traînée
    const nq = Math.round((3 + tier * 2) * _animK);
    for (let k = 0; k < nq; k++) {
        const sp = 0.9 + k * 0.23, a = t * sp + k * 2.4, rx = pr * (0.62 + 0.09 * (k % 3)), ry = rx * (0.45 + 0.1 * (k % 2)), tilt = k * 0.9 + t * 0.05;
        for (let q = 0; q < 6; q++) { const aa = a - q * 0.11, x = rx * Math.cos(aa), y = ry * Math.sin(aa);
            c.fillStyle = `hsla(${hue + 40},100%,85%,${(1 - q / 6) * 0.65})`; c.beginPath(); c.arc(CX + x * Math.cos(tilt) - y * Math.sin(tilt), CY + x * Math.sin(tilt) + y * Math.cos(tilt), 2.4 - q * 0.3, 0, TAU); c.fill(); }
    }
    // noyau brillant pulsé
    const ng = c.createRadialGradient(CX, CY, 0, CX, CY, pr * 0.42); ng.addColorStop(0, `hsla(${hue},100%,98%,${0.75 + 0.2 * Math.sin(t * 4)})`); ng.addColorStop(1, `hsla(${hue},100%,70%,0)`);
    c.fillStyle = ng; c.beginPath(); c.arc(CX, CY, pr * 0.42, 0, TAU); c.fill();
    // effets thermiques : étincelles en surchauffe, cristaux de glace en zone cryogénique
    if (temp >= 80) { for (let k = 0; k < 7; k++) { const a = Math.random() * TAU, d = pr * (1 + Math.random() * 0.5); c.strokeStyle = `rgba(255,${150 + Math.random() * 90 | 0},60,.8)`; c.lineWidth = 1.4; c.beginPath(); c.moveTo(CX + Math.cos(a) * pr, CY + Math.sin(a) * pr); c.lineTo(CX + Math.cos(a) * d, CY + Math.sin(a) * d); c.stroke(); } }
    else if (temp <= 35) { for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + t * 0.05, x = CX + Math.cos(a) * pr * 1.12, y = CY + Math.sin(a) * pr * 1.12; c.strokeStyle = "rgba(190,235,255,.6)"; c.lineWidth = 1.2; for (let q = 0; q < 3; q++) { const b = a + q * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(b) * 4, y - Math.sin(b) * 4); c.lineTo(x + Math.cos(b) * 4, y + Math.sin(b) * 4); c.stroke(); } } }
    c.restore();
}
function renderFactory(ts) {
    chaosTune(ts);
    const t = ts / 1000, r = state.run, eps = getTotalEPS(), c = fx;
    c.clearRect(0, 0, 340, 340);
    const bg = c.createRadialGradient(CX, CY, 10, CX, CY, 190); bg.addColorStop(0, "rgba(40,24,80,.55)"); bg.addColorStop(1, "rgba(5,3,14,0)"); c.fillStyle = bg; c.fillRect(0, 0, 340, 340);
    const hue = Math.round(215 - clamp(r.temp, 0, 100) * 2.15), tier = totS() >= 5 ? 2 : totS() >= 2 ? 1 : 0;
    pulseAmt *= 0.9;
    // anneaux orbitaux : vitesse selon la production
    const sp = 0.15 + 0.22 * Math.log10(1 + eps);
    const nDash = 3 + Math.round(Math.min(3, Math.floor(chaosLevel() / 3)) * _animK * _chaosK);
    for (let k = 0; k < nDash; k++) { c.save(); c.translate(CX, CY); c.rotate(t * sp * (k % 2 ? -1 : 1) + k); c.scale(1, .55 + k * .12); c.strokeStyle = `hsla(${hue + k * 25},90%,65%,${Math.max(.1, .28 - k * .05)})`; c.lineWidth = 1.5; c.setLineDash([10 + k * 6, 8]); c.beginPath(); c.arc(0, 0, 54 + k * 14, 0, TAU); c.stroke(); c.restore(); }
    // cicatrices : failles et éclairs
    state.scars.forEach((id, k) => {
        const a = k * 2.399 + 0.5; c.save(); c.translate(CX, CY); c.rotate(a); c.strokeStyle = `rgba(229,49,112,${.5 + .4 * Math.sin(t * 5 + k)})`; c.lineWidth = 1.6; c.beginPath(); let x = 62; c.moveTo(x, 0);
        for (let u = 0; u < 7; u++) { x += 14; c.lineTo(x, Math.sin(t * 7 + k * 3 + u * 1.7) * 6); } c.stroke(); c.restore();
    });
    { const nArc = Math.round(Math.min(10, chaosLevel() * 1.2) * _animK * _chaosK); // arcs électriques de chaos, même couleur que les cicatrices
      for (let j = 0; j < nArc; j++) { const tt = t + j * 0.37, ci = Math.floor(tt / 1.1), u = (tt % 1.1) / 1.1; if (chaosHash(ci, j, 1) > 0.7) continue;
          c.save(); c.translate(CX, CY); c.rotate(chaosHash(ci, j, 2) * TAU); c.strokeStyle = `rgba(229,49,112,${0.6 * Math.sin(u * Math.PI)})`; c.lineWidth = 1.4; c.beginPath();
          const len = 60 + chaosHash(ci, j, 3) * 50; let x = 40; c.moveTo(x, 0); for (let q = 0; q < 8; q++) { x += len / 8; c.lineTo(x, (chaosHash(ci, j, 10 + q) - 0.5) * 16); } c.stroke(); c.restore(); } }
    drawCore(c, tier, hue, eps, t);
    drawCoreExtras(c, tier, hue, eps, t, r.temp);
    // icônes de générateurs : chaque générateur a sa zone sur l'anneau extérieur. Les icônes supplémentaires (+1 tous les 5 niveaux, max 8)
    // sont posées en éventail côté extérieur ; au hasard, l'une d'elles part faire un tour d'orbite autour de SON générateur puis revient,
    // et plus rarement (3 au maximum en même temps) l'une sort faire 2 tours du cœur sur un cercle plus proche.
    { c.save(); c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "#fff"; c.shadowBlur = 5; c.font = "14px sans-serif";
      const R0 = 132, RL = 87, RAD = 24, LAP = 11, PER = 16, ORB = 4.5, ex = new Array(N).fill(0), owners = [];
      const rh = (a, b, d) => { const x = Math.sin(a * 127.1 + b * 311.7 + d * 74.7) * 43758.5453; return x - Math.floor(x); };
      const mC = 1 + 0.5 * chaosLevel(), ob = new Array(N).fill(0); let sumC = 0;
      for (let i = 0; i < N; i++) { const n = r.genCounts[i]; ex[i] = n >= 5 ? Math.max(Math.min(8, Math.floor(n / 5)), Math.floor(mC * Math.sqrt(n / 5))) : 0; sumC += ex[i]; }
      const capC = Math.round((chaosSmall() ? 60 : 120) * _chaosK * _animK); // plafond d'icônes (PC 120, mobile 60), réduit par le réglage automatique et par « Animations »
      for (let i = 0; i < N; i++) { if (ex[i] && sumC > capC) ex[i] = capC > 0 ? Math.max(1, Math.floor(ex[i] * capC / sumC)) : 0; ob[i] = ex[i]; ex[i] = 0; } // plus de grappe autour des générateurs : toutes les icônes supplémentaires tournent en anneaux autour du cœur
      c.shadowBlur = sumC > 40 ? 0 : 5; // halo allégé quand il y a beaucoup d'icônes
      const lapMap = {};
      if (owners.length) for (let sl = 0; sl < 3; sl++) { // 3 emplacements de tour du cœur, déclenchés au hasard
          const tt = t + sl * 5.3, ci = Math.floor(tt / PER), cyc = tt % PER; if (cyc >= LAP || rh(ci, sl, 1) > 0.55) continue;
          const g = owners[Math.floor(rh(ci, sl, 2) * owners.length)], k = Math.floor(rh(ci, sl, 3) * ex[g]), key = g * 100 + k;
          if (!lapMap[key]) lapMap[key] = { u: cyc / LAP };
      }
      for (let i = 0; i < N; i++) {
          const extra = ex[i]; if (!extra) continue;
          const a = -Math.PI / 2 + i * TAU / N, ax = CX + Math.cos(a) * R0, ay = CY + Math.sin(a) * R0, ic = GENERATORS_DEF[i].icon;
          // un départ en orbite au hasard par fenêtre de 9 s (au plus une icône du générateur en orbite à la fois)
          const W = 9, wi = Math.floor((t + i * 1.7) / W), wt = (t + i * 1.7) % W, go = rh(i, wi, 4) < 0.65, ok = go ? Math.floor(rh(i, wi, 5) * extra) : -1, st = rh(i, wi, 6) * (W - ORB - 0.5);
          for (let k = 0; k < extra; k++) {
              const ra = a + (k - (extra - 1) / 2) * (extra > 1 ? Math.min(0.62, 3.6 / extra) : 0); // position de repos : éventail côté extérieur
              let ang = ra + Math.sin(t * 0.8 + k + i) * 0.04, x, y;
              const L = lapMap[i * 100 + k];
              if (k === ok && wt >= st && wt < st + ORB) ang = ra + ((wt - st) / ORB) * TAU; // tour complet autour du générateur
              x = ax + Math.cos(ang) * RAD; y = ay + Math.sin(ang) * RAD;
              if (L) {
                  const u = L.u, an = a + u * TAU * 2, rr = RL + 8 * Math.sin(u * 5 * Math.PI);
                  let w = Math.min(1, u / 0.12, (1 - u) / 0.12); w = w * w * (3 - 2 * w);
                  x += (CX + Math.cos(an) * rr - x) * w; y += (CY + Math.sin(an) * rr - y) * w;
              }
              c.fillText(ic, x, y);
          }
      }
      for (let i = 0; i < N; i++) { // icônes en surnombre : elles tournent en anneaux autour du cœur
          for (let k = 0; k < ob[i]; k++) { const ring = (i + k) % 6, dir = ring % 2 ? -1 : 1, a = chaosHash(i, k, 7) * TAU + t * (0.18 + ring * 0.07) * dir, rr = 62 + ring * 15 + Math.sin(t * 1.3 + k + i) * 3;
              c.fillText(GENERATORS_DEF[i].icon, CX + Math.cos(a) * rr, CY + Math.sin(a) * rr * 0.92); } }
      c.restore(); }
    // anneau doré (clic quantique)
    const rs = ringState(), rr = 160 - rs.ph * 105;
    c.save(); c.strokeStyle = rs.aligned ? "#fde047" : "rgba(253,224,71,.4)"; c.lineWidth = rs.aligned ? 5 : 2; c.shadowColor = "#fde047"; c.shadowBlur = rs.aligned ? 18 : 0; c.beginPath(); c.arc(CX, CY, rr, 0, TAU); c.stroke(); c.restore();
    // générateurs (extérieur) et refroidisseurs (intérieur)
    for (let i = 0; i < N; i++) {
        const a = -Math.PI / 2 + i * TAU / N;
        const n = r.genCounts[i];
        if (n > 0) { const s = 8 + Math.min(6, Math.log10(n + 1) * 4); drawGen(c, i, CX + Math.cos(a) * 132, CY + Math.sin(a) * 132, s, t + i, GENERATORS_DEF[i].color); }
        const m = r.coolCounts[i];
        if (m > 0) { const s = 6 + Math.min(4, Math.log10(m + 1) * 3), a2 = a + Math.PI / N; drawCooler(c, i, CX + Math.cos(a2) * 86, CY + Math.sin(a2) * 86, s, t + i, "#7dd3fc"); }
    }
    // artefacts équipés : orbes
    state.equipped.forEach((id, k) => {
        const a = t * (.3 + k * .08) + k * 2.1, rar = ART[id].r, gold = rar === "E" || rar === "M", col = gold ? "#fde047" : "#60a5fa";
        const x = CX + Math.cos(a) * 152, y = CY + Math.sin(a) * 152 * .9;
        c.save(); c.shadowColor = col; c.shadowBlur = 14; c.fillStyle = col; c.beginPath(); c.arc(x, y, 5 + (gold ? 1.5 : 0), 0, TAU); c.fill(); c.restore();
    });
    if (isCrashed()) { c.fillStyle = `rgba(229,49,112,${.12 + .08 * Math.sin(t * 8)})`; c.fillRect(0, 0, 340, 340); }
}
// ---------- Télémétrie ----------
const tele = []; const tc = $("tele-canvas");
function drawTele() {
    const c = tc.getContext("2d"), W = tc.width, Hh = tc.height; c.clearRect(0, 0, W, Hh);
    if (tele.length < 2) return;
    const mx = Math.max(1, ...tele.map(p => p.e)); c.lineWidth = 1.8;
    [["e", "#22d3ee", mx], ["t", "#ff8906", 100]].forEach(([k, col, m]) => {
        c.strokeStyle = col; c.beginPath(); tele.forEach((p, i) => { const x = i / 59 * W, y = Hh - 4 - (p[k] / m) * (Hh - 10); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
    });
    c.fillStyle = "#94a1b2"; c.font = "10px sans-serif"; c.fillText(tr("⚡ prod/s (cyan) • 🌡 temp. (orange) — 60 s"), 6, 11);
}

// ======================= BOUCLE DE JEU =======================
let lastAct = Date.now(), wasIdle = false;
["mousemove", "mousedown", "keydown", "touchstart", "click", "wheel"].forEach(ev => document.addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true }));
document.addEventListener("visibilitychange", () => { if (!document.hidden) lastAct = Date.now(); });
let lastTick = Date.now(), accTele = 0, accSave = 0, accSlow = 0, autoAcc = 0, cnt = { exact: 0, edge: 0, cryo: 0, plasma: 0 }, expNotified = {}, glitchT = 20;
const rnd = (a, b) => a + Math.random() * (b - a);
let _gfx = 0;
function ghostFx() { // clic fantôme : effet visuel dans le cœur, sans son (uniquement sur la page Complexe)
    if (curPage !== "general") return;
    const nw = Date.now(); if (nw - _gfx < 450) return; _gfx = nw;
    const a = $("factory-click-area"); if (!a) return; const b = a.getBoundingClientRect();
    spawnFloatText(b.left + b.width / 2 - 10 + (Math.random() - .5) * 40, b.top + b.height / 2 - 10, "👻 +" + fmt(getEPC() * ap(43)), "#c4b5fd");
}
function gameTick() {
    const nw = Date.now(); let real = (nw - lastTick) / 1000; lastTick = nw;
    if (npOpen()) return; // pause complète pendant le popup (lastTick est déjà mis à jour)
    if (state.oscEvt === 1) { shiftTimers(real * 1000); oscEvtUI(); if (curPage === "osc" && oscUnlocked()) drawOsc(); return; } // pause complète tant que la transmission de la Singularité 8 n'est pas résolue
    oscEvtCheck();
    if (real > 20) { showAway(nw - real * 1000); if (real > 180) { state.artNext = state.stats.playTime + 1500; wasIdle = false; } lastAct = nw; return; }
    const r = state.run, ts = (nw < buffs.timeX.end ? buffs.timeX.f : 1) * (hasArt(31) ? 1.1 : 1), dt = real * ts;
    state.stats.playTime += real; r.time += dt;
    if (state.tutorialDone && !(state.tutoSeen && state.tutoSeen.comfort)) discoverTuto("comfort");
    if (state.tutorialDone && state.stats.playTime >= 600) ["anim", "access", "mystery", "lang"].forEach(id => discoverTuto(id));
    if (state.tutorialDone && state.genesis >= 1 && state.endSeen !== 1 && !anyModal()) discoverTuto("chall");
    if (state.tutorialDone && tabVisible("laws") && !anyModal()) discoverTuto("laws");
    if (!treeFound() && state.tutorialDone && state.stats.playTime >= 600 && (state.stats.clicks >= 250 || totS() > 0)) discoverTree(totS() > 0);
    if (!r.energy && r.energy !== 0) r.energy = 0;
    // production
    const eps = getTotalEPS(); addEnergy(eps * dt);
    if (nw < buffs.vortexEnd) { const dur = 12 * malusScale(); r.energy *= Math.pow(0.90, dt / dur); }
    // chaleur
    if (hasArt(53)) r.temp = thermoStep(dt, r.temp);
    else { const heat = totalHeat(), cool = coolersPower() + (r.temp > tempFloor() ? naturalCool() : 0);
    r.temp = clamp(r.temp + (heat - cool) * dt, tempFloor(), 100); }
    { const zz = zone(); r.zoneT = (zz === "plasma") ? (r.zoneT || 0) + real : 0; }
    const thr = shockThr();
    if (nw < r.shieldEnd) r.temp = Math.min(r.temp, Math.min(99, thr - 0.01));
    else if (r.temp >= thr - 0.2 && nw >= r.shockEnd && !document.querySelector(".mg-box")) {
        if (hasArt(35) && r.shieldReady) { r.shieldReady = false; r.shieldEnd = nw + 15000; r.temp = Math.min(r.temp, 98.5); toast("🧲 Bouclier Magnétique activé (15 s)"); }
        else triggerShock();
    }
    // usure
    r.decay = clamp(r.decay + wearRate() * dt, 0, 0.8);
    if (hasArt(26) && r.temp < 30) r.decay = Math.max(0, r.decay - 0.005 * dt);
    // artefacts actifs
    if (hasArt(43)) { autoAcc += dt * 1; while (autoAcc >= 1) { autoAcc -= 1; addEnergy(getEPC() * ap(43)); pulseAmt = 1; ghostFx(); } }
    if (hasArt(29)) { r.pulseT += dt; if (r.pulseT >= 30) { r.pulseT = 0; const g = eps * 5 * ap(29); addEnergy(g); spawnFloatText(window.innerWidth / 2 - 60, 140, `🌀 Impulsion +${fmt(g)} ⚡`, "#9d7ff7"); } }
    if (hasArt(38)) { r.evoT += dt; if (r.evoT >= 60) { r.evoT = 0; const i = [...Array(N).keys()].find(k => genUnlocked(k)) || 0; r.genCounts[i]++; _ec.t = -1; toast("🧬 Matrice d'Auto-Évolution : +1 niveau gratuit"); } }
    if (r.talents.autocool && r.temp >= 75 && !isCrashed()) doCool(true);
    if (r.talents.automaint && effNow() < 0.7) doMaint(true);
    const active = !document.hidden && nw - lastAct < 180000;
    npCheck(real, active);
    // événements (un seul à la fois, cooldown ≥ 2 min pour les malus)
    r.nextMalus -= dt; r.nextBoon -= dt; r.nextDilemma -= dt;
    if (r.nextMalus <= 0 && r.time > 180 && active && !eventLock()) { fireMalus(); r.nextMalus = rnd(130, 300); r.nextBoon = Math.max(r.nextBoon, 20); }
    else if (r.nextBoon <= 0 && active && !eventLock()) { fireBoon(); r.nextBoon = rnd(200, 400) / ((hasArt(45) ? 2 : 1) * (1 + lin(0.02, 0.015, lvl("anomalyChance")))); }
    else if (r.nextDilemma <= 0 && r.time > 420 && active && !eventLock()) { openDilemma(); r.nextDilemma = rnd(600, 1000); r.nextMalus = Math.max(r.nextMalus, 60); }
    // oscilloscope : 20 s pour trouver la fréquence
    if (osc.start && nw - osc.start > oscLimit()) oscFail();
    // artefact aléatoire (cooldown 25 min de jeu entre deux apparitions)
    if (!active) { wasIdle = true; }
    else if (wasIdle) { wasIdle = false; state.artNext = state.stats.playTime + 1500; }
    if (active && state.stats.playTime >= state.artNext && Math.random() < real / 1200) { state.artNext = state.stats.playTime + 1500; artifactFind("une fluctuation du Complexe"); }
    // ghost / pic
    r.peak = Math.max(r.peak, r.energy);
    if (!state.singTab && r.peak >= 1e5) state.singTab = true;
    while (r.track.length <= Math.floor(r.time / 5)) r.track.push(r.peak);
    // fragments & EVA contextuels
    cnt.exact = r.temp >= 50 && r.temp < 51 ? cnt.exact + dt : 0; if (cnt.exact >= 10) unlockFrag("f_exact");
    cnt.edge = r.temp > 95 && nw >= r.shockEnd ? cnt.edge + dt : 0; if (cnt.edge >= 30) unlockFrag("f_edge");
    cnt.cryo = r.temp <= 35 ? cnt.cryo + dt : 0; if (cnt.cryo >= 300) unlockFrag("f_cryo");
    cnt.plasma = zone() === "plasma" && nw >= r.shockEnd ? cnt.plasma + dt : 0; if (cnt.plasma >= 60) unlockFrag("f_plasma");
    if (r.energy >= 1e6 && r.resBought === 0) unlockFrag("f_raw");
    if (r.temp >= 88 && !eventLock()) { const tx = eva("heat"); if (tx) evaPrompt(tx, "❄️ Refroidir", () => doCool(false)); }
    if (cnt.cryo > 90) eva("cryo");
    if (canPrestige() && !r.readyShown) { r.readyShown = true; eva("ready", true); toast("🌀 Singularité disponible !"); sfx("ach"); if (curPage !== "sing") $("sing-pop").style.display = "flex"; }
    // lents (1 s)
    accSlow += real; accTele += real;
    if (accSlow >= 1) {
        accSlow = 0; checkAch();
        LOGS.forEach(l => { if (r.peak >= l[1]) logOnce(l[0], l[2]); });
        LOGS_SING.forEach(l => { if (totS() >= l[1]) logOnce(l[0], l[2]); });
        EXPEDITIONS.forEach(e => { const x = state.expeditions[e.id]; if (x && x.end <= nw && !expNotified[e.id]) { expNotified[e.id] = 1; toast(x.ok === false ? `${e.icon} ${e.n} : signal perdu…` : `${e.icon} ${e.n} : la sonde est de retour !`); eva("exp"); if (curPage === "forge") renderForge(); } if (!x) delete expNotified[e.id]; });
        tele.push({ e: eps, t: r.temp }); if (tele.length > 60) tele.shift(); drawTele();
        if (totS() >= 3) { glitchT -= 1; if (glitchT <= 0) { glitchUntil = nw + 1500; glitchT = rnd(15, 40); } }
        }
    accSave += real; if (accSave >= 10) { accSave = 0; saveGame(); }
    updateUI();
}

// ======================= ENTRÉES =======================
function doPulse(x, y) {
    if (state.oscEvt === 1) return;
    const res = manualClick(x, y); if (!res) return;
    pulseAmt = 1; if (res.ring) ringFlash = 1; $("factory-hint").style.opacity = 0; _ec.t = -1; updateUI();
}
$("factory-click-area").addEventListener("click", e => doPulse(e.clientX, e.clientY));
const anyModal = () => ["stats-modal", "prestige-modal", "scar-modal", "relic-modal", "dilemma-modal", "genesis-modal", "settings-modal", "end-modal", "away-modal", "replace-modal", "nopress-modal", "kinawarn-modal", "oscevt-modal"].some(modalOpen) || $("tutorial-overlay").style.display === "flex";
const heldKeys = new Set();
document.addEventListener("keyup", e => heldKeys.delete(e.code));
document.addEventListener("keydown", e => {
    if (e.repeat || heldKeys.has(e.code)) return;
    const tg = e.target && e.target.tagName; if (tg === "INPUT" || tg === "SELECT" || tg === "TEXTAREA") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (anyModal()) return;
    heldKeys.add(e.code);
    const rect = $("factory-click-area").getBoundingClientRect();
    if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); if (curPage === "general") doPulse(rect.left + rect.width / 2, rect.top + rect.height / 2); }
    else {
        const k = e.key || "", lk = k.length === 1 ? k.toLowerCase() : k, AZ = "&é\"'(-è_çà";
        if (lk === "r") doCool(false);
        else if (lk === "m") doMaint(false);
        else {
            let idx = -1, cool = false;
            if (k.length === 1 && AZ.indexOf(k) >= 0) idx = AZ.indexOf(k);                 // AZERTY : & é " ' ( - è _ ç à
            else if (/^\d$/.test(k)) { idx = (+k + 9) % 10; cool = e.shiftKey; }              // Maj + & é " … => "1".."0" (AZERTY) ou pavé numérique
            else if (/^Digit\d$/.test(e.code) && e.shiftKey) { idx = (+e.code.slice(-1) + 9) % 10; cool = true; } // QWERTY Maj + chiffre
            if (idx >= 0) { if (cool) { if (coolUnlocked(idx)) buyCooler(idx); } else if (genUnlocked(idx)) buyGenerator(idx); }
        }
    }
});
$("mb-cool").addEventListener("click", () => doCool(false));
$("mb-maint").addEventListener("click", () => doMaint(false));
window.addEventListener("beforeunload", () => saveGame());
document.addEventListener("visibilitychange", () => { if (document.hidden) saveGame(); });

// ======================= DÉMARRAGE =======================
(function init() {
    const loaded = loadGame(); const sv = state.savedAt;
    if (!loaded) { state = freshState(); invalidatePerm(); }
    syncVol();
    buildLists(); applyTheme(); renderLog(); setTab("general");
    if (!state.logs.length) { logMsg(LOGS[0][2]); logOnce("s1", ""); state.logIds.s1 = 1; }
    syncModeBtns();
    lastTick = Date.now(); updateUI(); updateModeDim();
    if (!state.tutorialDone) startTuto("intro"); else showAway(sv);
    try { document.addEventListener("pointerdown", function once() { document.removeEventListener("pointerdown", once); if (screen.orientation && screen.orientation.lock && window.innerWidth < 900) screen.orientation.lock("portrait").catch(() => {}); }); } catch (e) {}
    setInterval(gameTick, 100);
    setInterval(updateModeDim, 1000);
    (function loop(ts) {
        const fps = _animK <= 0 ? 600 : state.settings.eco ? 100 : 33 + (1 - _animK) * 90;
        if (!document.hidden && ts - lastDraw > fps) { lastDraw = ts; renderFactory(ts); }
        requestAnimationFrame(loop);
    })(0);
    window.addEventListener("resize", hideTip);
})();
$("replace-cancel").addEventListener("click", () => { $("replace-modal").style.display = "none"; });

// verrouillage en portrait (fonctionne en plein écran / appli installée ; sinon l'écran d'invite s'affiche)
const lockPortrait = () => { try { const o = screen.orientation; if (o && o.lock) o.lock("portrait").catch(() => {}); } catch (e) {} };
lockPortrait(); document.addEventListener("touchstart", lockPortrait, { once: true, passive: true });

/* ===== mode admin caché : Ctrl gauche + Alt + K + I + N + A (touches maintenues ensemble) ===== */
(function () {
    const held = new Set();
    const letter = e => (e.key && e.key.length === 1 ? e.key.toLowerCase() : "");
    document.addEventListener("keydown", e => {
        const l = letter(e); if (l) held.add(l);
        if (e.ctrlKey && e.altKey && ["k", "i", "n", "a"].every(x => held.has(x))) { e.preventDefault(); held.clear(); toggleAdmin(); }
    }, true);
    document.addEventListener("keyup", e => { const l = letter(e); if (l) held.delete(l); if (!e.ctrlKey || !e.altKey) held.clear(); }, true);
    window.addEventListener("blur", () => held.clear());
    const G = (title, list) => ({ title, list });
    const ACTS = [
        G("🏭 Complexe", [
            ["⚡ Énergie ×1 000", () => { state.run.energy = Math.max(1, state.run.energy) * 1000; }],
            ["⚡ +1 Md d'énergie", () => { state.run.energy += 1e9; }],
            ["🏭 +100 de chaque générateur", () => { state.run.genCounts = state.run.genCounts.map(n => n + 100); state.run.genBought = (state.run.genBought || 0) + 100 * N; }],
            ["❄️ +100 de chaque refroidisseur", () => { state.run.coolCounts = state.run.coolCounts.map(n => n + 100); }],
            ["🌡️ Température à 0 %", () => { state.run.temp = 0; }],
            ["🛡️ Retirer l'usure", () => { state.run.decay = 0; state.run.shockEnd = 0; }],
        ]),
        G("🔬 Recherches", [
            ["🔬 Toutes les recherches au maximum", () => { RESEARCH_DEF.forEach(r => { state.run.researchLevels[r.id] = researchMax(r); }); }],
            ["🔬 +1 niveau à chaque recherche", () => { RESEARCH_DEF.forEach(r => { state.run.researchLevels[r.id] = Math.min(researchMax(r), (state.run.researchLevels[r.id] || 0) + 1); }); }],
        ]),
        G("🌳 Matrice de l'Architecte", [
            ["🌳 Tous les talents", () => { TALENTS.forEach(t => { if (t.perm) state.permTalents[t.id] = 1; else state.run.talents[t.id] = true; }); }],
        ]),
        G("🌀 Singularité & Genèse", [
            ["🌀 Singularité +1", () => { state.singularities++; state.stats.singularities++; }],
            ["🌀 Singularité −1", () => { state.singularities = Math.max(0, state.singularities - 1); state.stats.singularities = Math.max(0, state.stats.singularities - 1); }],
            ["🌱 +100 Graines d'Univers", () => { state.seeds += 100; }],
            ["🌱 Toutes les lois de l'univers", () => { LAWS.forEach(l => { state.laws[l.id] = 1; }); }],
            ["🏆 Tous les succès", () => { ACHS.forEach(a => { if (!state.achievements[a.id]) { state.achievements[a.id] = true; noteUnlock(`🏆 Succès : ${a.n}`); } }); }],
        ]),
        G("〰️ Oscilloscope", [
            ["〰️ Toutes les fréquences décodées", () => { FREQS.forEach(f => { if (!state.freqs[f.id]) { state.freqs[f.id] = 1; noteUnlock(`〰️ Fréquence : ${f.n}`); } }); }],
        ]),
        G("🛰️ Expéditions", [
            ["🌑 +100 Matière Noire", () => { state.darkMatter += 100; }],
            ["🛰️ Terminer l'expédition en cours", () => { for (const id in state.expeditions) { const x = state.expeditions[id], d = Date.now(); x.end = d - 1000; x.start = d - 2000; } }],
            ["🛰️ Annuler l'expédition en cours", () => { state.expeditions = {}; }],
            ["🌡️ Thermostat d'Aris : donner / retirer", () => { if (state.artifacts[53]) delete state.artifacts[53]; else gainArtifact(53, true); }],
        ]),
        G("📖 Codex & Archives", [
            ["🔮 Tous les artefacts", () => { ARTIFACTS.forEach(a => { if (!state.artifacts[a.id]) gainArtifact(a.id, false); }); }],
            ["🔮 +1 exemplaire de chaque artefact (doublons)", () => { ARTIFACTS.filter(a => !a.unique).forEach(a => gainArtifact(a.id, false)); }],
            ["📖 Tous les fragments de Thorne", () => { FRAGMENTS.forEach(f => unlockFrag(f.id)); }],
        ]),
    ];
    function toggleAdmin() {
        let m = document.getElementById("admin-modal");
        if (m) { m.remove(); return; }
        m = document.createElement("div"); m.id = "admin-modal"; m.className = "modal"; m.style.display = "flex";
        m.innerHTML = `<div class="modal-card"><h3><span>🛠️ Mode admin</span><button class="btn" id="admin-x">✕</button></h3><div id="admin-btns"></div><p class="muted" style="font-size:.78rem;margin-top:10px">Ctrl + Alt + K + I + N + A pour fermer.</p></div>`;
        document.body.appendChild(m);
        const box = m.querySelector("#admin-btns");
        ACTS.forEach(g => {
            const h = document.createElement("h4"); h.textContent = g.title; h.style.cssText = "margin:12px 0 6px;color:var(--text-main)"; box.appendChild(h);
            const grid = document.createElement("div"); grid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:8px"; box.appendChild(grid);
            g.list.forEach(([n, f]) => { const b = document.createElement("button"); b.className = "btn"; b.textContent = n; b.onclick = () => { try { f(); invalidatePerm(); } catch (er) { console.error(er); } _ec.t = -1; updateUI(); if (curPage === "forge") renderForge(); else if (curPage === "codex") renderCodex(); else if (curPage === "tree") renderTree(); else if (curPage === "osc") renderOsc(); else if (curPage === "laws") renderLaws(); else if (curPage === "archives") renderArchives(); saveGame(); toast("🛠️ " + n); }; grid.appendChild(b); });
        });
        m.querySelector("#admin-x").onclick = () => m.remove();
        m.addEventListener("click", e => { if (e.target === m) m.remove(); });
    }
})();
