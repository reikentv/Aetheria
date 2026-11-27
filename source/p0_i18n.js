// ======================= LANGUES (FR / EN) =======================
// Le français est la langue source. Les autres langues sont des dictionnaires « texte français -> traduction »,
// appliqués au DOM (nœuds de texte et attributs). Un texte absent du dictionnaire reste en français.
const LANGS = { fr: "Français", en: "English" };
const I18N_LANG = (() => {
    try {
        const l = localStorage.getItem("aetheria_lang"); if (LANGS[l]) return l;
        if (localStorage.getItem("aetheria_genese_quantique_v6") === null) { const n = (navigator.language || "fr").slice(0, 2); if (LANGS[n] && n !== "fr") return n; }
    } catch (e) {}
    return "fr";
})();
const I18N = (() => {
    const D = typeof I18N_DICT !== "undefined" ? I18N_DICT[I18N_LANG] : null; if (!D) return null;
    const exact = new Map(), buckets = {}, cache = new Map();
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), word = s => { const m = s.match(/[A-Za-zÀ-ÿ]{3,}/); return m ? m[0] : ""; };
    for (const k in D) {
        const v = D[k]; if (!v) continue;
        if (/\{\d+\}/.test(k)) {
            const parts = k.split(/\{\d+\}/); const re = new RegExp("^" + parts.map(esc).join("([\\s\\S]*?)") + "$");
            const b = word(parts[0]); (buckets[b] = buckets[b] || []).push({ re, v, len: k.length });
        } else exact.set(k, v);
    }
    Object.values(buckets).forEach(a => a.sort((x, y) => y.len - x.len));
    return { exact, buckets, cache, word };
})();
function i18nPunct(s) {
    if (I18N_LANG === "fr") return s;
    s = s.replace(/ ([:;!?])(?!\?)/g, "$1");
    if (I18N_LANG === "en") s = s.replace(/«\s?/g, "“").replace(/\s?»/g, "”"); else if (I18N_LANG === "de") s = s.replace(/«\s?/g, "„").replace(/\s?»/g, "“"); else s = s.replace(/«\s?/g, "«").replace(/\s?»/g, "»");
    return s;
}
function trLoose(v) { // valeur insérée dans un modèle : traduite telle quelle, sinon morceau par morceau
    if (!v || !/[A-Za-zÀ-ÿ]{2}/.test(v)) return v;
    const t = trSeg(v); if (t !== v) return t;
    return v.replace(/[^•—,;]+/g, p => { const s = p.trim(); if (!s) return p; const x = trCore(s); return x === s ? p : p.replace(s, x); });
}
function trCore(s) {
    if (!I18N) return s;
    const c = I18N.cache.get(s); if (c !== undefined) return c;
    let out = I18N.exact.get(s);
    if (out === undefined) {
        const cand = (I18N.buckets[I18N.word(s)] || []).concat(I18N.buckets[""] || []);
        for (const p of cand) { const m = s.match(p.re); if (m) { out = p.v.replace(/\{(\d+)\}/g, (_, i) => trLoose(m[+i + 1] || "")); break; } }
    }
    if (out === undefined) out = s;
    if (I18N.cache.size > 6000) I18N.cache.clear(); I18N.cache.set(s, out); return out;
}
function trSeg(seg) {
    if (!/[A-Za-zÀ-ÿ]/.test(seg)) return seg;
    const lw = seg.match(/^\s*/)[0], tw = seg.match(/\s*$/)[0], core = seg.trim(); if (!core) return seg;
    let t = trCore(core); if (t !== core) return lw + i18nPunct(t) + tw;
    const sp = core.match(/^(.{1,30}?)( — | : )([\s\S]+)$/); // « ÉTIQUETTE — texte » : traduit la partie droite
    if (sp && !/[.!?]/.test(sp[1])) { const r = trCore(sp[3]); if (r !== sp[3]) return lw + sp[1] + sp[2].replace(/^ :/, I18N_LANG === "fr" ? " :" : ":") + i18nPunct(r) + tw; }
    const pb = core.match(/^(?:>\s*)?\[/); // journal : « [TAG] texte », clé enregistrée sans le « [ » initial
    if (pb) { const b = trCore(core.slice(pb[0].length)); if (b !== core.slice(pb[0].length)) return lw + pb[0] + i18nPunct(b) + tw;
        const m = core.slice(pb[0].length).match(/^([^\]]*\])\s+([\s\S]+)$/); // « [ÉTIQUETTE] » + texte indépendant
        if (m) { const a = trCore(m[1]), c = trSeg(m[2]); if (a !== m[1] || c !== m[2]) return lw + pb[0] + a + " " + c + tw; } }
    const tl0 = core.match(/[\s\u00a0•·—–→\-|:,;(]*$/)[0], c0 = core.slice(0, core.length - tl0.length);
    if (c0 && tl0) { const t0 = trCore(c0); if (t0 !== c0) return lw + i18nPunct(t0) + (I18N_LANG === "fr" ? tl0 : tl0.replace(/^\s+(?=[:;!?])/, "")) + tw; }
    const lead = core.match(/^(?:[>\s]*\[[^\]]*\]\s*|[^A-Za-zÀ-ÿ{]*)/)[0], rest = core.slice(lead.length), trail = rest.match(/[\s\u00a0•·—–→\-|:,;(]*$/)[0], c2 = rest.slice(0, rest.length - trail.length);
    if (!c2) return seg;
    t = trCore(c2); if (t === c2) return seg;
    return lw + lead + i18nPunct(t) + (I18N_LANG === "fr" ? trail : trail.replace(/^\s+(?=[:;!?])/, "")) + tw;
}
function tr(text) { // traduit un texte (avec ou sans balises HTML)
    if (!I18N || typeof text !== "string" || !text) return text;
    return text.split(/(<[^>]*>|\n+)/).map((p, i) => i % 2 ? p : trSeg(p)).join("");
}
function trNode(n) {
    if (!I18N) return;
    if (n.nodeType === 3) {
        const v = n.nodeValue; if (!v || n._tr === v) return;
        const t = v.split(/(\n+)/).map((p, i) => i % 2 ? p : trSeg(p)).join(""); if (t !== v) n.nodeValue = t; n._tr = n.nodeValue;
    } else if (n.nodeType === 1) {
        if (/^(SCRIPT|STYLE|CANVAS|VIDEO)$/.test(n.tagName) || n.hasAttribute("data-notr")) return;
        ["title", "placeholder", "aria-label"].forEach(a => { const v = n.getAttribute(a); if (v && n["_a" + a] !== v) { const t = tr(v); if (t !== v) n.setAttribute(a, t); n["_a" + a] = n.getAttribute(a); } });
        if (n.tagName === "TEXTAREA") return;
        for (let c = n.firstChild; c; c = c.nextSibling) trNode(c);
    }
}
function i18nInit() {
    document.documentElement.lang = I18N_LANG;
    if (!I18N) return;
    trNode(document.body);
    new MutationObserver(recs => {
        for (const r of recs) {
            if (r.type === "characterData") trNode(r.target);
            else if (r.type === "attributes") trNode(r.target);
            else r.addedNodes.forEach(trNode);
        }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["title", "placeholder", "aria-label"] });
}
