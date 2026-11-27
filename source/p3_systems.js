// ======================= AUDIO =======================
let AC = null;
function tone(f, d, type = "sine", v = 0.05, to = null, delay = 0) {
    const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    v = Math.max(0.0002, v * (typeof state.volume === "number" ? state.volume : 1)); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
}
let combo = 0, lastClickAt = 0;
const SFX = {
    click: () => tone(520 * Math.pow(1.06, combo), .06, "triangle", .05, 800 * Math.pow(1.06, combo)),
    crit: () => { tone(700, .08, "square", .04, 1400); tone(1400, .12, "triangle", .04, 2000, .06); },
    buy: () => { tone(440, .08, "triangle", .05); tone(660, .1, "triangle", .05, null, .07); },
    err: () => tone(160, .15, "sawtooth", .04, 90),
    alert: () => { tone(880, .1, "square", .04); tone(880, .1, "square", .04, null, .18); },
    crash: () => { tone(220, .9, "sawtooth", .09, 35); tone(90, 1, "square", .06, 30); },
    cool: () => tone(1200, .4, "sine", .05, 300),
    anom: () => [500, 650, 800, 1000].forEach((f, i) => tone(f, .12, "sine", .05, null, i * .06)),
    neut: () => tone(300, .15, "square", .05, 900),
    ach: () => [660, 830, 990].forEach((f, i) => tone(f, .18, "triangle", .06, null, i * .1)),
    prest: () => tone(100, 1.2, "sawtooth", .07, 1600),
    ring: () => { tone(988, .09, "sine", .05); tone(1480, .14, "sine", .05, null, .07); }
};
function sfx(k) {
    if (state.muted || state.volume === 0) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); SFX[k](); } catch (e) {}
}

// ======================= MESSAGES, TOASTS =======================
function toast(msg, cls = "") {
    const t = document.createElement("div");
    t.className = "toast " + cls; t.innerText = msg;
    const box = document.getElementById("toasts"); box.appendChild(t);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => t.remove(), 4200);
}
function spawnFloatText(x, y, text, color = "#2cb67d") {
    if (_animK < 1 && Math.random() > _animK) return;
    const el = document.createElement("div");
    el.className = "float-text"; el.style.left = clamp(x, 10, window.innerWidth - 150) + "px"; el.style.top = y + "px";
    el.style.color = color; el.innerText = text; document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
}
function noteUnlock(t) { state.unlocks.push(t); if (state.unlocks.length > 30) state.unlocks.shift(); if (typeof renderUnlocks === "function") renderUnlocks(); }
function logMsg(t) { state.logs.push(t); if (state.logs.length > 40) state.logs.shift(); renderLog(); }
function logOnce(id, t) { if (state.logIds[id]) return; state.logIds[id] = 1; if (t) { logMsg(t); lorePop(t); } }
function lorePop(txt, title) {
    let box = document.getElementById("lore-pops");
    if (!box) { box = document.createElement("div"); box.id = "lore-pops"; document.body.appendChild(box); }
    const d = document.createElement("div"); d.className = "lore-pop";
    d.innerHTML = `<b>📜 ${title || "Nouvelle entrée du journal"}</b><span></span>`; d.lastChild.innerText = txt;
    d.onclick = () => d.remove(); box.appendChild(d);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => d.remove(), 12000); sfx("neut");
}
let evaBubbleTmr = null;
const kinaImgSrc = () => state.freqs && state.freqs.kina ? KINA_DOG : KINA_AV0;
// place la bulle de K.I.N.A. à hauteur du cœur (centrée sur la zone du cœur, ou en haut de l'écran si le cœur n'est pas visible)
function placeNearCore(el) {
    const a = document.getElementById("factory-click-area"), vw = window.innerWidth, vh = window.innerHeight, w = Math.min(340, vw - 24);
    el.style.width = w + "px"; el.style.maxWidth = ""; el.style.right = "auto"; el.style.bottom = "auto";
    let left = vw / 2 - w / 2, top = 80;
    if (a) { const r = a.getBoundingClientRect(); left = r.left + r.width / 2 - w / 2; if (r.bottom > 120 && r.top < vh - 120) top = r.top + Math.min(70, r.height * 0.18); }
    el.style.left = Math.max(12, Math.min(left, vw - w - 12)) + "px";
    el.style.top = Math.max(64, Math.min(top, vh - el.offsetHeight - 12)) + "px";
}
// carte de boost : posée À CÔTÉ du cœur (à droite, sinon à gauche, sinon dessous, sinon dessus), jamais dessus
function placeBesideCore(el) {
    const a = document.getElementById("factory-click-area"), vw = window.innerWidth, vh = window.innerHeight, w = Math.min(340, vw - 24);
    el.style.width = w + "px"; el.style.maxWidth = ""; el.style.right = "auto"; el.style.bottom = "auto";
    const h = el.offsetHeight, gap = 12, cl = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
    let left = 12, top = 80;
    if (a) {
        const r = a.getBoundingClientRect();
        if (r.right + gap + w <= vw - 12) { left = r.right + gap; top = cl(r.top, 64, vh - h - 12); }
        else if (r.left - gap - w >= 12) { left = r.left - gap - w; top = cl(r.top, 64, vh - h - 12); }
        else if (r.bottom + gap + h <= vh - 12) { left = cl(r.left + r.width / 2 - w / 2, 12, vw - w - 12); top = r.bottom + gap; }
        else if (r.top - gap - h >= 64) { left = cl(r.left + r.width / 2 - w / 2, 12, vw - w - 12); top = r.top - gap - h; }
        else { left = cl(vw - w - 12, 12, vw - w - 12); top = Math.max(64, vh - h - 12); } // pas la place : coin de l'écran
    }
    el.style.left = cl(left, 12, Math.max(12, vw - w - 12)) + "px"; el.style.top = cl(top, 64, Math.max(64, vh - h - 12)) + "px"; // toujours entièrement visible
}
function evaBubble(txt) {
    let b = document.getElementById("eva-bubble");
    if (!b) { b = document.createElement("div"); b.id = "eva-bubble"; document.body.appendChild(b); b.onclick = () => { b.style.display = "none"; }; }
    b.innerHTML = `<img class="kina-img${state.freqs && state.freqs.kina ? " dog" : ""}" src="${kinaImgSrc()}" alt=""><div><b>K.I.N.A. — ${EVA_TONES[evaTone()]}</b><span></span></div>`; b.querySelector("span").innerText = txt; b.style.display = "flex";
    placeNearCore(b);
    clearTimeout(evaBubbleTmr); evaBubbleTmr = setTimeout(() => b.style.display = "none", 15000);
}
const evaTone = () => totS() >= 4 ? 2 : totS() >= 1 ? 1 : 0;
const evaCD = {}; let evaGlobal = 0;
function eva(key, force) {
    const nw = Date.now();
    if (!force && (nw < evaGlobal || nw < (evaCD[key] || 0))) return null;
    evaGlobal = nw + 15000; evaCD[key] = nw + (key === "heat" ? 240000 : 90000);
    const txt = EVA[key][evaTone()];
    logMsg(`[K.I.N.A.] ${txt}`); evaBubble(txt);
    return txt;
}
let evaOpen = false;
function evaPrompt(txt, yesLabel, yesFn) {
    const c = document.getElementById("eva-card"), bb = document.getElementById("eva-bubble"); if (bb) bb.style.display = "none";
    document.getElementById("eva-text").innerText = txt;
    document.getElementById("eva-tone").innerText = "K.I.N.A. — " + EVA_TONES[evaTone()];
    document.getElementById("eva-yes").innerText = yesLabel;
    document.getElementById("eva-yes").onclick = () => { yesFn(); close(); };
    document.getElementById("eva-no").onclick = () => close();
    const im = document.getElementById("eva-img"); im.src = kinaImgSrc(); im.className = "kina-img" + (state.freqs && state.freqs.kina ? " dog" : "");
    c.style.display = "block"; placeBesideCore(c); evaOpen = true; sfx("alert");
    function close() { c.style.display = "none"; evaOpen = false; } // reste affichée tant qu'on n'a pas cliqué
}

// ======================= SUCCÈS & FRAGMENTS =======================
const ACHS = [
    { id: "c100", n: "Premier contact", d: "100 clics", f: () => state.stats.clicks >= 100 },
    { id: "c2000", n: "Doigts de plasma", d: "2 000 clics", f: () => state.stats.clicks >= 2000 },
    { id: "e1m", n: "Millionnaire quantique", d: "1 M ⚡ produits au total", f: () => state.stats.totalEnergy >= 1e6 },
    { id: "e1b", n: "Milliardaire stellaire", d: "1 B ⚡ produits au total", f: () => state.stats.totalEnergy >= 1e9 },
    { id: "g40", n: "Usine en chaîne", d: "40 générateurs simultanés", f: () => totalGens() >= 40 },
    { id: "c20", n: "Climatisation", d: "20 refroidisseurs simultanés", f: () => totalCoolers() >= 20 },
    { id: "shock", n: "Houston, problème", d: "Subir un Choc Thermique", f: () => state.stats.shocks >= 1 },
    { id: "surv", n: "Survivant", d: "Traverser 5 événements malus", f: () => state.stats.survived >= 5 },
    { id: "maint", n: "Mécano de l'espace", d: "5 maintenances", f: () => state.stats.maintenances >= 5 },
    { id: "tree", n: "Arbre complet", d: "Débloquer les 12 générateurs", f: () => GENERATORS_DEF.every((g, i) => genUnlocked(i)) },
    { id: "shiny", n: "Éclat doré", d: "Capter une fluctuation shiny", f: () => state.stats.shinies >= 1 },
    { id: "s1", n: "Singularité", d: "Première Singularité", f: () => totS() >= 1 },
    { id: "s3", n: "Maître du vide", d: "3 Singularités", f: () => totS() >= 3 },
    { id: "art", n: "Collectionneur", d: "Découvrir 10 artefacts", f: () => Object.keys(state.discovered).filter(i => !ART[i].unique).length >= 10 },
    { id: "art_c", n: "Premier Éclat", d: "Produire 100 k ⚡ au total", art: "C", f: () => state.stats.totalEnergy >= 1e5 },
    { id: "art_r", n: "Maître de la Stabilisation", d: "Réussir 3 stabilisations thermiques parfaites", art: "R", f: () => state.stats.valves >= 3 },
    { id: "art_e", n: "Oreille Absolue", d: "Décoder 3 fréquences à l'Oscilloscope", art: "E", f: () => Object.keys(state.freqs).length >= 3 },
    { id: "art_m", n: "Architecte Suprême", d: "Accomplir 5 Singularités", art: "M", f: () => totS() >= 5 },
    { id: "sec", n: "Archiviste", d: "Débloquer 5 fragments de Thorne", f: () => Object.keys(state.fragments).length >= 5 },
    { id: "c10k", n: "Doigts de fer", d: "10 000 clics", f: () => state.stats.clicks >= 1e4 },
    { id: "c50k", n: "Tendinite quantique", d: "50 000 clics", f: () => state.stats.clicks >= 5e4 },
    { id: "e1t", n: "Fortune des étoiles", d: "1 T ⚡ produits au total", f: () => state.stats.totalEnergy >= 1e12 },
    { id: "e1q", n: "Économie galactique", d: "1 000 T ⚡ produits au total", f: () => state.stats.totalEnergy >= 1e15 },
    { id: "g100", n: "Armée du Complexe", d: "100 générateurs simultanés", f: () => totalGens() >= 100 },
    { id: "c60", n: "Hiver permanent", d: "60 refroidisseurs simultanés", f: () => totalCoolers() >= 60 },
    { id: "boon20", n: "Béni des astres", d: "Profiter de 20 événements bénéfiques", f: () => state.stats.boons >= 20 },
    { id: "surv25", n: "Increvable", d: "Traverser 25 événements malus", f: () => state.stats.survived >= 25 },
    { id: "maint25", n: "Atelier ambulant", d: "25 maintenances", f: () => state.stats.maintenances >= 25 },
    { id: "shiny10", n: "Chasseur d'éclats", d: "Capter 10 fluctuations shiny", f: () => state.stats.shinies >= 10 },
    { id: "dil20", n: "Conseiller de K.I.N.A.", d: "Trancher 20 dilemmes", tool: () => state.stats.dilemmas >= 1, f: () => state.stats.dilemmas >= 20 },
    { id: "shock5", n: "Habitué des chocs", d: "Subir 5 Chocs Thermiques", tool: () => state.stats.shocks >= 1, f: () => state.stats.shocks >= 5 },
    { id: "valv10", n: "Mains d'acier", d: "Réussir 10 stabilisations parfaites", tool: () => state.stats.shocks >= 1, f: () => state.stats.valves >= 10 },
    { id: "exp10", n: "Explorateur du vide", d: "Lancer 10 expéditions", tool: () => tabVisible("forge"), f: () => state.stats.expeditions >= 10 },
    { id: "c100k", n: "Légende du clic", d: "100 000 clics", tool: () => state.stats.clicks >= 1e4, f: () => state.stats.clicks >= 1e5 },
    { id: "art25", n: "Conservateur", d: "Découvrir 25 artefacts", tool: () => Object.keys(state.discovered).length >= 5, f: () => Object.keys(state.discovered).filter(i => !ART[i].unique).length >= 25 },
    { id: "boon50", n: "Pluie d'étoiles", d: "Profiter de 50 événements bénéfiques", tool: () => state.stats.boons >= 5, f: () => state.stats.boons >= 50 },
    { id: "frq6", n: "Chef d'orchestre", d: "Décoder 6 fréquences", tool: () => tabVisible("osc"), f: () => Object.keys(state.freqs).length >= 6 },
    { id: "s10", n: "Dix cicatrices", d: "Accomplir 10 Singularités", tool: () => totS() >= 1, f: () => totS() >= 10 },
    { id: "s25", n: "Cycle sans fin", d: "Accomplir 25 Singularités", tool: () => totS() >= 1, f: () => totS() >= 25 },
    { id: "h10", n: "Veilleur du Cœur", d: "Cumuler 10 heures de jeu", f: () => state.stats.playTime >= 36000 },
    { id: "h30", n: "Gardien du Complexe", d: "Cumuler 30 heures de jeu", f: () => state.stats.playTime >= 108000 },
    { id: "frag12", n: "Bibliothécaire", d: "Débloquer 12 fragments de Thorne", f: () => Object.keys(state.fragments).length >= 12 },
    { id: "chal1", n: "Épreuve du feu", d: "Relever un défi de Genèse", tool: () => state.genesis >= 1, f: () => Object.keys(state.chDone).length >= 1 },
    { id: "chal3", n: "Maître des défis", d: "Relever les trois défis de Genèse", tool: () => state.genesis >= 1, f: () => CHALLENGES.every(c => state.chDone[c.id]) },
    { id: "gen3", n: "Architecte des mondes", d: "Accomplir 3 Genèses", tool: () => state.genesis >= 1, f: () => state.genesis >= 3 },
    { id: "ending", n: "Merci d'avoir fini", d: "Voir la vraie fin", tool: () => state.genesis >= 1, f: () => state.endSeen >= 1 },
    { id: "fragall", n: "Mémoire de Thorne", d: "Débloquer tous les fragments de Thorne", f: () => FRAGMENTS.every(x => state.fragments[x.id]) }
];
function checkAch() {
    if (achCount() >= 15) unlockFrag("f_ach");
    if (mileCount() >= 5) unlockFrag("f_mile");
    if (totS() >= 10) unlockFrag("f_s10");
    if (state.stats.playTime >= 36000) unlockFrag("f_vigil");
    ACHS.forEach(a => {
        if (!state.achievements[a.id] && a.f()) {
            state.achievements[a.id] = true; noteUnlock(`🏆 Succès : ${a.n}`); sfx("ach"); toast(`🏆 Succès : ${a.n} (+3 % prod${a.art ? " + artefact" : ""})`); evaAch = true;
            if (a.art) artifactFind("le succès « " + a.n + " »", [a.art], [1]);
        }
    });
}
let evaAch = false;
function unlockFrag(id) {
    if (state.fragments[id]) return;
    state.fragments[id] = 1; sfx("ach");
    const f = FRAGMENTS.find(x => x.id === id); noteUnlock(`📖 Fragment : ${f.n}`);
    toast(`📖 Fragment de Thorne : ${f.n}`); logMsg("[ARCHIVE SECRÈTE] " + f.t); lorePop(f.t, "Fragment de Thorne : " + f.n);
    if (codexOpen()) renderCodex();
}
const addEnergy = n => { state.run.energy += n; state.stats.totalEnergy += n; };
const ps = sec => Math.max(getTotalEPS() * sec, 100 * singMult());

// ======================= ACTIONS DU RÉACTEUR =======================
function coolCost() {
    const r = state.run;
    if (Date.now() < buffs.freeCoolEnd) return 0; // événement « Boucliers » : refroidissement gratuit
    return Math.floor(r.energy * (0.05 + (hasArt(39) ? 0.05 : 0)) * (r.talents.eco ? 0.6 : 1) * (1 - 0.15 * ap(7)) * (1 + 0.15 * ap(21))) + 10;
}
function maintCost() {
    const r = state.run, coil = Math.min(0.3, 0.001 * r.coil * ap(11));
    return Math.floor(r.energy * 0.08 * (r.talents.eco ? 0.6 : 1) * (1 + sc("fragile", 0.25)) * (1 - coil)) + 10;
}
function doCool(auto) {
    const r = state.run, c = coolCost();
    if (r.energy < c) { if (!auto) { sfx("err"); toast("❄️ Énergie insuffisante pour refroidir.", "bad"); } return false; }
    r.energy -= c;
    r.temp = Math.max(tempFloor(), r.temp - 35 * (1 + 0.35 * ap(21)) * (1 - sc("inertia", 0.20)));
    state.stats.cooldowns++; r.coolUses++;
    if (hasArt(39)) buffs.sacEnd = Date.now() + 20000;
    sfx("cool"); _ec.t = -1; updateUI(); return true;
}
function doMaint(auto) {
    const r = state.run, c = maintCost();
    if (r.energy < c || r.decay <= 0) { if (!auto) { sfx("err"); toast(r.decay <= 0 ? "🔧 Aucune usure à réparer pour l'instant." : "🔧 Énergie insuffisante pour la maintenance.", "bad"); } return false; }
    if (r.decay > 0.5) unlockFrag("f_worn");
    r.energy -= c; r.decay = 0; r.coil = 0; state.stats.maintenances++;
    if (hasArt(35)) r.shieldReady = true;
    sfx("cool"); _ec.t = -1; updateUI(); return true;
}

// ---- Choc thermique + soupapes ----
function triggerShock() {
    const r = state.run; r.temp = 100;
    unlockFrag("f_shock"); sfx("crash"); eva("shock", true);
    (Math.random() < 0.5 ? steamGame : pipeGame)();
}
// grade : "ok" (aucun malus), "half" (malus ÷2), "fail" (malus complet)
function shockResolve(grade, detail, kind) {
    detail = detail ? detail + " — " : "";
    const r = state.run, nw = Date.now(), f = grade === "ok" ? 0 : grade === "half" ? 0.5 : 1;
    const lost = r.energy * (grade === "ok" ? 0 : grade === "half" ? 0.15 : 0.35); r.energy -= lost; r.temp = 65; state.stats.shocks++; discoverTuto("shock"); if (state.settings.easyMG && (kind === "steam" || kind === "pipe")) unlockFrag("f_calm");
    r.shockStart = nw; r.shockEnd = nw + 15000 * f; _ec.t = -1;
    if (grade === "ok") { state.stats.valves++; unlockFrag(kind === "pipe" ? "f_pipes" : "f_valves"); logMsg("[STABILISATION] Surchauffe maîtrisée : aucune perte."); sfx("ach"); centerPop("✅ STABILISATION RÉUSSIE", detail + "Aucune perte d'énergie.", "ok"); }
    else if (grade === "half") { logMsg(`[STABILISATION PARTIELLE] −${fmt(lost)} ⚡, production coupée 7,5 s.`); sfx("neut"); centerPop("⚠️ STABILISATION PARTIELLE", detail + `Malus réduit : −15 % d'énergie (−${fmt(lost)} ⚡) et production coupée 7,5 s.`, "half"); }
    else { logMsg(`[CHOC THERMIQUE] Échec de la stabilisation : −${fmt(lost)} ⚡ et production coupée 15 s.`); sfx("crash"); centerPop("💥 ÉCHEC DE LA STABILISATION", detail + `−35 % d'énergie (−${fmt(lost)} ⚡) et production coupée 15 s.`, "fail"); }
    updateUI();
}
function centerPop(title, sub, cls) {
    document.querySelectorAll(".center-pop").forEach(e => e.remove());
    const d = document.createElement("div"); d.className = "center-pop " + cls; d.innerHTML = `<b>${title}</b><span>${sub}</span>`;
    d.onclick = () => d.remove(); document.body.appendChild(d); setTimeout(() => d.remove(), 3500);
}
function mgPlace(box) {
    const w = Math.min(360, window.innerWidth - 16); box.style.width = w + "px";
    const gp = document.createElement("div"); gp.className = "mg-grip"; gp.textContent = "⠿ déplacer"; box.insertBefore(gp, box.firstChild); document.body.appendChild(box);
    const h = box.offsetHeight, maxL = Math.max(8, window.innerWidth - w - 8), maxT = Math.max(70, window.innerHeight - h - 8);
    const cv = document.getElementById("factory-canvas"), cr = cv && cv.offsetParent ? cv.getBoundingClientRect() : null;
    let L = 0, T = 0, okPos = false;
    for (let i = 0; i < 40 && !okPos; i++) {
        L = 8 + Math.random() * (maxL - 8); T = 60 + Math.random() * (maxT - 60);
        okPos = !cr || L + w < cr.left - 6 || L > cr.right + 6 || T + h < cr.top - 6 || T > cr.bottom + 6;
    }
    if (!okPos) { // pas de place libre : à droite ou à gauche du cœur, sinon en bas de l'écran
        L = cr.right + 8 + w <= window.innerWidth ? cr.right + 8 : Math.max(8, cr.left - w - 8);
        T = clamp(cr.top, 60, maxT);
        if (L < cr.right && L + w > cr.left) T = clamp(cr.bottom + 8, 60, maxT);
    }
    box.style.left = L + "px"; box.style.top = T + "px";
    mgTheme(box);
}
// adapte les couleurs du mini-jeu au fond situé derrière lui (fond sombre -> carte claire, fond clair -> carte sombre)
function mgBg(x, y, box) {
    box.style.visibility = "hidden"; let el = document.elementFromPoint(x, y); box.style.visibility = "";
    for (; el; el = el.parentElement) { const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > 0.5)) return m.map(Number); }
    return [10, 9, 18];
}
function mgTheme(box) {
    const r = box.getBoundingClientRect(), [R, G, B] = mgBg(r.left + r.width / 2, r.top + r.height / 2, box), lum = (0.299 * R + 0.587 * G + 0.114 * B) / 255, dark = lum < 0.5;
    const c = dark ? { bg: "#f8fafc", fg: "#0f172a", track: "#cbd5e1", zone: "#2563eb", needle: "#dc2626", on: "#0369a1", off: "#475569", cell: "#e2e8f0", bd: "#ef4444" }
                   : { bg: "#0b1020", fg: "#f8fafc", track: "#334155", zone: "#38bdf8", needle: "#fde047", on: "#38bdf8", off: "#64748b", cell: "#1e293b", bd: "#f43f5e" };
    box._c = c; box.style.setProperty("--mg-bg", c.bg); box.style.setProperty("--mg-fg", c.fg); box.style.setProperty("--mg-track", c.track); box.style.setProperty("--mg-zone", c.zone);
    box.style.setProperty("--mg-needle", c.needle); box.style.setProperty("--mg-cell", c.cell); box.style.setProperty("--mg-bd", c.bd);
}
// ---- Premier Choc Thermique : le mini-jeu est figé pour servir de tutoriel, puis reprend après 3 s ----
function mgIntro(box, kind, go) {
    const key = "mg_" + kind;
    if (state.tutoSeen[key]) { go(); return; }
    state.tutoSeen[key] = true;
    const ov = document.createElement("div"); ov.className = "mg-intro";
    const how = kind === "steam" ? "Appuyez sur « PURGER » (ou sur Espace) quand l'aiguille traverse la zone bleue. Il y a 5 manches ; à 2 erreurs, c'est l'échec." : "Touchez les tuyaux pour les pivoter et relier l'arrivée d'eau froide 💧 au Cœur ⚛️ avant la fin du chrono.";
    ov.innerHTML = `<b>💡 Votre premier Choc Thermique</b><p>${how}</p><p>Un <b>mode facile</b> existe dans les Paramètres (⚙️) : zone plus large et plus de temps. En contrepartie, il ne permet pas de gagner le mini-jeu : au mieux, une réussite partielle.</p><p>Quand vous cliquez sur « J'ai compris », un compte à rebours de <b>3 secondes</b> s'affiche, puis le mini-jeu démarre.</p><button class="btn-small">J'ai compris</button>`;
    box.appendChild(ov);
    const block = e => { if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); e.stopPropagation(); } };
    document.addEventListener("keydown", block, true);
    ov.querySelector("button").onclick = () => {
        let n = 3; ov.innerHTML = `<b class="mg-count">${n}</b><p>Reprise dans quelques secondes…</p>`;
        const iv2 = setInterval(() => {
            n--; if (n <= 0) { clearInterval(iv2); document.removeEventListener("keydown", block, true); ov.remove(); go(); } else ov.querySelector(".mg-count").innerText = n;
        }, 1000);
    };
}
// ---- Mini-jeu 1 : purge de vapeur (skill-check) ----
function steamGame() {
    const box = document.createElement("div"); box.className = "mg-box";
    box.innerHTML = `<b>🚨 SURCHAUFFE ! PURGE DE VAPEUR</b><br><small>Appuyez (bouton ou Espace) quand l'aiguille est dans la zone bleue. 5 manches, 2 erreurs = échec.</small>
      <div class="sg-track"><div class="sg-zone"></div><div class="sg-needle"></div></div><div class="sg-info"></div><button class="btn-small sg-btn">💨 PURGER</button>`;
    mgPlace(box);
    const zone = box.querySelector(".sg-zone"), needle = box.querySelector(".sg-needle"), info = box.querySelector(".sg-info");
    const easy = !!state.settings.easyMG, ek = easy ? 1.6 : 1, zk = 1 + 0.25 * ap(10); let round = 0, ok = 0, err = 0, zw = 0.22 * zk * ek, zs = 0, t0 = Date.now(), roundStart = Date.now(), done = false, pos = 0;
    const newZone = () => { zs = Math.random() * (1 - zw); zone.style.left = zs * 100 + "%"; zone.style.width = zw * 100 + "%"; roundStart = Date.now(); };
    const upd = () => info.innerText = `Manche ${Math.min(round + 1, 5)}/5 • Réussites : ${ok} • Erreurs : ${err}/2`;
    const fin = g => { if (done) return; done = true; clearInterval(iv); document.removeEventListener("keydown", kd, true); box.remove(); shockResolve(easy && g === "ok" ? "half" : g, `Purge : ${ok}/5 réussies${easy ? " (mode facile)" : ""}`, "steam"); };
    const press = () => {
        if (done) return;
        if (pos >= zs && pos <= zs + zw) { ok++; zw = Math.max(0.07 * zk * ek, zw * 0.8); sfx("neut"); box.classList.add("good"); } else { err++; sfx("err"); box.classList.add("bad"); }
        setTimeout(() => box.classList.remove("good", "bad"), 180); round++;
        if (err >= 2) return fin("fail");
        if (round >= 5) return fin(err === 0 ? "ok" : "half");
        newZone(); upd();
    };
    const kd = e => { if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) press(); } };
    box.querySelector(".sg-btn").onclick = press; box._win = () => { ok = 5; fin("ok"); };
    newZone(); upd();
    let iv; const go = () => { t0 = Date.now(); roundStart = Date.now(); document.addEventListener("keydown", kd, true); iv = setInterval(() => {
        const per = Math.max(900, 1700 - round * 180) * (easy ? 1.35 : 1), t = (Date.now() - t0) % (per * 2) / per; pos = t <= 1 ? t : 2 - t;
        needle.style.left = pos * 100 + "%";
        if (Date.now() - roundStart > (easy ? 9000 : 6000)) { err++; round++; if (err >= 2) return fin("fail"); if (round >= 5) return fin(err === 0 ? "ok" : "half"); newZone(); upd(); }
    }, 30); };
    mgIntro(box, "steam", go);
}
// ---- Mini-jeu 2 : tuyauterie 4x4 (20 s) ----
function pipeGame() {
    const DR = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    let path = null, a = 0, b = 0;
    for (let tries = 0; tries < 300 && !path; tries++) {
        a = Math.floor(Math.random() * 4); b = Math.floor(Math.random() * 4);
        const vis = new Set([a * 4]), p = [[a, 0]];
        const dfs = (r, c) => {
            if (r === b && c === 3) return true;
            const ord = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
            for (const d of ord) {
                const nr = r + DR[d][0], nc = c + DR[d][1];
                if (nr < 0 || nr > 3 || nc < 0 || nc > 3 || vis.has(nr * 4 + nc)) continue;
                vis.add(nr * 4 + nc); p.push([nr, nc]); if (dfs(nr, nc)) return true; p.pop(); vis.delete(nr * 4 + nc);
            }
            return false;
        };
        if (dfs(a, 0) && p.length >= 5 && p.length <= 11) path = p;
    }
    if (!path) { a = 0; b = 0; path = [[0, 0], [0, 1], [0, 2], [0, 3]]; }
    const conn = c => c.t === "S" ? (c.r % 2 ? [1, 3] : [0, 2]) : [[0, 1], [1, 2], [2, 3], [3, 0]][c.r];
    const g = []; for (let r = 0; r < 4; r++) { g.push([]); for (let c = 0; c < 4; c++) g[r].push({ t: Math.random() < 0.5 ? "S" : "E", r: Math.floor(Math.random() * 4) }); }
    path.forEach((p, i) => {
        const inn = i === 0 ? 3 : (DR.findIndex((d, k) => path[i - 1][0] + d[0] === p[0] && path[i - 1][1] + d[1] === p[1]) + 2) % 4;
        const out = i === path.length - 1 ? 1 : DR.findIndex(d => p[0] + d[0] === path[i + 1][0] && p[1] + d[1] === path[i + 1][1]);
        const t = (inn + 2) % 4 === out ? "S" : "E", cell = { t, r: 0 };
        for (let r = 0; r < 4; r++) { cell.r = r; const cc = conn(cell); if (cc.includes(inn) && cc.includes(out)) break; }
        g[p[0]][p[1]] = cell; cell.sol = cell.r;
    });
    const flow = () => {
        const seen = new Set(); let win = false;
        if (!conn(g[a][0]).includes(3)) return { seen, win };
        const q = [[a, 0]]; seen.add(a * 4);
        while (q.length) {
            const [r, c] = q.shift();
            for (const d of conn(g[r][c])) {
                const nr = r + DR[d][0], nc = c + DR[d][1];
                if (nc > 3 && r === b && d === 1) { win = true; continue; }
                if (nr < 0 || nr > 3 || nc < 0 || nc > 3 || seen.has(nr * 4 + nc)) continue;
                if (conn(g[nr][nc]).includes((d + 2) % 4)) { seen.add(nr * 4 + nc); q.push([nr, nc]); }
            }
        }
        return { seen, win };
    };
    path.forEach(p => { const c = g[p[0]][p[1]]; c.r = (c.sol + 1 + Math.floor(Math.random() * 3)) % 4; if (c.t === "S" && c.r % 2 === c.sol % 2) c.r = (c.r + 1) % 4; });
    const box = document.createElement("div"); box.className = "mg-box";
    box.innerHTML = `<b>🚨 SURCHAUFFE ! TUYAUTERIE DE SECOURS</b><br><small>Cliquez sur les tuyaux pour les pivoter et relier l'arrivée d'eau froide 💧 au Cœur ⚛️ avant la fin du chrono.</small><div class="pg-time"><i></i></div><div class="pg-info"></div><div class="pg-wrap"><span class="pg-in"></span><div class="pg-grid"></div><span class="pg-out"></span></div>`;
    mgPlace(box);
    const gridEl = box.querySelector(".pg-grid"), info = box.querySelector(".pg-info"), easy = !!state.settings.easyMG; let t0 = Date.now(), done = false;
    box.querySelector(".pg-in").style.top = (a * 25 + 12.5) + "%"; box.querySelector(".pg-out").style.top = (b * 25 + 12.5) + "%";
    box.querySelector(".pg-in").innerText = "💧"; box.querySelector(".pg-out").innerText = "⚛️";
    const seg = { 0: "M50 50V0", 1: "M50 50H100", 2: "M50 50V100", 3: "M50 50H0" };
    const draw = () => {
        const f = flow(); gridEl.innerHTML = "";
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
            const cell = g[r][c], on = f.seen.has(r * 4 + c), el = document.createElement("button");
            el.className = "pg-cell"; el.innerHTML = `<svg viewBox="0 0 100 100"><path d="${conn(cell).map(d => seg[d]).join("")}" stroke="${on ? box._c.on : box._c.off}" stroke-width="24" fill="none" stroke-linecap="round"/><circle cx="50" cy="50" r="13" fill="${on ? box._c.on : box._c.off}"/></svg>`;
            el.onclick = () => { if (done) return; cell.r = (cell.r + 1) % 4; sfx("click"); draw(); }; gridEl.appendChild(el);
        }
        if (f.win) fin("ok");
    };
    const fin = gr => { if (done) return; done = true; clearInterval(iv); box.remove(); shockResolve(easy && gr === "ok" ? "half" : gr, (gr === "ok" ? `Tuyauterie reliée en ${Math.round((Date.now() - t0) / 1000)} s` : "Tuyauterie : temps écoulé") + (easy ? " (mode facile)" : ""), "pipe"); };
    box._win = () => { ok = 5; fin("ok"); };
    let iv; const go = () => { t0 = Date.now(); iv = setInterval(() => {
        const PT = 20 * (1 + 0.25 * ap(10)) * (easy ? 1.6 : 1), left = Math.max(0, PT - (Date.now() - t0) / 1000); info.innerText = `⏱️ ${Math.ceil(left)} s`; box.querySelector(".pg-time i").style.width = left / PT * 100 + "%";
        if (left <= 0) fin("fail");
    }, 100); };
    draw(); mgIntro(box, "pipe", go);
}

// ======================= ÉVÉNEMENTS (1 seul à la fois) =======================
const modalOpen = id => document.getElementById(id).style.display === "flex";
function eventLock() {
    const nw = Date.now();
    return nw < buffs.stormEnd || nw < buffs.vortexEnd || nw < buffs.frenzyEnd || nw < buffs.clickEnd || modalOpen("dilemma-modal") || modalOpen("scar-modal") || modalOpen("relic-modal") || modalOpen("nopress-modal") || evaOpen || !!document.querySelector(".mg-box") || (typeof tutoCur !== "undefined" && !!tutoCur);
}
// ======================= POPUP « NE PAS APPUYER » =======================
let npPausedAt = 0;
const npRnd = () => 600 + Math.random() * 300; // 10 à 15 min de jeu actif
const npEligible = () => state.genesis === 0 && state.singularities >= 2 && !state.artifacts[5];
const npOpen = () => document.getElementById("nopress-modal").style.display === "flex";
function npCheck(real, active) {
    if (!state.btn || typeof state.btn.presses !== "number") state.btn = { presses: 0, t: 0, next: 0 };
    if (!npEligible()) return;
    const b = state.btn; if (!b.next) b.next = npRnd();
    if (active) b.t += real;
    if (b.t >= b.next && active && !npOpen() && !eventLock() && !anyModal()) npShow();
}
function npShow() {
    npPausedAt = Date.now();
    document.getElementById("np-img").src = kinaImgSrc();
    document.getElementById("np-msg").innerText = state.btn.presses > 0 ? NOPRESS_LINES[state.btn.presses - 1] : NOPRESS_INTRO;
    npDraw(); document.getElementById("nopress-modal").style.display = "flex"; sfx("alert");
}
function npClose() {
    document.getElementById("nopress-modal").style.display = "none";
    const d = Math.max(0, Date.now() - npPausedAt); // les minuteries en cours reprennent là où elles s'étaient arrêtées
    ["frenzyEnd", "clickEnd", "stormEnd", "vortexEnd", "overEnd", "freeCoolEnd", "sacEnd", "canalEnd"].forEach(k => { if (buffs[k] > Date.now() - d) buffs[k] += d; });
    if (buffs.prodX.end > Date.now() - d) buffs.prodX.end += d; if (buffs.timeX.end > Date.now() - d) buffs.timeX.end += d;
    const r = state.run; ["shieldEnd", "wearImmuneEnd", "shockEnd"].forEach(k => { if (r[k] > Date.now() - d) r[k] += d; });
    lastTick = Date.now(); saveGame();
}
function npDraw() {
    const row = document.getElementById("np-row"), n = state.btn.presses; row.innerHTML = "";
    if (n >= 5) {
        const s = document.createElement("span"); s.className = "np-got"; s.innerText = `Artefact obtenu : Relique de l'Insistance (+20 000 ⚡ au début de la 1re ${GEN()})`;
        const c = document.createElement("button"); c.className = "np-obey"; c.innerText = "Fermer"; c.onclick = npClose; row.append(s, c); return;
    }
    const b = document.createElement("button"); b.className = "np-btn" + (n >= 1 && n <= 3 ? " np-shake" : ""); b.innerText = "Ne pas appuyer";
    b.onclick = () => {
        state.btn.presses++; sfx("buy");
        document.getElementById("np-msg").innerText = NOPRESS_LINES[state.btn.presses - 1];
        if (state.btn.presses >= 5) { gainArtifact(5, false); logMsg("[ARTEFACT] Relique de l'Insistance — artefact unique obtenu."); sfx("ach"); saveGame(); }
        npDraw();
    };
    const o = document.createElement("button"); o.className = "np-obey"; o.innerText = "Obéir";
    o.onclick = () => { state.btn.t = 0; state.btn.next = npRnd(); npClose(); };
    row.append(b, o);
}
const malusScale = () => state.run.talents.radar ? 0.75 : 1;
function fireMalus() {
    const nw = Date.now(), k = malusScale(), roll = Math.random();
    if (roll < 0.34) { buffs.stormEnd = nw + 15000 * k; toast("🌩️ TEMPÊTE SOLAIRE : production ÷2", "bad"); logMsg("[ALERTE] Tempête solaire : la production est divisée par deux."); }
    else if (roll < 0.67) { buffs.vortexEnd = nw + 12000 * k; toast("🌀 VORTEX : −10 % de votre énergie sur 12 s", "bad"); logMsg("[ALERTE] Un vortex aspire l'énergie du Complexe."); }
    else { state.run.temp = Math.min(97, state.run.temp + 18); toast("🔥 FISSURE THERMIQUE : +18 % de température", "bad"); logMsg("[ALERTE] Fissure thermique dans la paroi du Cœur."); state.stats.survived++; }
    sfx("alert");
}
function fireBoon() {
    const r = state.run, lv = lvl("anomalyPower"), p = (1 + lin(0.02, 0.01, lv)) * (hasArt(45) ? 1.5 : 1);
    const shiny = Math.random() < 0.05, roll = Math.random(), x = window.innerWidth / 2 - 90, y = 160;
    state.stats.boons++;
    if (shiny || roll < 0.4) {
        let g = ps(90) * p * (1 + 0.2 * lvl("anomalyReward")) * (1 + perm("anom") + 0.10 * ap(20));
        if (shiny) { g *= 10; state.stats.shinies++; }
        addEnergy(g); sfx(shiny ? "ach" : "anom");
        spawnFloatText(x, y, (shiny ? "✨ SHINY ×10 ! +" : "💠 SURCHARGE +") + fmt(g) + " ⚡", shiny ? "#fde047" : "#9d7ff7");
        logMsg(shiny ? "[FLUCTUATION] Une fluctuation dorée traverse le Cœur !" : "[FLUCTUATION] Surcharge spontanée du Cœur.");
    } else if (roll < 0.75) {
        const d = 20000 * p; buffs.frenzyEnd = Date.now() + d; sfx("anom");
        spawnFloatText(x, y, `🔥 FRÉNÉSIE ×3 (${Math.round(d / 1000)}s)`, "#ff8906"); logMsg("[FLUCTUATION] Frénésie quantique : production ×3.");
    } else {
        const d = 15000 * p; buffs.clickEnd = Date.now() + d; sfx("anom");
        spawnFloatText(x, y, `⚡ TEMPÊTE DE CLICS ×10 (${Math.round(d / 1000)}s)`, "#2cb67d"); logMsg("[FLUCTUATION] Tempête de clics : synthèse ×10.");
    }
}
const DILEMMAS = [
 { min: 0, t: "🚨 Fuite de plasma dans le secteur 4. Le confinement tient… pour l'instant.",
   a: ["🛡️ Détourner l'énergie vers les boucliers", "Refroidissement gratuit pendant 60 s", () => { buffs.freeCoolEnd = Date.now() + 60000; }],
   b: ["🔥 Surcharger les turbines", "Production ×3 pendant 30 s, température +30 %", () => { buffs.overEnd = Date.now() + 30000; state.run.temp = Math.min(97, state.run.temp + 30); }] },
 { min: 0, t: "🚨 Des réserves d'urgence dorment dans les soutes du Complexe.",
   a: ["💰 Réquisitionner les réserves", "+90 s de production, efficacité −15 %", () => { addEnergy(ps(90)); state.run.decay = Math.min(0.8, state.run.decay + 0.15); }],
   b: ["🧊 Protocole prudent", "Température −30 %, usure entièrement réparée", () => { state.run.temp = Math.max(tempFloor(), state.run.temp - 30); state.run.decay = 0; }] },
 { min: 0, t: "🚨 Alerte : le secteur 4 menace de s'effondrer.",
   a: ["🚪 Évacuer et sceller", "−8 % d'énergie, usure réparée, température −15 %", () => { state.run.energy *= 0.92; state.run.decay = 0; state.run.temp = Math.max(tempFloor(), state.run.temp - 15); }],
   b: ["⚙️ Maintenir les turbines", "+120 s de production, efficacité −20 %, température +10 %", () => { addEnergy(ps(120)); state.run.decay = Math.min(0.8, state.run.decay + 0.2); state.run.temp = Math.min(97, state.run.temp + 10); }] },
 { min: 1, t: "📡 Un signal inconnu traverse le Complexe. Il ressemble à une voix.",
   a: ["👂 Écouter", "+60 s de production, température +10 %", () => { addEnergy(ps(60)); state.run.temp = Math.min(97, state.run.temp + 10); }],
   b: ["📻 Brouiller le signal", "Température −25 %", () => { state.run.temp = Math.max(tempFloor(), state.run.temp - 25); }] },
 { min: 1, t: "🤖 Les drones de maintenance refusent d'obéir. Ils réclament du repos.",
   a: ["🗣️ Les raisonner", "Usure entièrement réparée", () => { state.run.decay = 0; }],
   b: ["💻 Les reprogrammer", "Production ×1,5 pendant 90 s, efficacité −10 %", () => { buffs.prodX = { end: Date.now() + 90000, f: 1.5, label: "Drones reprogrammés" }; state.run.decay = Math.min(0.8, state.run.decay + 0.1); }] },
 { min: 2, t: "⏳ Une faille temporelle s'ouvre au cœur du secteur 7.",
   a: ["⏩ Accélérer le Complexe", "Le temps s'écoule 1,5x plus vite pendant 45 s", () => { buffs.timeX = { end: Date.now() + 45000, f: 1.5 }; }],
   b: ["🧭 Stabiliser la faille", "Température −20 %, +60 s de production", () => { state.run.temp = Math.max(tempFloor(), state.run.temp - 20); addEnergy(ps(60)); }] },
 { min: 2, t: "🌑 Une cargaison de Matière Noire dérive vers le Complexe.",
   a: ["🧲 La saisir", "+4 Matière Noire", () => { state.darkMatter += 4; }],
   b: ["💱 La revendre", "+180 s de production", () => { addEnergy(ps(180)); }] },
 { min: 3, t: "🎙️ La voix du Dr. Thorne traverse les enceintes : « Architecte… m'entendez-vous ? »",
   a: ["💬 Répondre", "Production +15 % pendant 3 min", () => { buffs.prodX = { end: Date.now() + 180000, f: 1.15, label: "Voix de Thorne" }; logMsg("[ARCHIVE] « Continuez, Architecte. Vous êtes plus près que je ne l'ai jamais été. »"); }],
   b: ["📼 Archiver l'enregistrement", "+3 Matière Noire", () => { state.darkMatter += 3; }] },
 { min: 3, t: "🌊 Une marée entropique balaie les générateurs.",
   a: ["🛡️ Résister", "Usure suspendue pendant 90 s, −8 % d'énergie", () => { state.run.wearImmuneEnd = Date.now() + 90000; state.run.energy *= 0.92; }],
   b: ["🏄 Se laisser porter", "Production ×2 pendant 40 s, efficacité −15 %", () => { buffs.prodX = { end: Date.now() + 40000, f: 2, label: "Marée entropique" }; state.run.decay = Math.min(0.8, state.run.decay + 0.15); }] },
 { min: 4, t: "🕳️ Le Néant frappe à la porte du Complexe.",
   a: ["🚪 Ouvrir la faille", "35 % : artefact Rare ou mieux. Sinon −15 % d'énergie", () => { if (Math.random() < 0.35) gainArtifact(rollArtifact(["R", "E", "M"], [60, 30, 10]), true); else { state.run.energy *= 0.85; toast("Le Néant n'a rien offert…", "bad"); } }],
   b: ["🔒 Refermer", "+5 Matière Noire, température −10 %", () => { state.darkMatter += 5; state.run.temp = Math.max(tempFloor(), state.run.temp - 10); }] },
 { min: 5, t: "📜 Les anciens cycles murmurent depuis les Archives Cosmiques.",
   a: ["📖 Les consulter", "+90 s de production", () => { addEnergy(ps(90)); }],
   b: ["⚔️ Les défier", "Clics ×10 pendant 20 s, température +15 %", () => { buffs.clickEnd = Date.now() + 20000; state.run.temp = Math.min(97, state.run.temp + 15); }] }
];
function openDilemma() {
    const pool = DILEMMAS.filter(d => d.min <= totS()), d = pool[Math.floor(Math.random() * pool.length)], box = document.getElementById("dilemma-btns");
    document.getElementById("dilemma-text").innerText = d.t; box.innerHTML = "";
    [d.a, d.b].forEach(o => {
        const b = document.createElement("button");
        b.className = "relic-btn"; b.innerHTML = `<b>${o[0]}</b><br><span class="muted">${o[1]}</span>`;
        b.onclick = () => { o[2](); state.stats.dilemmas++; if (state.stats.dilemmas >= 5) unlockFrag("f_dil"); _ec.t = -1; document.getElementById("dilemma-modal").style.display = "none"; sfx("buy"); updateUI(); };
        box.appendChild(b);
    });
    sfx("alert"); document.getElementById("dilemma-modal").style.display = "flex";
}

// ======================= ARTEFACTS & FORGE =======================
function rollArtifact(rars, weights) {
    const rr = rars || ["C", "R", "E", "M"], ww = weights || rr.map(x => RAR[x].w);
    let t = ww.reduce((a, b) => a + b, 0) * Math.random(), pick = rr[0];
    for (let i = 0; i < rr.length; i++) { t -= ww[i]; if (t <= 0) { pick = rr[i]; break; } }
    const pool = ARTIFACTS.filter(a => a.r === pick && !a.unique);
    return pool[Math.floor(Math.random() * pool.length)].id;
}
function drawArtifactChoices() {
    const n = state.laws.l8 ? 4 : 3, out = [];
    let guard = 0;
    while (out.length < n && guard++ < 200) { const id = rollArtifact(); if (!out.includes(id)) out.push(id); }
    return out;
}
function artifactFind(src, rars, weights) {
    let id = rollArtifact(rars, weights);
    const pool = ARTIFACTS.filter(a => !a.unique && (!rars || rars.includes(a.r)) && !state.discovered[a.id]);
    if (rars && rars.length === 1 && pool.length) id = pool[Math.floor(Math.random() * pool.length)].id;
    gainArtifact(id, true);
    lorePop(`${ART[id].n} (${RAR[ART[id].r].n}) — ${ART[id].d}`, "Artefact obtenu via " + src);
    logMsg(`[ARTEFACT] ${ART[id].n} obtenu via ${src}.`);
    if (codexOpen()) renderCodex();
}
function gainArtifact(id, announce) {
    if (ART[id].unique && state.artifacts[id]) return;
    state.artifacts[id] = (state.artifacts[id] || 0) + 1;
    if (!state.discovered[id]) { state.discovered[id] = 1; state.artOrder.push(id); }
    if (!ART[id].noEquip && !ART[id].unique && !state.equipped.includes(id) && state.equipped.length < artSlots()) state.equipped.push(id); // les reliques uniques n'occupent aucun emplacement
    if (id === 18) unlockLog18();
    invalidatePerm(); if (!ART[id].unique) discoverTuto("artifacts");
    noteUnlock(state.artifacts[id] > 1 ? `🔮 Artefact en double : ${ART[id].n}` : `🔮 Artefact : ${ART[id].n}`);
    if (announce) { toast(`🔮 Artefact obtenu : ${ART[id].n}`); sfx("ach"); }
    eva("artifact");
}
const treeFound = () => !!(state.artifacts && state.artifacts[52]);
function discoverTree(silent) {
    if (treeFound()) return;
    gainArtifact(52, false);
    if (silent) return;
    sfx("ach"); toast("🌳 Artefact obtenu : Plan de l'Architecte — la Matrice est révélée !");
    logMsg("[ARTEFACT] Plan de l'Architecte — la Matrice de l'Architecte est désormais accessible.");
    lorePop("Un plan plié en huit, glissé entre deux relais du Complexe. Au dos : « Si tu lis ceci, le Complexe est prêt à grandir. » — A.T.", "Matrice de l'Architecte révélée");
    evaBubble("Architecte, j'ai trouvé un plan. La Matrice de l'Architecte est maintenant accessible : c'est là que se décide la croissance du Complexe.");
}
function unlockLog18() { logOnce("art18", "[ARCHIVE] Fragment I — « Au début était le silence. Puis quelqu'un a allumé une lampe. » — A.T."); }
function openReplace(newId) {
    const box = document.getElementById("replace-btns"), a = ART[newId];
    document.getElementById("replace-text").innerHTML = `Tous vos emplacements sont occupés. Quel artefact remplacer par <b style="color:${RAR[a.r].c}">${a.n}</b> ?`;
    box.innerHTML = "";
    state.equipped.forEach(id => {
        const o = ART[id], b = document.createElement("button");
        b.className = "relic-btn"; b.style.borderColor = RAR[o.r].c;
        b.innerHTML = `<b style="color:${RAR[o.r].c}">${FAMILIES[o.fam].i} ${o.n}</b> <span class="muted">${RAR[o.r].n}</span><br>${o.d}`;
        b.onclick = () => { const i = state.equipped.indexOf(id); if (i >= 0) state.equipped[i] = newId; document.getElementById("replace-modal").style.display = "none"; invalidatePerm(); sfx("buy"); renderCodex(); updateUI(); saveGame(); };
        box.appendChild(b);
    });
    document.getElementById("replace-modal").style.display = "flex";
}
function toggleEquip(id) {
    if (!state.artifacts[id] || ART[id].noEquip || ART[id].unique) return;
    const i = state.equipped.indexOf(id);
    if (i >= 0) state.equipped.splice(i, 1);
    else if (state.equipped.length < artSlots()) state.equipped.push(id);
    else { openReplace(id); return; }
    while (state.equipped.length > artSlots()) state.equipped.pop();
    invalidatePerm(); sfx("buy"); renderCodex(); updateUI();
}
const recycleValue = id => Math.round(RAR[ART[id].r].dm * (1 + perm("dm") + 0.15 * ap(34) + 0.30 * ap(40)));
function recycleArt(id) {
    const cnt = state.artifacts[id] || 0, need = state.equipped.includes(id) ? 1 : 0;
    if (cnt <= need) { toast("Cet artefact est équipé : impossible de recycler son dernier exemplaire.", "bad"); sfx("err"); return; }
    state.artifacts[id]--; state.darkMatter += recycleValue(id); sfx("neut"); renderCodex(); renderForge(); updateUI();
}
const expDMCost = (e, lvl) => { const b = e.cost * EXP_LV_MULT[lvl || 0], a = 0.2 * ap(12); return a ? Math.max(1, Math.round(b * (1 - a))) : Math.ceil(b); };
const expAvailable = e => totS() >= e.min && !(e.special && state.artifacts[53]);
function startExp(id, lvl) {
    const e = EXPEDITIONS.find(x => x.id === id); lvl = e && e.special ? 0 : clamp(lvl | 0, 0, 2);
    if (!e || !expAvailable(e) || state.expeditions[id]) return;
    if (Object.keys(state.expeditions).length) { toast("Une seule expédition à la fois.", "bad"); sfx("err"); return; }
    const c = expDMCost(e, lvl);
    if (state.darkMatter < c) { sfx("err"); toast("Pas assez de Matière Noire pour armer la sonde.", "bad"); return; }
    state.darkMatter -= c;
    const now = Date.now();
    state.expeditions[id] = { start: now, end: now + e.dur * 1000, lvl, ok: Math.random() < e.rates[lvl] }; // le résultat est tiré au départ et enregistré
    state.stats.expeditions++; unlockFrag("f_exp"); sfx("buy"); saveGame(); renderForge(); updateUI();
}
function collectExp(id) {
    const x = state.expeditions[id];
    if (!x || Date.now() < x.end) return;
    delete state.expeditions[id];
    const e = EXPEDITIONS.find(q => q.id === id);
    if (x.ok === false) {
        const f = EXP_FAIL[id][0], m = "Signal perdu : la sonde ne reviendra pas. " + f[1];
        toast(`${e.icon} Expédition perdue : la sonde ne reviendra pas.`, "bad"); logMsg("[EXPÉDITION] " + m); sfx("crash"); _ec.t = -1; renderForge(); updateUI(); return;
    }
    noteUnlock(`🛰️ Expédition réussie : ${e.n}`);
    let msg = "";
    if (id === "alpha") {
        if (Math.random() < 0.5) {
            const names = [];
            for (let k = 0; k < 2; k++) { const pool = RESEARCH_DEF.filter(r => lvl(r.id) < researchMax(r)); if (pool.length) { const r = pool[Math.floor(Math.random() * pool.length)]; state.run.researchLevels[r.id]++; names.push(r.name); } }
            if (names.length > 1) msg = `Éclats de recherche : +2 niveaux (${names.join(", ")}).`;
            else if (names.length) msg = `Éclats de recherche : +1 niveau (${names[0]}).`;
            else { addEnergy(ps(600)); msg = "Éclats de recherche convertis en énergie."; }
        } else { state.run.temp = Math.max(tempFloor(), state.run.temp - 60); msg = "Refroidissement instantané : température −60 %."; }
    } else if (id === "neb") {
        const dm = Math.round((8 + Math.floor(Math.random() * 7)) * (1 + perm("dm") + 0.15 * ap(34)));
        state.darkMatter += dm; msg = `+${dm} Matière Noire.`;
        if (state.nebLogs < NEB_LOGS.length) { logMsg("[JOURNAL NÉBULEUSE] " + NEB_LOGS[state.nebLogs]); lorePop(NEB_LOGS[state.nebLogs], "Journal de la Nébuleuse Oubliée"); state.nebLogs++; msg += " Nouveau journal exclusif."; }
    } else if (id === "faille") {
        if (Math.random() < 0.6) { const a = rollArtifact(["R", "E", "M"], [60, 30, 10]); gainArtifact(a, true); msg = `Artefact ramené : ${ART[a].n}.`; }
        else if (state.expBonus < 15) { const g = Math.min(2, 15 - state.expBonus); state.expBonus += g; invalidatePerm(); msg = `Bonus permanent : +${g * 2} % sur toutes les stats.`; }
        else { state.darkMatter += 20; msg = "Cap de bonus atteint : +20 Matière Noire."; }
    } else {
        gainArtifact(53, true); msg = "Artefact unique rapporté : Thermostat d'Aris.";
        logMsg("[K.I.N.A.] L'objet porte les initiales A.T. Il maintient le Cœur en équilibre : la chaleur respire enfin.");
    }
    toast("🛰️ Expédition terminée : " + msg); logMsg("[EXPÉDITION] " + msg); eva("exp", true); sfx("ach");
    _ec.t = -1; renderForge(); updateUI();
}


// ======================= OSCILLOSCOPE =======================
const osc = { f: 6, a: 5, p: 0, found: "", s: 0, cur: null, start: 0 };
const OSC_TIME = 20000;
function oscTargets() { return FREQS.filter(f => !state.freqs[f.id] && f.min <= totS() && (!f.secret || osc.cur === f.id)); }
function oscCurrent() {
    if (state.oscEvt === 1) return null; // événement de la Singularité 8 : l'oscilloscope normal est suspendu
    if (osc.cur && !state.freqs[osc.cur] && FREQS.find(f => f.id === osc.cur).min <= totS()) return FREQS.find(f => f.id === osc.cur);
    const l = oscTargets().filter(f => !f.secret), sec = FREQS.find(f => f.secret);
    const secOk = sec && !state.freqs[sec.id] && sec.min <= totS() && FREQS.filter(f => !f.secret && state.freqs[f.id]).length >= 3;
    if (secOk && (!osc.roll || Date.now() > osc.roll)) { // le secret n'apparaît qu'après 3 autres échos décodés : tirage de 10 % au plus toutes les 30 s, au moment de choisir une nouvelle cible
        osc.roll = Date.now() + 30000;
        if (Math.random() < 0.10) { osc.cur = sec.id; kinaWarnShow(); return sec; }
    }
    osc.cur = l.length ? l[Math.floor(Math.random() * l.length)].id : null;
    return osc.cur ? FREQS.find(f => f.id === osc.cur) : null;
}
function oscSignal() {
    if (state.oscEvt === 1) { const T = state.oscEvtT, dp0 = Math.abs(osc.p - T[2]), d = Math.max(Math.abs(osc.f - T[0]), Math.abs(osc.a - T[1]), Math.min(dp0, 1200 - dp0)); return { t: { id: "evt", t: T }, s: Math.max(0, 1 - d / 300), d }; }
    const t = oscCurrent(); if (!t) return { t: null, s: 0 };
    const dp = Math.min(Math.abs(osc.p - t.t[2]), 12 - Math.abs(osc.p - t.t[2]));
    const dist = Math.abs(osc.f - t.t[0]) / 11 + Math.abs(osc.a - t.t[1]) / 9 + dp / 6;
    return { t, s: Math.max(0, 1 - dist / (t.secret ? 0.7 : 1.2)) };
}
function kinaWarnShow() {
    if (state.kinaWarned) return; state.kinaWarned = 1;
    setTimeout(() => { document.getElementById("kw-img").src = kinaImgSrc(); document.getElementById("kinawarn-modal").style.display = "flex"; sfx("alert"); saveGame(); }, 0);
}
const kinaWarnClose = () => { document.getElementById("kinawarn-modal").style.display = "none"; lastTick = Date.now(); };
// ---- événement de la Singularité 8 : transmission brouillée (jeu en pause jusqu'à sa résolution)
function shiftTimers(d) {
    const nw = Date.now(), r = state.run;
    ["frenzyEnd", "clickEnd", "stormEnd", "vortexEnd", "overEnd", "freeCoolEnd", "sacEnd", "canalEnd"].forEach(k => { if (buffs[k] > nw - d) buffs[k] += d; });
    if (buffs.prodX.end > nw - d) buffs.prodX.end += d; if (buffs.timeX.end > nw - d) buffs.timeX.end += d;
    ["shieldEnd", "wearImmuneEnd", "shockEnd"].forEach(k => { if (r[k] > nw - d) r[k] += d; });
}
function oscEvtCheck() {
    if (state.oscEvt || state.genesis > 0 || state.seeds > 0 || totS() < 8 || !state.tutorialDone || anyModal()) return;
    const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    state.oscEvt = 1; state.oscEvtT = [ri(100, 1200), ri(200, 1000), ri(0, 1100)];
    osc.f = ri(100, 1200); osc.a = ri(100, 1000); osc.p = ri(0, 1100); osc.start = 0; osc.cur = null;
    logMsg("[K.I.N.A.] Une transmission brouillée traverse l'oscilloscope. Je ne reconnais aucun signal."); saveGame();
    document.getElementById("oe-img").src = kinaImgSrc(); document.getElementById("oscevt-modal").style.display = "flex"; sfx("alert");
}
function oscEvtGo() { document.getElementById("oscevt-modal").style.display = "none"; lastTick = Date.now(); setTab("osc"); renderOsc(); }
function oscEvtUI() {
    document.body.classList.toggle("evt-pause", state.oscEvt === 1);
    const b = document.getElementById("evt-banner"); if (b) b.style.display = state.oscEvt === 1 && curPage !== "osc" && !modalOpen("oscevt-modal") ? "flex" : "none";
}
function oscEvtDone() {
    state.oscEvt = 2; osc.f = 1 + Math.floor(Math.random() * 12); osc.a = 1 + Math.floor(Math.random() * 10); osc.p = Math.floor(Math.random() * 12); osc.start = 0; osc.cur = null; osc.s = 0;
    sfx("ach"); toast("〰️ Transmission stabilisée"); lastTick = Date.now(); oscEvtUI();
    const m = "Signal stabilisé, Architecte. La transmission parlait d'un nouveau commencement : la Genèse vient de se révéler à nous.";
    logMsg("[K.I.N.A.] " + m); evaBubble(m);
    if (!tabVisible("osc")) setTab("general"); else renderOsc();
    updateUI(); saveGame();
}
const oscLimit = () => { const f = osc.cur && FREQS.find(x => x.id === osc.cur); return (f && f.secret ? 18000 : OSC_TIME) + 8000 * ap(30); };
function oscTouch() { if (!osc.start && oscCurrent()) osc.start = Date.now(); }
function oscFail() {
    osc.start = 0; osc.cur = null;
    osc.f = 1 + Math.floor(Math.random() * 12); osc.a = 1 + Math.floor(Math.random() * 10); osc.p = Math.floor(Math.random() * 12);
    toast("〰️ Signal perdu ! Une nouvelle fréquence est apparue.", "bad"); logMsg("[ÉCHO] Le signal s'est dissipé avant d'être capté. Une autre fréquence émerge."); sfx("err");
    if (curPage === "osc") renderOsc();
}
function oscCheck() {
    if (state.oscEvt === 1) { if (oscSignal().d <= 20) oscEvtDone(); return; }
    const sg = oscSignal(); osc.s = sg.s;
    if (sg.t && sg.t.t[0] === osc.f && sg.t.t[1] === osc.a && sg.t.t[2] === osc.p) {
        state.freqs[sg.t.id] = 1; noteUnlock(`〰️ Fréquence : ${sg.t.n}`); invalidatePerm(); sfx("ach"); osc.start = 0; osc.cur = null;
        toast(`〰️ Fréquence décodée : ${sg.t.n}`); logMsg("[ÉCHO DÉCODÉ] " + sg.t.arch); logMsg(`[TECHNOLOGIE] ${sg.t.tech} : ${sg.t.d}.`); lorePop(sg.t.arch, "Écho décodé : " + sg.t.n);
        unlockFrag("f_echo"); osc.found = sg.t.id;
        if (sg.t.secret) {
            gainArtifact(51, true); logMsg("[ARTEFACT] Cœur de Kina — artefact unique obtenu.");
            logMsg("[K.I.N.A.] Kina… Je connaissais ce nom sans savoir pourquoi. Merci de me l'avoir rendu, Architecte."); evaBubble("Kina… Je connaissais ce nom sans savoir pourquoi. Merci de me l'avoir rendu, Architecte.");
        } else if (!state.run.oscArt) { state.run.oscArt = true; artifactFind("l'Oscilloscope Quantique"); }
        renderOsc(); renderCodex(); updateUI();
    }
}

// ======================= PRESTIGE =======================
const UNI_A = ["Vel", "Aur", "Nox", "Kyr", "Sol", "Ith", "Zen", "Orb", "Ael", "Thal"], UNI_B = ["a", "o", "ia", "e", "u", "yn"], UNI_C = ["ron", "dis", "mar", "xel", "vyr", "thos", "nar"];
const uniName = () => { const r = a => a[Math.floor(Math.random() * a.length)]; return r(UNI_A) + r(UNI_B) + r(UNI_C) + "-" + (1 + Math.floor(Math.random() * 99)); };
let lockSel = new Set();
const lockSlots = () => 1 + (state.singularities + 1 >= 3 ? 1 : 0) + (state.laws.l3 ? 1 : 0);
function doPrestige() {
    const r = state.run;
    if (!canPrestige()) return;
    if (r.coolUses === 0) unlockFrag("f_nocool");
    if (r.time < 900) unlockFrag("f_fast");
    const chal = CHALLENGES.find(c => c.id === state.challenge);
    if (chal) {
        if (chal.ok(r)) { state.challenge = ""; state.chDone[chal.id] = 1; state.seeds += chal.seeds; unlockFrag("f_chal"); sfx("ach"); toast(`🏅 Défi relevé : ${chal.n} (+${chal.seeds} 🌱)`); logMsg(`[DÉFI] « ${chal.n} » accompli. +${chal.seeds} Graines d'Univers.`); }
        else toast(`Défi « ${chal.n} » non réussi : il reste actif.`, "bad");
    }
        state.history.push({ n: state.stats.singularities + 1, name: uniName(), t: r.time, e: Math.max(r.peak, r.energy), scars: state.scars.slice(), art: state.equipped.slice() });
    if (state.history.length > 40) state.history.shift();
    state.ghost = r.track.slice();
    state.permGenBonus = state.permGenBonus.map((v, i) => lockSel.has(i) ? v : 1);
    const keep = hasArt(50) ? 0.10 : 0, old = r;
    const crossedThr = getPrestigeRequirements().energy; // seuil de la Singularité qui vient d'être franchie
    state.singularities++; state.stats.singularities++;
    buyModes.gen = 1; buyModes.cool = 1; if (typeof syncModeBtns === "function") syncModeBtns();
    state.run = createFreshRun();
    if (keep) {
        state.run.genCounts = old.genCounts.map(c => Math.floor(c * keep));
        RESEARCH_DEF.forEach(x => state.run.researchLevels[x.id] = Math.floor(old.researchLevels[x.id] * keep));
    }
    state.run.energy = Math.max(Math.round(crossedThr * (0.004 + (state.laws.l9 ? 0.0025 : 0))), state.laws.l2 ? 1000 : 0);
    Object.assign(buffs, { frenzyEnd: 0, clickEnd: 0, stormEnd: 0, vortexEnd: 0, overEnd: 0, freeCoolEnd: 0, sacEnd: 0, canalEnd: 0 });
    buffs.prodX = { end: 0, f: 1, label: "" }; buffs.timeX = { end: 0, f: 1 };
    _ec.t = -1; invalidatePerm();
    if (state.stats.singularities >= 3) unlockFrag("f_s3");
    document.getElementById("prestige-modal").style.display = "none";
    document.body.classList.add("prestige-flash"); setTimeout(() => document.body.classList.remove("prestige-flash"), 450);
    sfx("prest"); applyTheme(); eva("sing", true);
    scarQueue = state.singularities >= 5 && !state.laws.l1 ? 2 : 1;
    nextScarStep(); saveGame(); updateUI();
}
let scarQueue = 0;
function nextScarStep() {
    const un = SCARS.filter(s => !hasScar(s.id));
    if (scarQueue > 0 && un.length) { scarQueue--; openScarChoice(un); }
    else { scarQueue = 0; saveGame(); }
}
function openScarChoice(un) {
    const two = un.slice().sort(() => Math.random() - 0.5).slice(0, 2), box = document.getElementById("scar-btns");
    box.innerHTML = "";
    two.forEach(s => {
        const b = document.createElement("button");
        b.className = "relic-btn"; b.innerHTML = `<b>🩸 ${s.n}</b><br><span class="malus">${s.d}</span><br><span class="muted">${s.lore}</span>`;
        b.onclick = () => { state.scars.push(s.id); noteUnlock(`🩸 Cicatrice : ${s.n}`); document.getElementById("scar-modal").style.display = "none"; logMsg(`[CICATRICE] ${s.n} : ${s.d}`); sfx("crash"); _ec.t = -1; nextScarStep(); updateUI(); };
        box.appendChild(b);
    });
    document.getElementById("scar-modal").style.display = "flex";
}
function openArtifactChoice() {
    const ids = drawArtifactChoices(), box = document.getElementById("relic-btns");
    box.innerHTML = "";
    ids.forEach(id => {
        const a = ART[id], dup = state.artifacts[id] ? ` <span class="muted">(déjà possédé ×${state.artifacts[id]} — l'effet ne se cumule pas)</span>` : "";
        const b = document.createElement("button");
        b.className = "relic-btn"; b.style.borderColor = RAR[a.r].c;
        b.innerHTML = `<b style="color:${RAR[a.r].c}">${FAMILIES[a.fam].i} ${a.n}</b> <span class="muted">${RAR[a.r].n} • ${FAMILIES[a.fam].n}</span>${dup}<br>${a.d}<br><span class="muted"><i>${a.lore}</i></span>`;
        b.onclick = () => { gainArtifact(id, true); document.getElementById("relic-modal").style.display = "none"; updateUI(); saveGame(); };
        box.appendChild(b);
    });
    document.getElementById("relic-modal").style.display = "flex";
}

// ======================= GENÈSE =======================
const genesisReq = () => 8;
const canGenesis = () => state.singularities >= genesisReq();
const genesisSeeds = () => 9 + (hasArt(34) ? 1 : 0);
function doGenesis() {
    if (!canGenesis()) return;
    const seeds = genesisSeeds();
    state.seeds += seeds; state.genesis++; state.singularities = 0; state.scars = [];
    delete state.artifacts[53]; delete state.expeditions.perdue; // le Thermostat d'Aris est perdu à chaque Genèse
    buyModes.gen = 1; buyModes.cool = 1; if (typeof syncModeBtns === "function") syncModeBtns();
    state.permGenBonus = new Array(N).fill(1);
    state.run = createFreshRun(); state.run.energy = (state.laws.l2 ? 1000 : 0) + (state.genesis === 1 && state.artifacts[5] ? 20000 : 0);
    state.ghost = []; invalidatePerm(); unlockFrag("f_gen"); eva("gen", true);
    document.getElementById("genesis-modal").style.display = "none";
    if (state.genesis === 2 && !state.endSeen) setTimeout(() => openEnding(false), 1200);
    else setTimeout(() => lorePop(EPILOGUES[Math.min(state.genesis, EPILOGUES.length) - 1], "Épilogue"), 1200);
    document.body.classList.add("prestige-flash"); setTimeout(() => document.body.classList.remove("prestige-flash"), 450);
    sfx("prest"); toast(`🌌 GENÈSE ! +${seeds} Graines d'Univers`); saveGame(); updateUI();
}
function buyLaw(id) {
    const l = LAWS.find(x => x.id === id);
    if (state.laws[id] || state.seeds < l.cost) { sfx("err"); return; }
    state.seeds -= l.cost; state.laws[id] = 1; noteUnlock(`🌱 Loi : ${l.n}`); invalidatePerm(); sfx("ach"); renderGenesis(); renderLaws(); updateUI();
}

// ======================= TALENTS =======================
function talentVisible(t) {
    if (t.free) return true;
    if (talentOwned(t.id)) return true;
    if (t.teaser) return true;
    return !!t.req && talentOwned(t.req);
}
function buyTalent(id) {
    const t = TALENTS.find(x => x.id === id), r = state.run;
    if (!t || talentOwned(id) || !talentVisible(t) || (t.req && !talentOwned(t.req))) return;
    if (talentCapped(t)) { sfx("err"); return; }
    if (totS() < (t.minSing || 0) || r.energy < t.cost) { sfx("err"); return; }
    r.energy -= t.cost;
    if (t.perm) state.permTalents[id] = 1; else r.talents[id] = 1;
    noteUnlock(`🌳 Talent : ${t.name}`);
    sfx("buy"); eva("unlock"); _ec.t = -1; renderTree(); updateUI();
}

// ======================= CLIC MANUEL =======================
let lastManual = 0, clickTimes = [], ghostT = 0;
function ringState() {
    const per = ringPeriod(), ph = ((Date.now() / 1000) % per) / per, win = ringWindow() / per;
    return { ph, aligned: ph > 1 - win, per };
}
function manualClick(sx, sy) {
    const nw = Date.now();
    if (nw - lastManual < clickDelayMs()) return false;
    lastManual = nw;
    const r = state.run, ring = ringState().aligned;
    const critCh = lin(0.003, 0.005, lvl("critChance")), isCrit = Math.random() < critCh, qCrit = hasArt(37) && Math.random() < 0.10 * ap(37);
    let gain = getEPC() * (ring ? 3 : 1) * (isCrit ? 10 : 1) * (qCrit ? 15 : 1);
    lastClickT = nw;
    combo = nw - lastClickAt < 800 ? Math.min(combo + 1, 12) : 0; lastClickAt = nw;
    addEnergy(gain); state.stats.clicks++; r.clicks++; r.coil++; r.eq.push(nw);
    addClickHeat(ring);
    if (qCrit) r.temp = Math.max(tempFloor(), r.temp - 2);
    if (Math.random() < 0.000005) artifactFind("une anomalie de synthèse");
    sfx(ring ? "ring" : isCrit || qCrit ? "crit" : "click");
    spawnFloatText(sx - 20, sy - 15, (qCrit ? "🌟 QUANTIQUE +" : ring ? "🎯 SYNTONISÉ ×3 +" : isCrit ? "💥 CRITIQUE +" : "+") + fmt(gain) + " ⚡", ring || qCrit ? "#fde047" : isCrit ? "#ff8906" : "#2cb67d");
    clickTimes.push(nw); while (clickTimes.length && nw - clickTimes[0] > 15000) clickTimes.shift();
    if (clickTimes.length >= 100) unlockFrag("f_burst");
    if (state.stats.clicks >= 1000) unlockFrag("f_1000");
    if (clickTimes.filter(t => nw - t < 6000).length >= 9 && !eventLock()) {
        const txt = eva("fast");
        if (txt) evaPrompt(txt, "⚡ Canaliser", () => { buffs.canalEnd = Date.now() + 10000; r.temp = Math.min(97, r.temp + 8); toast("Surcharge canalisée : clics ×2 pendant 10 s, température +8 %."); });
    }
    return { ring, gain };
}
