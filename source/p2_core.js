// ======================= ÉTAT =======================
const N = GENERATORS_DEF.length;
const defaultSettings = () => ({ fmt: "suffix", eco: false, theme: "default", easyMG: false, anim: 100, textSize: 100, contrast: false, cues: false, newsSeen: 0, lang: "fr", cols: 4 });
let _animK = 1;
const freshStats = () => ({ clicks: 0, totalEnergy: 0, shocks: 0, boons: 0, survived: 0, shinies: 0, maintenances: 0, cooldowns: 0, singularities: 0, playTime: 0, offlineTime: 0, dilemmas: 0, expeditions: 0, valves: 0 });

function createFreshRun() {
    const r = {
        energy: 0, temp: 0, decay: 0, time: 0, oscArt: false, shockEnd: 0, shockStart: 0, talents: { origin: true },
        genCounts: new Array(N).fill(0), coolCounts: new Array(N).fill(0), cycleMilestoneClaimed: new Array(N).fill(false), genBought: 0, zoneT: 0, researchLevels: {},
        nextDilemma: 600 + Math.random() * 300, nextMalus: 150 + Math.random() * 120, nextBoon: 200 + Math.random() * 200,
        peak: 0, track: [], coolUses: 0, clicks: 0, coil: 0, shieldReady: true, shieldEnd: 0, wearImmuneEnd: 0,
        resBought: 0, readyShown: false, halfDil: false, pulseT: 0, evoT: 0, eq: []
    };
    RESEARCH_DEF.forEach(x => r.researchLevels[x.id] = 0);
    return r;
}
function freshState() {
    return {
        singularities: 0, genesis: 0, seeds: 0, laws: {}, permGenBonus: new Array(N).fill(1), permTalents: {},
        tutorialDone: false, muted: false, volume: 1, settings: defaultSettings(), stats: freshStats(), achievements: {},
        logs: [], unlocks: [], logIds: {}, history: [], scars: [], artifacts: {}, discovered: {}, equipped: [], artOrder: [],
        darkMatter: 0, freqs: {}, fragments: {}, nebLogs: 0,
        expeditions: {}, tutoSeen: {}, challenge: "", chDone: {}, endSeen: 0, singTab: false, kinaWarned: 0, oscEvt: 0, oscEvtT: [0, 0, 0], expBonus: 0, artNext: 1500, btn: { presses: 0, t: 0, next: 0 }, mileDone: new Array(N).fill(false), steles: [], ghost: [], savedAt: 0, run: createFreshRun()
    };
}
let state = freshState();
const buyModes = { gen: 1, cool: 1 };
const buffs = { frenzyEnd: 0, clickEnd: 0, stormEnd: 0, vortexEnd: 0, overEnd: 0, freeCoolEnd: 0, sacEnd: 0, canalEnd: 0, prodX: { end: 0, f: 1, label: "" }, timeX: { end: 0, f: 1 }, vortexRate: 0 };

// ======================= OUTILS =======================
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const totS = () => state.stats.singularities;
// La Genèse reste masquée (« ??? ») jusqu'à la transmission de la Singularité 8 (sauf dans le titre du jeu)
const genKnown = () => state.genesis > 0 || state.seeds > 0 || state.oscEvt === 2;
const GEN = () => genKnown() ? "Genèse" : "???";
const fmtT = t => { t = Math.max(0, Math.floor(t)); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`; };
function fmt(n) {
    if (!isFinite(n)) return "∞";
    if (n < 0) return "-" + fmt(-n);
    if (n >= 1000 && state.settings && state.settings.fmt === "sci") return n.toExponential(2).replace("e+", "e");
    if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : Math.floor(n).toString();
    const suf = ["", "k", "M", "Md", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dec"];
    const tier = Math.floor(Math.log10(n) / 3);
    if (tier < suf.length) return (n / Math.pow(1000, tier)).toFixed(2) + " " + suf[tier];
    return n.toExponential(2);
}
const fp = x => (x >= 0.1 ? x.toFixed(2) : x.toFixed(3)).replace(".", ",");
const lin = (a, b, l) => l > 0 ? a + b * (l - 1) : 0;
const lvl = id => state.run.researchLevels[id] || 0;
const resTier = () => Math.floor(RESEARCH_DEF.reduce((a, x) => a + lvl(x.id), 0) / 5);
const objGens = () => state.run.genBought || 0;
const totalGens = () => state.run.genCounts.reduce((a, b) => a + b, 0);
const totalCoolers = () => state.run.coolCounts.reduce((a, b) => a + b, 0);
const achCount = () => Object.keys(state.achievements).length;
const achMult = () => 1 + achCount() * 0.03;
const isCrashed = () => Date.now() < state.run.shockEnd;

// ---------- Artefacts ----------
// Les reliques uniques sont équipées automatiquement, sans prendre d'emplacement
const uniqueActive = id => { const a = ART[id]; return !!(a && a.unique && !a.noEquip && state.artifacts[id]); };
const hasArt = id => state.equipped.includes(id) || uniqueActive(id);
const twinTarget = () => -1; // (ancienne Singularité Jumelle supprimée)
function ap(id) { if (!hasArt(id)) return 0; let p = 1; if (hasArt(49)) p *= 1.2; if (twinTarget() === id) p *= 2; return p; }
const artSlots = () => 1 + (totS() >= 3 ? 1 : 0) + (totS() >= 6 ? 1 : 0) + (hasArt(49) ? 1 : 0);
function setLvl(f) { const n = state.equipped.concat(ARTIFACTS.filter(a => uniqueActive(a.id)).map(a => a.id)).filter(id => ART[id].fam === f).length; return n >= 3 ? 2 : n >= 2 ? 1 : 0; }

// ---------- Bonus permanents ----------
let PC = null;
const invalidatePerm = () => { PC = null; _ec.t = -1; };
function buildPerm() {
    PC = {};
    const add = (k, v) => PC[k] = (PC[k] || 0) + v;
    FREQS.forEach(f => { if (state.freqs[f.id]) for (const k in f.b) add(k, f.b[k]); });
    const sl = state.steles.length;
    add("prod", 0.02 * state.expBonus + (state.laws.l4 ? 0.5 : 0) + sl * 0.04);
    add("click", 0.02 * state.expBonus + sl * 0.02);
    add("cool", 0.02 * state.expBonus + (state.laws.l7 ? 0.40 : 0));
    add("offline", state.laws.l6 ? 0.30 : 0);
    add("thr", state.laws.l5 ? 0.35 : 0);
}
const perm = k => { if (!PC) buildPerm(); return PC[k] || 0; };

// ---------- Cicatrices ----------
const hasScar = id => state.scars.includes(id);
const scarK = () => 1 - 0.3 * ap(46);
const sc = (id, v) => hasScar(id) ? v * scarK() : 0;

// ======================= SINGULARITÉ / SEUILS =======================
function singMult() { const b = Math.pow(SING_MULT, state.singularities); return 1 + (b - 1) * (1 + 0.15 * ap(34)); }
function getPrestigeRequirements() {
    const s = state.singularities, b = prestigeBase(s);
    const red = clamp(1 - perm("thr") - 0.08 * ap(27), 0.5, 1);
    return { energy: Math.round(b.energy * red), gens: b.gens, res: Math.min(RES_CAP, b.res), mat: Math.min(N - 1, 3 + state.singularities) };
}
const genCap = () => Math.min(N - 1, getPrestigeRequirements().mat + 1);
const canPrestige = () => { const q = getPrestigeRequirements(); return state.run.energy >= q.energy && objGens() >= q.gens && lvl("singMastery") >= q.res && !!state.run.talents["gen" + q.mat] && (state.run.genCounts[q.mat] || 0) >= 1; };
const RES_CAP = 25;
const researchMax = res => Math.min(res.max || 999, RES_CAP, 15 + 2 * state.singularities);

// ======================= ZONES THERMIQUES =======================
const plasmaStart = () => hasArt(13) ? 85 : 80;
const shockThr = () => hasScar("thresh") ? 94 : 100;
const tempFloor = () => hasArt(36) ? 40 : 0;
function zone() { const t = state.run.temp; return t <= 35 ? "cryo" : t >= plasmaStart() ? "plasma" : "nominal"; }

const zoneDiff = () => { const t = state.run.zoneT; return t > 15 ? 1 + Math.min(1.5, 0.025 * (t - 15)) : 1; };
function heatMulAll() {
    let m = 1 + sc("heat", 0.15);
    if (state.run.talents.radiat) m *= 0.85;
    m *= 1 + 0.05 * ap(17);
    if (setLvl("T") >= 2) m *= 0.90;
    m *= 1 - perm("heatRed");
    if (zone() === "plasma") m *= 1.5 * zoneDiff();
    return m;
}
function totalHeat() { let s = 0; const c = state.run.genCounts; for (let i = 0; i < N; i++) s += c[i] * HEAT_GEN[i]; return s * heatMulAll(); }
// usure des refroidisseurs : ils perdent en efficacité avec l'usure du Complexe (jusqu'à −48 % à usure max.) ; la Maintenance les remet à neuf
// refroidissement naturel : plus il fait froid, moins les refroidisseurs retirent de chaleur (puissance × température/60, minimum 15 %)
const coolTempF = () => clamp(state.run.temp / 60, 0.15, 1);
const coolEff = () => 1 - 0.9 * state.run.decay;
function coolersPower() { let s = 0; const c = state.run.coolCounts; for (let i = 0; i < N; i++) s += c[i] * COOL_PWR[i]; return s * coolEff() * coolTempF(); }
function naturalCool() {
    if (hasArt(32)) return 0;
    const sb = [0, 0.2, 0.4][setLvl("T")];
    return 0.15 * (1 + perm("cool") + 0.10 * ap(2) + sb);
}
// Thermostat d'Aris : la température oscille toute seule entre 75 % et 85 %, comme un joueur attentif (chauffe lente, refroidissement par à-coups, pauses)
const _th = { tgt: 80, hold: 0 };
function thermoStep(dt, t) {
    if (t < 75 || t > 85) return clamp(t + Math.sign(80 - t) * 5 * dt, 75, 85);
    if (_th.hold > 0) { _th.hold -= dt; return clamp(t + (Math.random() - 0.5) * 0.25 * dt, 75, 85); }
    const up = _th.tgt > t, sp = up ? 0.9 + Math.random() * 0.5 : 2.0 + Math.random() * 1.2;
    t += Math.sign(_th.tgt - t) * sp * dt;
    if (Math.abs(_th.tgt - t) < 0.45 || (up ? t >= _th.tgt : t <= _th.tgt)) {
        _th.hold = 1.5 + Math.random() * 5;
        _th.tgt = up ? 75.5 + Math.random() * 3 : 82 + Math.random() * 2.8;
    }
    return clamp(t, 75, 85);
}
const netHeat = () => totalHeat() - coolersPower() - (state.run.temp > tempFloor() ? naturalCool() : 0);
function addClickHeat(ring) {
    let v = ring ? 1.8 : 0.8;
    if (hasArt(25)) v *= 2;
    v *= 1 + sc("heat", 0.15);
    state.run.temp = Math.min(100, state.run.temp + v);
}
function wearRate() {
    let w = 0.001;
    w *= 1 + sc("erosion", 0.15);
    if (state.run.talents.alloy) w *= 0.5;
    w *= 1 - 0.15 * ap(3);
    w *= 1 - perm("wear") - [0, 0.15, 0.30][setLvl("E")];
    if (zone() === "cryo") w *= 0.5;
    if (zone() === "plasma") w *= 1.5 * zoneDiff();
    if (Date.now() < state.run.wearImmuneEnd) w = 0;
    return Math.max(0, w);
}

// ======================= COÛTS =======================
const costResDisc = () => (1 - lin(0.001, 0.005, lvl("costReduction")));
function genCostMult() {
    let m = costResDisc();
    m *= 1 + sc("inflation", 0.10);
    m *= 1 - 0.04 * ap(19);
    if (hasArt(42)) m *= 1.25;
    m *= 1 - perm("cost") - [0, 0.04, 0.08][setLvl("G")];
    return Math.max(0.2, m);
}
const coolCostMult = () => costResDisc() * Math.max(0.3, 1 - perm("cost"));
function bulkFactor(qty) { return qty < 10 ? 1 : 1 + sc("mass", 0.05); }

function bulkPurchase(kind, idx) {
    const isGen = kind === "gen", r = state.run;
    const counts = isGen ? r.genCounts : r.coolCounts;
    const cur = counts[idx], def = isGen ? GENERATORS_DEF[idx] : COOLERS_DEF[idx];
    const R = isGen ? COST_R : COOL_R, m = isGen ? genCostMult() : coolCostMult();
    const lower = idx > 0 ? counts[idx - 1] : Infinity;
    const unlocked = isGen ? genUnlocked(idx) : coolUnlocked(idx);
    const bm = buyModes[kind], mx = bm === "max", want = mx ? 5000 : bm;
    const run = f => {
        let q = 0, cost = 0, unit = def.baseCost * Math.pow(R, cur) * m;
        for (; q < want; q++) {
            const c = Math.floor(unit * f);
            if (mx && (r.energy < cost + c || (idx > 0 && (q + 1) * CROSS > lower))) break;
            cost += c; unit *= R;
        }
        return { q, cost };
    };
    let o = run(1);
    if (o.q >= 10 || (!mx && want >= 10)) o = run(bulkFactor(10));
    let qty = o.q, cost = o.cost;
    if (mx && qty === 0) { qty = 1; cost = Math.floor(def.baseCost * Math.pow(R, cur) * m); }
    const cross = idx > 0 ? qty * CROSS : 0;
    return { qty, cost, cross, ok: unlocked && r.energy >= cost && cross <= lower && qty > 0 };
}
// Achat direct en cascade : achète X unités du rang idx et ce qui manque aux rangs inférieurs.
// Le calcul suit un achat pas à pas, comme à la main : on utilise d'abord le stock déjà possédé, puis chaque groupe de
// 3 unités achetées est converti tout de suite (ce qui fait retomber le prix du rang inférieur) avant d'en racheter.
function chainPlan(kind, idx, X) {
    const isGen = kind === "gen", r = state.run, counts = isGen ? r.genCounts : r.coolCounts, defs = isGen ? GENERATORS_DEF : COOLERS_DEF;
    const R = isGen ? COST_R : COOL_R, m = isGen ? genCostMult() : coolCostMult(), unl = isGen ? genUnlocked : coolUnlocked;
    const p = new Array(N).fill(0); p[idx] = X;
    let ok = X > 0, cost = 0;
    if (X > 0 && !unl(idx)) ok = false;
    cost += defs[idx].baseCost * m * (X >= 10 ? bulkFactor(10) : 1) * Math.pow(R, counts[idx]) * (Math.pow(R, X) - 1) / (R - 1);
    const P3 = 1 + R + R * R;
    for (let k = idx - 1; k >= 0; k--) {
        const u = p[k + 1]; if (!u) continue;
        const s = counts[k], free = Math.min(u, Math.floor(s / 3)), rem = u - free;
        if (rem <= 0) continue; // le stock suffit : rien à acheter à ce rang
        const rr = s - 3 * free; let first = 0; for (let j = rr; j <= 2; j++) first += Math.pow(R, j);
        const bought = (3 - rr) + 3 * (rem - 1);
        cost += defs[k].baseCost * m * (bought >= 10 ? bulkFactor(10) : 1) * (first + (rem - 1) * P3);
        p[k] = bought; if (!unl(k)) ok = false;
    }
    cost = Math.floor(cost);
    return { p, cost, ok: ok && r.energy >= cost, unlocked: ok, extra: p.slice(0, idx).reduce((a, b) => a + b, 0) };
}
function chainQty(kind, idx) {
    if (buyModes[kind] !== "max") return buyModes[kind];
    let lo = 1, hi = 500; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (chainPlan(kind, idx, mid).cost <= state.run.energy) lo = mid; else hi = mid - 1; } return lo;
}
function researchCost(res) {
    const l = lvl(res.id);
    let c = Math.floor(res.baseCost * Math.pow(res.costMult, l));
    if (hasArt(42) && l < 6) return 0;
    if (hasArt(6) && l < 10) c = Math.floor(c * (1 - 0.10 * ap(6)));
    return Math.floor(c * 0.8);
}

// ======================= DÉBLOCAGES (ARBRE) =======================
const talentOwned = id => id === "gen0" || id === "cool0" || !!(state.run.talents[id] || state.permTalents[id]);
const genUnlocked = i => i === 0 || talentOwned("gen" + i);
const coolUnlocked = i => i === 0 || talentOwned("cool" + i);
const oscUnlocked = () => state.oscEvt === 1 || (!!state.permTalents.osc && totS() >= 4);

// ======================= PRODUCTION =======================
let _ec = { t: -1, list: new Array(N).fill(0), total: 0, gm: 1 };
function topGenLevel() { const c = state.run.genCounts; for (let i = N - 1; i >= 0; i--) if (c[i] > 0) return c[i]; return 0; }
function globalMult() {
    const r = state.run, t = Date.now(), T = r.temp;
    let m = singMult() * (1 + perm("prod")) * (1 + lin(0.05, 0.01, lvl("globalProd"))) * (1 + 0.008 * resTier()) * (1 + lin(0.001, 0.002, lvl("genSynergy")) * totalGens()) * (1 + 0.08 * lvl("singMastery")) * Math.pow(3, state.genesis);
    m *= achMult() * (1 + 0.005 * ap(14) * achCount()) * (1 + 0.08 * ap(9)) * (1 + 0.12 * ap(17)) * (1 + 0.75 * ap(36)) * (1 + 0.10 * ap(51));
    if (hasArt(47)) m *= 1 + 0.25 * state.singularities * ap(47);
    if (hasArt(44)) m *= 1 + 0.002 * topGenLevel() * ap(44);
    if (hasArt(41)) { const q = getPrestigeRequirements(), f = clamp((r.energy / q.energy - 0.7) / 0.3, 0, 1); m *= 1 + 1.2 * f * ap(41); }
    if (hasArt(22) && T >= 60 && T <= 90) m *= 1 + 0.4 * ap(22);
    m *= 1 + [0, 0.06, 0.12][setLvl("Tm")] + [0, 0, 0.06][setLvl("E")] + [0, 0, 0.08][setLvl("G")];
    if (hasArt(48)) { r.eq = r.eq.filter(x => t - x < 10000); m *= 1 + Math.min(1, 0.025 * r.eq.length) * ap(48); }
    if (zone() === "plasma") m *= 1.5;
    if (t < r.shockEnd) m = 0;
    if (t < buffs.stormEnd) m *= 0.5;
    if (t < buffs.frenzyEnd) m *= 3;
    if (t < buffs.overEnd) m *= 3;
    if (t < buffs.sacEnd) m *= 2;
    if (t < buffs.prodX.end) m *= buffs.prodX.f;
    if (T < 30) m *= 1 - sc("leak", 0.10);
    return m;
}
function effNow() { let e = 1 - state.run.decay; if (hasArt(16)) e = Math.max(e, 0.25); return e; }
function calcEPS() {
    const t = Date.now();
    if (t - _ec.t < 50) return _ec;
    const r = state.run, gm = globalMult() * effNow(), c = r.genCounts;
    let total = 0;
    for (let i = 0; i < N; i++) {
        if (!c[i]) { _ec.list[i] = 0; continue; }
        let u = GENERATORS_DEF[i].baseProd * (state.permGenBonus[i] || 1);
        if (i < 2) u *= 1 + 0.25 * ap(4);
        if (i > 0) u *= 1 + 0.05 * ap(24) * Math.floor(c[i - 1] / 25);
        if (i === 0) {
            if (hasArt(33)) u *= 1 + Math.min(3, 0.01 * ap(33) * (totalGens() - c[0] + totalCoolers()));
        }
        if (hasArt(32)) u *= 2;
        _ec.list[i] = c[i] * u * gm; total += _ec.list[i];
    }
    _ec.total = total; _ec.gm = gm; _ec.t = t;
    return _ec;
}
const getGenEPS = i => calcEPS().list[i];
const getTotalEPS = () => calcEPS().total;
const unitProd = i => state.run.genCounts[i] ? getGenEPS(i) / state.run.genCounts[i] : 0;

// ======================= CLIC =======================
const clickDelayMs = () => 200;
let lastClickT = 0;
const mileCount = () => state.mileDone.reduce((a, v) => a + (v ? 1 : 0), 0);
function getEPC() {
    const eps = getTotalEPS(), t = Date.now();
    let v = Math.pow(1.8, lvl("clickPower")) * singMult() + eps * (0.001 * lvl("clickSynergy") + 0.01 * ap(23));
    v *= (1 + perm("click")) * (1 + 0.01 * mileCount()) * (1 + 0.15 * ap(1)) * (1 + 0.02 * ap(51)) * (1 - sc("resist", 0.20));
    if (hasArt(25)) v *= 2.5;
    if (hasArt(28)) v *= 1 + 1.5 * clamp(state.run.decay / 0.8, 0, 1) * ap(28);
    if (hasArt(15)) { const dt = (t - lastClickT) / 1000; if (dt >= 0.33 && dt <= 1) v *= 1 + 0.2 * ap(15); }
    if (t < buffs.canalEnd) v *= 2;
    if (t < buffs.clickEnd) v *= 10;
    return v;
}
const ringPeriod = () => 2 / ((state.run.talents.ring1 ? 1.25 : 1) * (state.run.talents.ring2 ? 1.25 : 1) * (1 + sc("ring", 0.15)));
const ringWindow = () => 0.3 * (1 + perm("ring") + 0.10 * ap(8));
