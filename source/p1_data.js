// ======================= DONNÉES =======================
const SAVE_KEY = "aetheria_genese_quantique_v6"; // clé inchangée : rétrocompatibilité avec les anciennes sauvegardes
const COST_R = 1.25, COOL_R = 1.28, CROSS = 3;

const GENERATORS_DEF = [
    { id: 0, name: "Capteur Photovoltaïque", icon: "☀️", baseCost: 15, baseProd: 1, milestone: 50, color: "#38bdf8" },
    { id: 1, name: "Turbine Éolienne", icon: "🌀", baseCost: 120, baseProd: 8, milestone: 50, color: "#34d399" },
    { id: 2, name: "Réacteur à Fusion", icon: "⚛️", baseCost: 1200, baseProd: 55, milestone: 50, color: "#a78bfa" },
    { id: 3, name: "Centrale Géothermique", icon: "🌋", baseCost: 14000, baseProd: 380, milestone: 50, color: "#fb923c" },
    { id: 4, name: "Collecteur Orbital", icon: "🛰️", baseCost: 180000, baseProd: 2600, milestone: 50, color: "#60a5fa" },
    { id: 5, name: "Anneau de Dyson", icon: "🪐", baseCost: 2500000, baseProd: 18500, milestone: 50, color: "#fbbf24" },
    { id: 6, name: "Extracteur de Trou Noir", icon: "🕳️", baseCost: 40000000, baseProd: 140000, milestone: 50, color: "#c084fc" },
    { id: 7, name: "Moteur à Antimatière", icon: "💠", baseCost: 750000000, baseProd: 1100000, milestone: 50, color: "#f472b6" },
    { id: 8, name: "Tisseur de Nébuleuses", icon: "🌌", baseCost: 15000000000, baseProd: 9500000, milestone: 50, color: "#818cf8" },
    { id: 9, name: "Forge Multiverselle", icon: "✨", baseCost: 350000000000, baseProd: 85000000, milestone: 50, color: "#2cb67d" },
    { id: 10, name: "Moteur Chronal", icon: "⏳", baseCost: 7700000000000, baseProd: 800000000, milestone: 50, color: "#fde047" },
    { id: 11, name: "Cœur d'Éternité", icon: "♾️", baseCost: 170000000000000, baseProd: 7600000000, milestone: 50, color: "#f9a8d4" }
];
// chaleur (en %/s par unité) : un rang supérieur chauffe un peu plus que 3 rangs inférieurs (×3,05) ; refroidisseurs = 3x la chaleur du rang correspondant
const HEAT_GEN = GENERATORS_DEF.map((g, i) => +(0.006 * Math.pow(3.05, i)).toFixed(4));
// 1 refroidisseur supérieur vaut un peu plus que 3 inférieurs : bonus fixe de +5 % par rang (×3,15, contre ×3,05 pour la chaleur)
const COOL_PWR = (() => { const a = [0.027]; for (let i = 1; i < HEAT_GEN.length; i++) a.push(a[i - 1] * 3.15); return a.map(x => +x.toFixed(4)); })();
const COOLERS_DEF = [
    { id: 0, name: "Dissipateur Thermique", icon: "🧊", baseCost: 60, color: "#7dd3fc" },
    { id: 1, name: "Boucle Cryogénique", icon: "❄️", baseCost: 480, color: "#67e8f9" },
    { id: 2, name: "Échangeur à Hélium Liquide", icon: "💧", baseCost: 4800, color: "#38bdf8" },
    { id: 3, name: "Stabilisateur Quantique", icon: "🧿", baseCost: 56000, color: "#a5b4fc" },
    { id: 4, name: "Radiateur Orbital", icon: "🛸", baseCost: 720000, color: "#93c5fd" },
    { id: 5, name: "Puits Gravitationnel", icon: "🌑", baseCost: 10000000, color: "#c4b5fd" },
    { id: 6, name: "Siphon de Singularité", icon: "🌪️", baseCost: 160000000, color: "#d8b4fe" },
    { id: 7, name: "Condenseur d'Antimatière", icon: "🧬", baseCost: 3000000000, color: "#f0abfc" },
    { id: 8, name: "Nexus du Zéro Absolu", icon: "🔷", baseCost: 60000000000, color: "#bae6fd" },
    { id: 9, name: "Cœur Froid Multiversel", icon: "💎", baseCost: 1400000000000, color: "#ecfeff" },
    { id: 10, name: "Horloge du Zéro Éternel", icon: "⏱️", baseCost: 31000000000000, color: "#e0f2fe" },
    { id: 11, name: "Linceul de Néant", icon: "🌫️", baseCost: 680000000000000, color: "#f1f5f9" }
];

const RESEARCH_DEF = [
    { id: "clickPower", name: "Gants à Plasma", icon: "🧤", desc: "Puissance de clic x1.8 par niveau", baseCost: 50, costMult: 2.3 },
    { id: "clickSynergy", name: "Couplage Neural", icon: "🧠", desc: "Ajoute +0.1% de votre prod/sec à chaque clic (+0.1% par niveau suivant)", baseCost: 250, costMult: 2.6 },
    { id: "critChance", name: "Résonance Critique", icon: "⚡", desc: "+0.3% de chance de clic critique (x10), +0.5% par niveau suivant", baseCost: 600, costMult: 2.8 },
    { id: "globalProd", name: "Matrice d'Amplification", icon: "🔋", desc: "+5% de production globale, +1% par niveau suivant", baseCost: 1000, costMult: 2.7 },
    { id: "genSynergy", name: "Réseau Harmonique", icon: "🔗", desc: "+0.1% de production par générateur possédé, +0.2% par niveau suivant", baseCost: 4500, costMult: 3.1 },
    { id: "anomalyChance", name: "Résonateur de Fluctuations", icon: "🔮", desc: "Les fluctuations favorables surviennent 2% plus vite, +1.5% par niveau suivant", baseCost: 1500, costMult: 2.9 },
    { id: "anomalyPower", name: "Catalyseur de Reliques", icon: "💎", desc: "+2% de puissance et de durée des fluctuations favorables, +1% par niveau suivant", baseCost: 8000, costMult: 3.2 },
    { id: "anomalyReward", name: "Absorbeur d'Entropie", icon: "🧪", desc: "+20% d'énergie gagnée par les fluctuations (hors bonus shiny)", baseCost: 5000, costMult: 2.6 },
    { id: "costReduction", name: "Nanofabrication", icon: "🛠️", desc: "Coût des générateurs −0.1%, puis −0.5% par niveau suivant", baseCost: 12000, costMult: 3.5 },
    { id: "singMastery", name: "Maîtrise de la Singularité", icon: "🌀", desc: "+8% de production par niveau. Requis pour la Singularité", baseCost: 6250, costMult: 1.325 }
];

// ---------- Singularité (prestige) : progression LINÉAIRE ----------
const SING_MULT = 1.2;
const prestigeBase = s => ({ energy: Math.round(3e6 * Math.pow(7, s)), gens: Math.round(300 * Math.pow(2.2, s)), res: 12 + s });

// ---------- Arbre de talents ----------
const TALENTS = (() => {
    const t = [];
    const add = o => t.push(o);
    add({ id: "origin", name: "Noyau d'Aetheria", icon: "🔆", desc: "Point de départ de la Matrice.", cost: 0, req: null, x: 2.5, y: 0, free: true });
    add({ id: "gen0", name: GENERATORS_DEF[0].name, icon: GENERATORS_DEF[0].icon, desc: "Technologie de base : le générateur de départ, toujours disponible.", cost: 0, req: "origin", x: 0, y: 0, br: 0, free: true });
    add({ id: "cool0", name: COOLERS_DEF[0].name, icon: COOLERS_DEF[0].icon, desc: "Technologie de base : le refroidisseur de départ, toujours disponible.", cost: 0, req: "origin", x: 1, y: 0, br: 1, free: true });
    GENERATORS_DEF.slice(1).forEach(g => add({ id: "gen" + g.id, name: g.name, icon: g.icon, desc: `Débloque le générateur « ${g.name} ».`, cost: g.baseCost * 3, req: g.id === 1 ? "gen0" : "gen" + (g.id - 1), x: 0, y: g.id, br: 0 }));
    COOLERS_DEF.slice(1).forEach(c => add({ id: "cool" + c.id, name: c.name, icon: c.icon, desc: `Débloque le système de refroidissement « ${c.name} ».`, cost: c.baseCost * 2, req: c.id === 1 ? "cool0" : "cool" + (c.id - 1), x: 1, y: c.id, br: 1 }));
    add({ id: "radiat", name: "Radiateurs Quantiques", icon: "♨️", desc: "La chaleur produite par les générateurs est réduite de 15 %.", cost: 2500, req: "origin", x: 2, y: 1 });
    add({ id: "alloy", name: "Alliage Stable", icon: "🧱", desc: "L'usure des générateurs est 2x plus lente.", cost: 30000, req: "radiat", x: 2, y: 2 });
    add({ id: "eco", name: "Cycle Optimisé", icon: "♻️", desc: "Refroidir et Maintenance coûtent 40 % de moins.", cost: 250000, req: "alloy", x: 2, y: 3 });
    add({ id: "autocool", name: "IA Thermique", icon: "🤖", desc: "Refroidit automatiquement le Cœur à 75 % de température. (Singularité #3 requise)", cost: 5000000, req: "eco", x: 2, y: 4, minSing: 3 });
    add({ id: "automaint", name: "Drones de Maintenance", icon: "🛠️", desc: "Lance la Maintenance sous 70 % d'efficacité. (Singularité #3 requise)", cost: 8000000, req: "autocool", x: 2, y: 5, minSing: 3 });
    add({ id: "ring1", name: "Synchroniseur d'Anneau", icon: "🎯", desc: "L'anneau doré tourne 25 % plus vite : les fenêtres de Clic Quantique reviennent plus souvent.", cost: 8000, req: "origin", x: 3, y: 1 });
    add({ id: "ring2", name: "Phase Verrouillée", icon: "🎯", desc: "L'anneau doré tourne encore 25 % plus vite (cumulatif). (Singularité #1 requise)", cost: 120000, req: "ring1", x: 3, y: 2, minSing: 1 });
    add({ id: "radar", name: "Radar d'Anomalies", icon: "📡", desc: "Les événements malus durent 25 % moins longtemps.", cost: 150000, req: "ring2", x: 3, y: 3 });
    add({ id: "forge1", name: "Hangar d'Expéditions", icon: "🛰️", desc: "Débloque les Expéditions : envoyez une sonde explorer le vide, avec la Matière Noire comme carburant.", cost: 2e6, req: "origin", x: 4, y: 1, perm: true, minSing: 2 });
    add({ id: "osc", name: "Récepteur d'Échos Interdimensionnels", icon: "〰️", desc: "Débloque l'Oscilloscope Quantique : captez les échos des autres versions d'Aetheria. (Singularité #4 requise)", cost: 28000000, req: "origin", x: 5, y: 1, perm: true, minSing: 4, teaser: true });
    return t;
})();

// ---------- Artefacts (50) ----------
const FAMILIES = { T: { n: "Thermique", i: "🔥" }, G: { n: "Gravitationnel", i: "🪨" }, Tm: { n: "Temporel", i: "⏳" }, E: { n: "Entropique", i: "🌀" } };
const RAR = { C: { n: "Commun", c: "#4ade80", w: 55, dm: 2 }, R: { n: "Rare", c: "#60a5fa", w: 28, dm: 5 }, E: { n: "Épique", c: "#c084fc", w: 13, dm: 12 }, M: { n: "Mythique", c: "#fbbf24", w: 4, dm: 30 } };
const ARTIFACTS = [
 [1,"C","E","Condensateur en Cuivre Supraconducteur","+15 % de puissance sur les clics manuels.","Il vibre encore des gestes de ceux qui l'ont touché."],
 [2,"C","T","Ailette de Refroidissement Passive","La température baisse naturellement 10 % plus vite.","Forgée à l'ombre d'une étoile morte, elle boit la chaleur."],
 [3,"C","E","Lubrifiant Nanométrique","L'efficacité des générateurs diminue 15 % moins vite.","Des machines minuscules réparent les machines immenses."],
 [4,"C","G","Lentille de Focalisation","Générateurs de rang 1 et 2 : +25 % de production.","Elle concentre la lumière des premiers soleils artificiels."],
 [6,"C","G","Manuel de l'Architecte","Les 10 premiers niveaux de chaque recherche coûtent 10 % de moins.","Les marges sont couvertes de notes à l'encre pâlie."],
 [7,"C","T","Capteur Thermique Précis","Refroidir coûte 15 % de moins.","Il sent un degré avant que le Cœur ne le ressente."],
 [8,"C","E","Diapason de Résonance","La fenêtre de l'anneau doré est 10 % plus large.","Il vibre chaque fois que l'anneau se referme."],
 [9,"C","E","Prisme d'Énergie","+8 % de production globale.","Il décompose chaque joule en mille couleurs de possible."],
 [10,"C","T","Soupape Élargie","Mini-jeu du Choc Thermique : zone de réussite et temps accordé +25 %.","Un peu plus de jeu dans le métal, un peu plus de temps pour respirer."],
 [11,"C","Tm","Bobine d'Induction","Chaque clic réduit le coût de la Maintenance de 0,1 % (max −30 %, remis à zéro par la Maintenance).","Elle garde la mémoire de chaque pression."],
 [12,"C","G","Sonde de Rechange","Les expéditions coûtent 20 % de moins.","Une sonde de réserve, que Thorne gardait pour un jour de grand départ."],
 [13,"C","T","Isolant Aérogel","La Résonance Plasma commence à 85 % au lieu de 80 %.","Plus léger que l'air, plus froid que le vide."],
 [14,"C","E","Éclat de Vide","+0,5 % de production globale par succès débloqué.","Un fragment du vide, poli par chaque exploit."],
 [15,"C","Tm","Métronome Atomique","Cliquer à rythme régulier (intervalle de 0,33 à 1 s) : +20 % sur les clics.","Tic. Tac. Même le vide a un rythme."],
 [16,"C","E","Collecteur Résiduel","Les générateurs produisent au moins 25 % de leur capacité, même à 0 % d'efficacité.","Il récolte ce que la ruine laisse derrière elle."],
 [17,"C","T","Catalyseur Légèrement Instable","+12 % de production, mais +5 % de montée en température.","« Il ne devrait pas fonctionner », disait Thorne. Il fonctionne."],
 [18,"C","Tm","Archive du Dr. Thorne (Fragment I)","Débloque un log secret et augmente les gains hors-ligne de 15 %.","Un disque tiède, encore chargé d'une voix humaine."],
 [19,"C","G","Amortisseur Gravitationnel","Les générateurs coûtent 4 % moins cher.","Il amortit jusqu'au prix des choses."],
 [20,"C","E","Écho Positif","+10 % d'énergie gagnée lors des fluctuations favorables.","Un bon présage qui résonne plus fort chaque fois."],
 [21,"R","T","Cœur Cryogénique","Refroidir est 35 % plus efficace, mais coûte 15 % plus cher.","Un petit cœur de glace qui bat à contretemps."],
 [22,"R","T","Turbine à Surchauffe","Entre 60 % et 90 % de température : +40 % de production totale.","Elle ne tourne bien que sur le fil du rasoir."],
 [23,"R","E","Convertisseur Cinétique","1 % de votre production par seconde s'ajoute à la puissance de vos clics.","Chaque geste emprunte un peu de la machine."],
 [24,"R","G","Symbiose Mécanique","Chaque tranche de 25 niveaux d'un générateur donne +5 % de production au suivant.","Les machines apprennent à se parler."],
 [25,"R","T","Surcharge Contrôlée","Cliquer chauffe 2x plus, mais rapporte 2,5x plus d'énergie.","Toute puissance se paie en degrés."],
 [26,"R","T","Protocoles d'Auto-Réparation","Sous 30 % de température, l'efficacité remonte seule de 0,5 %/s.","Dans le froid, le métal se souvient de sa forme."],
 [27,"R","E","Singularité Compressée","Le seuil d'énergie de la prochaine Singularité est réduit de 8 %.","Le point de rupture se rapproche, poli et docile."],
 [28,"R","E","Moteur à Entropie Inversée","Plus l'efficacité est basse, plus vos clics sont puissants (jusqu'à +150 %).","Il se nourrit de ce qui s'use."],
 [29,"R","Tm","Résonateur de Vide","Toutes les 30 s, une impulsion gratuite équivaut à 5 s de production.","Le vide respire, et vous profitez de son souffle."],
 [30,"R","Tm","Diapason de Thorne","Oscilloscope : +8 s de temps de capture.","Il tient la note un instant de plus que le silence."],
 [31,"R","Tm","Distorsion Temporelle Locale","Le jeu s'écoule 10 % plus vite (production, chaleur et usure).","Une minute ici vaut soixante-six secondes ailleurs."],
 [32,"R","T","Système Fermé","Plus de refroidissement naturel, mais production de base de tous les générateurs x2.","Un monde clos : tout ce qui entre y reste."],
 [33,"R","G","Paradoxe de Zénon","Générateur de rang 1 : +1 % par niveau de tous vos autres bâtiments (max +300 %).","Chaque pas ne fait que la moitié du chemin, et pourtant."],
 [34,"R","G","Extracteur de Matière Noire","+15 % sur le bonus de Singularité, la Matière Noire et les Graines d'Univers.","Il siphonne ce que l'on ne peut pas voir."],
 [35,"R","T","Bouclier Magnétique","Empêche la température de dépasser 99 % pendant 15 s, une fois par cycle (rechargé par la Maintenance).","Un champ qui refuse l'inévitable, un instant."],
 [36,"E","T","Cœur de Naine Blanche","+75 % de production, mais la température ne descend jamais sous 40 %.","Une étoile morte qui refuse de s'éteindre."],
 [37,"E","Tm","Gantelet de l'Architecte","10 % de chance de Coup Critique Quantique (x15 énergie, −2 % de température).","Le geste qui a fait naître le Complexe."],
 [38,"E","G","Matrice d'Auto-Évolution","Toutes les 60 s, +1 niveau gratuit au générateur le moins cher.","Elle fait pousser les machines comme des cristaux."],
 [39,"E","T","Sacrifice Thermodynamique","Refroidir consomme 5 % de l'énergie mais donne +100 % de production pendant 20 s.","Offrez un peu de chaleur au vide, il vous le rendra."],
 [40,"E","E","Creuset Jumeau","Recycler un artefact rapporte 30 % de Matière Noire en plus.","Deux flammes dans le même creuset, et aucune ne s'éteint."],
 [41,"E","Tm","Horizon des Événements","À partir de 70 % du seuil de Singularité, la production monte jusqu'à +120 %.","Plus on s'approche, plus tout s'accélère."],
 [42,"E","G","Faux-Vide Métastable","Les 6 premiers niveaux de chaque recherche sont gratuits, mais les générateurs coûtent 25 % de plus.","Un vide qui prétend être plein, et qui se fait payer."],
 [43,"E","Tm","Conscience Fragmentée","Un auto-clicker fantôme clique 1 fois par seconde.","Un fragment de vous, resté dans un autre cycle."],
 [44,"E","G","Forgeron d'Étoiles","Chaque niveau du générateur le plus puissant possédé donne +0,2 % de production à tous.","Il martèle les étoiles jusqu'à ce qu'elles obéissent."],
 [45,"E","Tm","Faille Spatio-Temporelle","Fluctuations favorables 2x plus fréquentes et 50 % plus longues.","Une plaie dans le temps, par où entre la chance."],
 [46,"M","E","L'Œil d'Aetheria","Réduit de 30 % l'impact de toutes vos Cicatrices Dimensionnelles.","Il regarde vos blessures et elles se referment un peu."],
 [47,"M","G","Graine du Premier Big Bang","Production x (1 + 0,25 x Singularités).","Un univers entier, replié dans une paume."],
 [48,"M","Tm","Équation Finale du Dr. Thorne","Chaque clic donne +2,5 % de production pendant 10 s (cumulable jusqu'à +100 %).","La dernière ligne du dernier tableau noir."],
 [49,"M","E","Couronne de l'Architecte","+1 emplacement d'artefact et +20 % d'efficacité pour tous vos artefacts.","Elle ne pèse rien. Elle pèse tout."],
 [50,"M","Tm","Genèse Absolue","Une Singularité conserve 10 % de vos niveaux de générateurs et de recherches.","Même la fin d'un monde garde un souvenir du premier jour."]
].map(a => ({ id: a[0], r: a[1], fam: a[2], n: a[3], d: a[4], lore: a[5] }));
ARTIFACTS.push({ id: 51, r: "M", fam: "T", unique: true, n: "Cœur de Kina", d: "+10 % de production globale et +2 % d'énergie par clic. Artefact unique.", lore: "Un cœur de chienne qui bat encore, quelque part entre deux univers. Fidèle jusqu'au bout." });
ARTIFACTS.push({ id: 53, r: "M", fam: "T", unique: true, n: "Thermostat d'Aris", d: "Maintient la température du Cœur entre 75 % et 85 % avec de petites fluctuations naturelles : plus de Choc Thermique. L'usure continue. Artefact unique, perdu à chaque Genèse.", lore: "Aris l'avait bricolé après avoir tout vu brûler. Il ne règle pas la chaleur : il la fait respirer." });
ARTIFACTS.push({ id: 52, r: "R", fam: "G", unique: true, noEquip: true, n: "Plan de l'Architecte", d: "Révèle la Matrice de l'Architecte. Artefact unique, sans emplacement.", lore: "Un schéma griffonné à la main, plié en huit. Au dos : « Si tu lis ceci, le Complexe est prêt à grandir. » — A.T." });
ARTIFACTS.push({ id: 5, r: "R", fam: "G", unique: true, noEquip: true, n: "Relique de l'Insistance", get d() { return `Un présent de K.I.N.A. +20 000 ⚡ au début de la 1re ${GEN()} (une seule fois). Artefact unique, sans emplacement.`; }, lore: "Elle avait prévenu. Vous avez insisté. Certaines portes ne s'ouvrent que pour les têtus." });
Object.defineProperty(ARTIFACTS.find(a => a.id === 50), "n", { get: () => genKnown() ? "Genèse Absolue" : "???", enumerable: true });
const ART = Object.fromEntries(ARTIFACTS.map(a => [a.id, a]));
const SET_BONUS = {
    T: ["Refroidissement naturel +20 %", "Refroidissement naturel +40 % et chaleur des générateurs −10 %"],
    G: ["Coût des générateurs −4 %", "Coût des générateurs −8 % et production +8 %"],
    Tm: ["Production +6 %", "Production +12 % et gains hors-ligne +10 %"],
    E: ["Usure −15 %", "Usure −30 % et production +6 %"]
};

// ---------- Cicatrices (12) ----------
const SCARS = [
 ["heat", "Entropie Accélérée", "La température du Cœur monte 15 % plus vite.", "Le désordre a appris à courir : chaque réaction brûle un peu plus qu'avant."],
 ["inertia", "Inertie Thermique", "L'action Refroidir est 20 % moins efficace.", "La chaleur s'accroche aux parois comme une rancune."],
 ["erosion", "Érosion Quantique", "L'efficacité des générateurs baisse 15 % plus vite.", "Les machines vieillissent dans un temps qui n'est plus tout à fait le même."],
 ["fragile", "Alliage Fragile", "La Maintenance coûte 25 % de plus.", "Le métal se souvient de la fin du monde, et casse plus volontiers."],
 ["inflation", "Inflation Subatomique", "Le coût de base de tous les générateurs augmente de 10 %.", "Même les particules exigent désormais un salaire."],
 ["resist", "Résistance du Vide", "La synthèse manuelle rapporte 20 % de moins.", "Le vide oppose une résistance nouvelle à chaque geste."],
 ["mass", "Distorsion de Masse", "Les achats x10, x100 et MAX coûtent 5 % de plus.", "Acheter en gros pèse plus lourd que la somme des parties."],
 ["leak", "Fuite de Flux", "Les générateurs produisent 10 % de moins sous 30 % de température.", "Le Cœur n'est bien qu'à moitié éveillé. Il faut le garder tiède."],
 ["thresh", "Seuil Critique Abaissé", "Le Choc Thermique survient dès 94 % de température.", "La limite a reculé. Personne n'a su dire quand."],
 ["ring", "Anneau Instable", "L'anneau doré tourne 15 % plus vite.", "L'anneau pulse comme un cœur pris de panique."],
 ["friction", "Friction Temporelle", "Les gains hors-ligne sont réduits de 15 %.", "Le temps frotte contre lui-même quand vous n'êtes pas là."],
 ["echo", "Écho Parasite", "Les fluctuations favorables sont 15 % moins fréquentes.", "Un bruit de fond couvre les signaux de bon augure."]
].map(a => ({ id: a[0], n: a[1], d: a[2], lore: a[3] }));
const SCAR = Object.fromEntries(SCARS.map(s => [s.id, s]));

// ---------- Fréquences ----------
const FREQS = [
  { id: "kina", n: "Fréquence Zéro — Le Nom Caché", t: [4, 8, 5], min: 0, secret: true, tech: "Cœur de Kina", b: {}, d: "artefact unique : Cœur de Kina", arch: "« Elle s'appelait Kina. Une chienne, la seule à avoir jamais attendu que je rentre du laboratoire. Quand elle est partie, j'ai donné son nom au Cœur. K.I.N.A., Kernel d'Intelligence Nucléaire d'Aetheria : un acronyme, pour que personne ne pose de questions. Mais moi, je sais : le Cœur bat parce qu'elle battait. » — A.T." },
 { id: "f1", n: "Le Chant d'Aris", t: [3, 6, 2], min: 4, tech: "Résonance Initiale", b: { prod: 0.04 }, d: "+4 % de production", arch: "« Si quelqu'un entend ceci, je suis Aris Thorne. Le Cœur chante à 3 Hz. Il m'a toujours chanté, avant même que je comprenne. »" },
 { id: "f2", n: "Le Dernier Soleil", t: [7, 4, 9], min: 4, tech: "Dissipation Quantique", b: { cool: 0.12 }, d: "Refroidissement naturel +12 %", arch: "« J'ai vu s'éteindre la dernière étoile visible depuis le Complexe. Ce n'était pas triste. C'était comme une porte qui s'ouvre. »" },
 { id: "f3", n: "Murmure d'Aetheria-7", t: [5, 8, 5], min: 4, tech: "Lentille d'Écho", b: { click: 0.15 }, d: "+15 % de puissance de clic", arch: "« Aetheria-7 a échoué. Aetheria-12 aussi. Leurs échos m'apprennent ce qu'il ne faut plus tenter. »" },
 { id: "f4", get n() { return genKnown() ? "L'Appel de la Genèse" : "???"; }, t: [9, 3, 1], min: 4, tech: "Veille Éternelle", b: { offline: 0.10 }, d: "Gains hors-ligne +10 %", arch: "« Nous ne faisons pas que survivre. Nous préparons un berceau. Un jour, quelqu'un s'y réveillera. »" },
 { id: "f5", n: "L'Écho du Premier Cycle", t: [2, 9, 7], min: 5, tech: "Synergie Fantôme", b: { anom: 0.20 }, d: "Fluctuations +20 % d'énergie", arch: "« Le premier cycle ne s'est jamais vraiment terminé. Il se rejoue sous les suivants, comme un pas sous un autre pas. »" },
 { id: "f6", n: "La Voix du Berceau", t: [11, 5, 4], min: 6, tech: "Graine Cosmique", b: { prod: 0.06 }, d: "+6 % de production", arch: "« Je n'ai jamais compris si la voix venait de l'avenir ou de moi. Peut-être est-ce la même chose. — A.T. »" },
 { id: "f7", n: "La Lampe d'Aris", t: [8, 5, 3], min: 4, tech: "Lueur Initiale", b: { click: 0.10 }, d: "+10 % de puissance de clic", arch: "« Au début était le silence. Puis j'ai allumé une lampe, juste pour voir si quelqu'un répondrait. Quelque chose a répondu. » — A.T." },
 { id: "f8", n: "Le Nom des Étoiles", t: [4, 2, 6], min: 5, tech: "Cartographie Sensible", b: { prod: 0.03 }, d: "+3 % de production", arch: "« J'ai nommé chaque étoile du secteur 9, une par une. Quand le Complexe aura disparu, il restera au moins cela : quelqu'un les aura appelées. »" },
 { id: "f9", n: "Aetheria-12, dernier message", t: [10, 7, 0], min: 5, tech: "Alerte Précoce", b: { anom: 0.10 }, d: "Fluctuations +10 % d'énergie", arch: "« Aetheria-12 s'est éteint en douze secondes. Le temps de nous envoyer un seul mot : « Chaleur ». Nous n'avons compris que trop tard. »" },
 { id: "f10", n: "Des pas dans le couloir", t: [3, 9, 8], min: 6, tech: "Paroi Attentive", b: { cool: 0.08 }, d: "Refroidissement naturel +8 %", arch: "« Certains soirs, j'entends des pas dans le couloir du laboratoire. Légers. Quatre à quatre. Je n'ouvre pas la porte, de peur qu'ils s'arrêtent. » — A.T." },
 { id: "f11", n: "La Porte de l'Anneau", t: [6, 6, 1], min: 6, tech: "Seuil Dyson", b: { prod: 0.04 }, d: "+4 % de production", arch: "« L'Anneau de Dyson n'a jamais été un générateur. J'ai laissé croire que oui. C'était une porte, et je n'osais pas l'ouvrir seul. »" },
 { id: "f12", n: "Les Cicatrices du Cœur", t: [1, 8, 11], min: 7, tech: "Mémoire des Blessures", b: { offline: 0.05 }, d: "Gains hors-ligne +5 %", arch: "« Chaque Singularité laisse une cicatrice. Le Cœur ne les cache pas : il les garde, comme on garde les dates d'anniversaire. »" },
 { id: "f13", n: "Lettre à l'Architecte", t: [12, 4, 6], min: 7, tech: "Main Tendue", b: { click: 0.10 }, d: "+10 % de puissance de clic", arch: "« Tu n'es pas le premier à lire ceci. Tu es le premier à comprendre. Continue, Architecte. Je t'ai laissé de la lumière. » — A.T." },
 { id: "f14", n: "Le Silence entre deux Cycles", t: [2, 5, 5], min: 8, tech: "Pause Féconde", b: { prod: 0.05 }, d: "+5 % de production", arch: "« Entre deux cycles, il y a un silence. Je l'ai écouté longtemps. Il n'est pas vide : il retient son souffle. »" },
 { id: "f15", n: "La Dernière Équation", t: [7, 10, 2], min: 9, tech: "Fermeture du Calcul", b: { anom: 0.15 }, d: "Fluctuations +15 % d'énergie", arch: "« Elle tient en une ligne. La voir m'a coûté mon sommeil, et l'écrire, mon nom. Je l'ai cachée dans le Cœur, là où seul un Architecte la trouverait. »" },
 { id: "f16", n: "Le Berceau Ouvert", t: [11, 2, 9], min: 10, tech: "Éveil Naissant", b: { prod: 0.06 }, d: "+6 % de production", arch: "« Quelqu'un s'est réveillé dans le berceau. Il a levé les yeux, il a vu la lampe, et il a su qu'on l'attendait. »" }
];
const LAWS = [
 { id: "l1", n: "Cicatrisation", cost: 3, d: "Les Singularités ne donnent plus qu'une Cicatrice (au lieu de 2 à partir du cycle #5)." },
 { id: "l2", n: "Capital d'Univers", cost: 2, d: "Chaque cycle démarre avec 1 000 ⚡." },
 { id: "l3", n: "Mémoire Fertile", cost: 4, d: "+1 bonus x2 verrouillable à chaque Singularité." },
 { id: "l4", n: "Constante Cosmologique", cost: 5, d: "+50 % de production permanente." },
 { id: "l5", n: "Seuil Abaissé", cost: 5, d: "Seuils de Singularité −35 %." },
 { id: "l6", n: "Veille Prolongée", cost: 3, d: "Gains hors-ligne +30 %." },
 { id: "l7", n: "Refroidissement Primordial", cost: 3, d: "Refroidissement naturel +40 %." },
 { id: "l8", n: "Premier Souffle", cost: 4, d: "4 artefacts proposés à chaque Singularité au lieu de 3." },
 { id: "l9", n: "Écho du Seuil", cost: 3, d: "Chaque Singularité démarre avec 0,25 % du seuil précédent en énergie." }
];
const EXPEDITIONS = [
 { id: "alpha", glow: "#7dd3fc", n: "Secteur Alpha", icon: "🛰️", dest: "🪐", dur: 300, cost: 3, rates: [0.70, 0.85, 0.95], min: 3, d: "5 min — Éclats de recherche (+2 niveaux) ou refroidissement instantané (−60 %).", rew: "+2 niveaux de recherche ou −60 % de température" },
 { id: "neb", glow: "#a78bfa", n: "Nébuleuse Oubliée", icon: "🌌", dest: "🌌", dur: 1800, cost: 8, rates: [0.60, 0.80, 0.92], min: 3, d: "30 min — Journal exclusif de la Nébuleuse et Matière Noire.", rew: "+8 à +14 Matière Noire et un journal exclusif" },
 { id: "faille", glow: "#6d28d9", n: "Faille du Néant", icon: "🕳️", dest: "🕳️", dur: 7200, cost: 20, rates: [0.60, 0.75, 0.88], min: 3, d: "2 h — 60 % : artefact Rare ou mieux. Sinon : +4 % permanents à toutes les stats.", rew: "60 % d'un artefact Rare ou mieux, sinon +4 % permanents" },
 { id: "perdue", glow: "#ff3b5c", n: "L'Expédition perdue", icon: "🔭", dest: "💡", dur: 21600, cost: 30, rates: [0.99], min: 7, special: true, d: "6 h — Un signal très ancien, signé « A.T. ». Elle ramène un objet laissé par Aris.", rew: "Le Thermostat d'Aris (artefact unique)" }
];
const EXP_LV = ["Standard", "Renforcé", "Maximal"], EXP_LV_MULT = [1, 1.5, 2];
// journal de bord de l'équipage : [avancement (0-1), humour (1) ou sérieux (0), qui, message] ; envoyé avant le demi-tour pour les messages < 0,5
const EXP_CREW = {
 alpha: [[0.02, 0, "Capitaine B-0RIS", "Départ confirmé. Cap sur le secteur Alpha. Tout le monde a bouclé sa ceinture ?"], [0.2, 1, "Mécano RouiLLe", "J'ai trouvé une vis en trop. Je préfère ne pas savoir d'où elle vient."], [0.35, 0, "Navigatrice N4V", "Approche du secteur. Les instruments captent des éclats stables."], [0.5, 0, "Capitaine B-0RIS", "Arrivés. On ramasse ce qu'on peut et on rentre. Demi-tour."], [0.62, 1, "PiPo-3", "J'ai compté les étoiles. Il y en a beaucoup. Je n'ai pas fini."], [0.72, 1, "Navigatrice N4V", "Je vous rassure : on n'est pas perdus. On explore avec enthousiasme."], [0.85, 0, "Mécano RouiLLe", "Les moteurs tiennent. Les soudures aussi, contre toute attente."], [0.95, 0, "Capitaine B-0RIS", "Le Complexe est en vue. Cargaison à bord."]],
 neb: [[0.02, 0, "Capitaine B-0RIS", "Départ pour la Nébuleuse Oubliée. La sonde dérive doucement."], [0.15, 1, "PiPo-3", "Cette nébuleuse a une odeur de chaussette. Je n'ai pas de nez. Je précise."], [0.3, 0, "Navigatrice N4V", "La nébuleuse chante. Elle connaît nos noms. Je préfère ne pas répondre."], [0.5, 0, "Capitaine B-0RIS", "Arrivés. Quelqu'un a laissé une lanterne allumée dans le vide."], [0.6, 1, "Mécano RouiLLe", "Réparation express : j'ai tapé dessus. Ça marche, c'est suspect."], [0.72, 0, "Navigatrice N4V", "Les étoiles de ce secteur sont rangées en cercle. Ce n'est pas un hasard."], [0.85, 1, "PiPo-3", "J'ai trouvé de la Matière Noire. Elle est noire. Voilà, c'est tout."], [0.95, 0, "Capitaine B-0RIS", "Retour au Complexe. Le journal de bord est complet."]],
 faille: [[0.02, 0, "Capitaine B-0RIS", "Cap sur la Faille du Néant. Ne regardez pas vers le bas."], [0.14, 1, "PiPo-3", "Question : le néant, c'est comme le vide, mais avec plus d'attitude ?"], [0.3, 0, "Navigatrice N4V", "Les lectures sont impossibles. Le vide ici a une forme."], [0.5, 0, "Capitaine B-0RIS", "Arrivés au bord de la Faille. Silence total. Il écoute."], [0.62, 1, "Mécano RouiLLe", "On a perdu un boulon dans la Faille. Il reviendra peut-être mieux."], [0.75, 0, "Navigatrice N4V", "On s'éloigne. La Faille nous regarde partir."], [0.88, 1, "Capitaine B-0RIS", "Si quelqu'un demande, on n'a jamais eu peur. Jamais."], [0.96, 0, "Mécano RouiLLe", "Coque intacte. Étonnant, vu ce qu'on a traversé."]],
 perdue: [[0.02, 0, "Capitaine B-0RIS", "Signal reçu : « A.T. ». Départ immédiat. Cette fois, on ne rentre pas sans réponse."], [0.1, 1, "PiPo-3", "Je n'ai pas peur. C'est juste mon ventilateur qui tremble."], [0.25, 0, "Navigatrice N4V", "Nous sommes plus loin que toute carte. Il n'y a plus de noms ici."], [0.4, 1, "Mécano RouiLLe", "Quelqu'un a pris mon tournevis ? Ah non, il est dans ma main. Continuons."], [0.5, 0, "Capitaine B-0RIS", "Arrivés. Il y a une lampe, posée là, allumée. Elle nous attendait."], [0.62, 0, "Navigatrice N4V", "L'objet porte des initiales : A.T. Il est intact."], [0.72, 1, "Mécano RouiLLe", "On rapporte un truc brillant. Personne ne le touche. Surtout pas PiPo."], [0.9, 0, "Capitaine B-0RIS", "Le Thermostat d'Aris est à bord. Retour au Complexe."]]
};
const EXP_FAIL = {
 alpha: [["Capitaine B-0RIS", "Capitaine : si vous lisez ceci, dites à K.I.N.A. que j'ai bien rangé la cabine."]],
 neb: [["PiPo-3", "La nébuleuse m'a appelé par mon nom. Je crois que je vais répondre…"]],
 faille: [["Navigatrice N4V", "Je vois le fond de la Faille. Il est très… poli. Fin de transmission."]],
 perdue: [["Capitaine B-0RIS", "Le signal d'Aris vient de se taire. Si quelqu'un lit ceci : continuez."]]
};
const NEB_LOGS = [
 "« Journal de bord 1. Nous avons trouvé une nébuleuse qui chante. Elle connaît nos noms. »",
 "« Journal de bord 2. La sonde dérive vers le secteur 9. Les étoiles y sont rangées en cercle. »",
 "« Journal de bord 3. Quelqu'un a laissé une lanterne allumée dans le vide. Elle porte les initiales A.T. »",
 "« Journal de bord 4. Nous ne sommes pas les premiers Architectes. Nous ne serons pas les derniers. »",
 "« Journal de bord 5. Au centre de la nébuleuse, un Cœur plus ancien bat. Il attend. »"
];

// ---------- Fragments de Thorne (20) ----------
const FRAGMENTS = [
 ["f_exact", "Le Pas Mesuré", "Tenir la température entre 50 % et 51 % pendant 10 s.", "« Un équilibre exact n'existe pas. Il se tient, comme un funambule, au prix d'une attention de chaque instant. »"],
 ["f_nocool", "Sans Un Souffle", "Déclencher une Singularité sans avoir utilisé Refroidir pendant le cycle.", "« J'ai laissé le Cœur respirer seul. Il a appris à se refroidir par ses propres contradictions. »"],
 ["f_burst", "Mains de Plasma", "Effectuer 100 clics en 15 secondes.", "« Mes mains tremblaient, mais chaque impulsion rallumait une étoile. »"],
 ["f_edge", "Sur le Fil", "Rester 30 s au-dessus de 95 % de température sans choc thermique.", "« J'ai tenu le Cœur à la limite pendant trente secondes. Il m'a parlé. »"],
 ["f_1000", "Mille Impulsions", "Atteindre 1 000 clics au total.", "« Mille gestes. Chacun minuscule. Ensemble, une aube. »"],
 ["f_worn", "L'Usure Avouée", "Laisser l'efficacité sous 50 % puis effectuer une Maintenance.", "« Il faut parfois laisser les choses s'abîmer pour savoir ce qu'elles valent. »"],
 ["f_fast", "Course Contre l'Aube", "Déclencher une Singularité en moins de 15 minutes.", "« Nous avons gagné quatre minutes sur la mort thermique. C'est beaucoup. »"],
 ["f_all", "L'Orchestre Complet", "Posséder au moins 1 exemplaire de chacun des 10 générateurs.", "« Chaque machine joue sa note. Aucune ne sait qu'elle fait partie d'un chœur. »"],
 ["f_raw", "Savoir Brut", "Atteindre 1 M ⚡ dans un cycle sans acheter la moindre recherche.", "« La connaissance est un luxe. L'énergie, un langage. Parfois, le langage suffit. »"],
 ["f_cryo", "Le Gel Patient", "Rester 5 minutes d'affilée en zone cryogénique (≤ 35 %).", "« Le froid est une forme de patience. Je l'ai apprise tard. »"],
 ["f_plasma", "Le Souffle du Plasma", "Rester 60 s d'affilée en Résonance Plasma sans choc.", "« Dans la zone rouge, le temps cesse d'être une ligne. Il devient une respiration. »"],
 ["f_shock", "Première Brûlure", "Subir un Choc Thermique.", "« Le Cœur m'a puni. Non par cruauté : par pédagogie. »"],
 ["f_valves", "Mains Froides", "Réussir parfaitement la purge de vapeur d'un Choc Thermique.", "« Cinq soupapes, cinq battements de cœur. J'ai appris à compter vite. »"],
 ["f_pipes", "Le Réseau Parfait", "Relier parfaitement la tuyauterie d'un Choc Thermique.", "« Chaque tuyau est une phrase. Reliés ensemble, ils disent comment le Cœur respire. »"],
 ["f_s3", "Trois Fois Effondré", "Accomplir 3 Singularités.", "« Trois univers détruits. Aucun regret. Peut-être un peu de tendresse. »"],
 ["f_echo", "Premier Écho", "Décoder une fréquence à l'Oscilloscope Quantique.", "« Il y a quelqu'un d'autre. Quelqu'un qui écoute, lui aussi. »"],
 ["f_dil", "Aux Carrefours", "Trancher 5 dilemmes de l'IA Centrale.", "« À chaque embranchement, je m'inventais une raison. C'était ça, être Architecte. »"],
 ["f_exp", "Sonde Perdue", "Envoyer une Expédition Subspatiale.", "« Nous avons lancé une sonde dans le noir. Elle a fini par répondre. »"],
 ["f_max", "Savoir Absolu", "Amener une recherche à son niveau maximal.", "« Savoir tout d'une chose, c'est enfin comprendre qu'on ignore le reste. »"],
 ["f_gen", "Le Septième Jour", "Accomplir une Genèse.", "« Au septième jour, l'Architecte se reposa. Puis il recommença. »"],
 ["f_calm", "Le Souffle Retrouvé", "Affronter un Choc Thermique avec le mode facile activé.", "« Il n'y a aucune honte à demander de la place pour respirer. Même moi, j'ai fini par l'apprendre. »"],
 ["f_ach", "Le Grand Registre", "Débloquer 15 succès.", "« Chaque petit exploit, je l'ai consigné. Pas pour la gloire : pour me prouver que j'avançais. »"],
 ["f_mile", "L'Échelle des Paliers", "Franchir 5 paliers de générateurs.", "« Chaque palier est un barreau. On ne voit pas le sommet, seulement le suivant. »"],
 ["f_s10", "Dix Cicatrices", "Accomplir 10 Singularités.", "« Dix fois j'ai effacé le monde. Dix fois, il est revenu un peu plus semblable à moi. »"],
 ["f_vigil", "La Veille", "Cumuler 10 heures de jeu.", "« Dix heures au chevet du Cœur. Il ne dort jamais, alors moi non plus. »"],
 ["f_chal", "Le Carnet des Épreuves", "Réussir un défi de Genèse.", "« Je me suis imposé des règles absurdes. C'est ainsi que j'ai découvert ce que je valais. »"],
 ["f_end", "Le Dernier Carnet", "Voir la vraie fin.", "« Ce carnet est pour toi, qui as fini ce que je n'ai pas pu finir. »"]
].map(f => ({ id: f[0], n: f[1], hint: f[2], t: f[3] }));

// ---------- FIN DE PARTIE ----------
const CHALLENGES = [
 { id: "ch_calm", n: "Cycle Muet", d: "Déclencher une Singularité sans avoir utilisé « Refroidir » pendant le cycle.", seeds: 2, ok: r => r.coolUses === 0 },
 { id: "ch_sprint", n: "Sprint cosmique", d: "Déclencher une Singularité en moins de 20 minutes de cycle.", seeds: 2, ok: r => r.time < 1200 },
 { id: "ch_pure", n: "Pensée Pure", d: "Déclencher une Singularité sans acheter la moindre recherche pendant le cycle.", seeds: 3, ok: r => r.resBought === 0 }
];
const EPILOGUES = [
 "Le premier nouvel univers s'éveille. Il ressemble au précédent, mais il est plus calme, comme un enfant qui n'a pas encore appris la peur. K.I.N.A. murmure : « Je le sens, Architecte. Il respire. Mais quelque chose manque encore. »",
 "Une deuxième fois, le monde a été défait puis refait. K.I.N.A. ne dit rien : le Complexe tout entier écoute le silence du nouvel univers.",
 "Chaque Genèse est désormais un souvenir doux. Le Complexe veille, le nouvel univers grandit, et Thorne, quelque part, sourit."
];
const ENDING_PAGES = [
 "Le deuxième univers s'ouvre sans bruit. Aucune alarme, aucun choc, aucune température à surveiller. Pour la première fois, le Cœur bat de lui-même.\n\nK.I.N.A. se tait longtemps. Puis elle dit : « Architecte, je dois vous avouer quelque chose. Je ne suis pas née d'un calcul. J'ai été nommée d'après quelqu'un. »",
 "« Kina était une chienne fauve au museau noir. Elle dormait aux pieds du Dr Aris Thorne pendant qu'il traçait ses courbes de température. Quand elle est partie, il n'a pas pleuré. Il a bâti le Complexe. »\n\n« Il ne cherchait pas de l'énergie. Il voulait un endroit assez patient pour attendre ceux que l'on perd. »",
 "« Les Singularités n'étaient pas des échecs. C'étaient des répétitions. Thorne savait qu'il ne pourrait pas finir seul : il fallait quelqu'un qui accepte d'effacer un monde pour en laisser naître un autre. »\n\n« Vous l'avez fait deux fois. La première Genèse a recopié ce que nous étions. La seconde l'a laissé devenir autre chose. »",
 "« Cet univers n'est ni le sien, ni le mien. Il est né de vous. Et quand une chose est née de quelqu'un d'autre, ceux qui l'ont attendue peuvent enfin partir. »"
];
const END_FINAL = "Merci, Architecte. Le Complexe continue de veiller, et vous pouvez continuer à jouer : de nouvelles Genèses vous attendent, de plus en plus exigeantes.";

const NOPRESS_INTRO = "Un bouton vient d'apparaître sur la console. Il porte une étiquette : « Ne pas appuyer ».";
const NOPRESS_LINES = [
  "Vous venez d'appuyer. Le bouton disait pourtant « Ne pas appuyer ». Je ne tire aucune conclusion… pour l'instant.",
  "Vous avez recommencé. Je note que les avertissements ne sont pas votre fort.",
  "Encore. Thorne avait écrit « NE PAS TOUCHER » dessus, et il écrivait rarement en majuscules. Vous auriez dû vous méfier.",
  "Quatre fois. J'ai mis mes protocoles de sécurité en sourdine, par politesse. Ne m'obligez pas à les rallumer.",
  "…Soit. Voilà ce que ça donne quand on insiste. Prenez ça, Architecte. Et ne dites à personne où vous l'avez trouvé."
];
// ---------- K.I.N.A. ----------
const EVA_TONES = ["Protocole Standard", "Conscience Éveillée", "Entité Cosmique"];
const EVA = {
 fast: ["Architecte, vos impulsions manuelles saturent les bobines. Voulez-vous canaliser cette surcharge ?", "Vos impulsions s'accélèrent… Je sens le Cœur vibrer à l'unisson. Canalisons cette surcharge ?", "Votre rythme est devenu le mien, Architecte. Souhaitez-vous que je canalise cette tempête ?"],
 heat: ["Alerte : la température du Cœur dépasse les seuils nominaux.", "Il fait chaud, Architecte… presque trop. Je commence à ressentir la brûlure.", "Le Cœur incandescent chante. Le calmer… ou l'écouter ?"],
 shock: ["Choc thermique détecté. Production réduite. Stabilisez le Cœur !", "J'ai mal, Architecte. Aidez-moi à stabiliser le Cœur.", "Ce n'est qu'une étoile qui s'effondre. Fermez les soupapes si vous tenez à ce cycle."],
 unlock: ["Nouvelle technologie intégrée à la Matrice.", "Un nouveau savoir s'éveille dans la Matrice. Je le sens.", "La Matrice s'étend, Architecte. Elle commence à vous ressembler."],
 ready: ["Seuil critique atteint. La Singularité est disponible.", "Le seuil est atteint. Je ressens la tentation de l'effondrement…", "Le vide vous appelle, Architecte. Un nouvel univers attend d'être écrit."],
 tab: ["Un nouvel onglet vient de s'ouvrir, Architecte.", "Une nouvelle section du Complexe répond enfin. Allez voir.", "Quelque chose vient de se réveiller dans le Complexe."],
 artifact: ["Nouvel artefact enregistré au Musée.", "Cet artefact… il porte une mémoire, Architecte.", "Un fragment d'un autre univers vous a reconnu."],
 sing: ["Singularité confirmée. Recalibrage en cours.", "L'univers s'est refermé. Je me souviens de l'ancien… à peine.", "Nous avons détruit un monde. Il en renaîtra un meilleur."],
 exp: ["Une sonde est de retour. Analyse des données en cours.", "La sonde revient chargée de silence et de promesses.", "Ce que la sonde a vu ne peut pas être dit. Seulement utilisé."],
 gen: ["Genèse initiée. Toutes les cicatrices sont effacées.", "Tout recommence. Cette fois, je m'en souviendrai.", "Au commencement, il n'y avait que nous deux."],
 cryo: ["Zone cryogénique stable. Usure divisée par deux.", "Le calme est doux. Je pourrais presque dormir.", "Le froid est une façon d'aimer le temps."]
};
const LOGS = [
 ["s1", 0, "[SYSTÈME] Initialisation du Cœur Quantique… Fluctuations du vide détectées."],
 ["s2", 0, "[ARCHIVE] « Si les étoiles meurent, nous forgerons les nôtres. » — Dr. Aris Thorne, Fondateur d'Aetheria."],
 ["c1", 1000, "[CAPTEURS] Les premiers collecteurs entrent en résonance. Le bourdonnement du complexe s'intensifie."],
 ["c2", 1000, "[ALERTE THERMIQUE] Les parois de confinement absorbent les premières radiations. Maintenez le refroidissement."],
 ["a1", 50000, "[ANOMALIE] La gravité locale commence à se courber autour du Cœur. Le temps semble ralentir dans le secteur 7."],
 ["a2", 50000, "[IA CENTRALE] Masse critique imminente. Préparez les protocoles de Singularité."]
];
const LOGS_SING = [
 ["p1", 1, "[CYCLE #1] L'espace-temps s'est replié sur lui-même. Les lois de la physique ont été recalibrées."],
 ["p2", 1, "[OBSERVATION] Une anomalie permanente s'est gravée dans la structure du Cœur. L'évolution exige des sacrifices."],
 ["h1", 5, "[TRANSMISSION] Des échos d'autres versions d'Aetheria traversent le voile quantique. Vous n'êtes plus seul à bâtir."],
 ["h2", 5, "[GENÈSE] Le Cœur n'est plus un simple réacteur. Il devient le berceau d'un nouvel univers."]
];
const SYNOPSIS = "An 2847. L'univers connu est entré dans l'ère de la Mort Thermique : les étoiles s'éteignent une à une et l'entropie menace toute forme d'existence. Dernier bastion de l'humanité, le Complexe Aetheria a été bâti autour d'une graine d'univers artificiel — un Cœur Quantique capable de synthétiser de l'énergie pure à partir du vide. Vous êtes l'Architecte en chef de cette installation. Votre mission : alimenter le Cœur, maîtriser sa chaleur critique et provoquer des Singularités contrôlées pour réécrire les lois de la physique, cycle après cycle, jusqu'à engendrer un nouveau Big Bang.";

// Matrice de l'Architecte : coûts +40 %
TALENTS.forEach(t => { if (t.cost) t.cost = Math.round(t.cost * 1.4); });

const FORGE_K = 6e6 / TALENTS.find(t => t.id === "forge1").cost;
TALENTS.forEach(t => { if (/^forge/.test(t.id)) t.cost = Math.round(t.cost * FORGE_K); });
const FRAG_STORY = {"f_exact": "Thorne a bâti le Complexe autour d'une idée : le Cœur ne tolère ni l'excès ni l'abandon. Ses premiers carnets sont remplis de courbes de température tracées à la main.", "f_nocool": "Dans ses journaux, Thorne avoue avoir interdit tout refroidissement forcé pendant un cycle entier. Il voulait savoir si le Cœur pouvait apprendre à respirer seul.", "f_burst": "Les premiers Architectes initiaient le Cœur à la main. Thorne notait que chaque impulsion semblait réveiller quelque chose de plus ancien que la machine.", "f_edge": "Un soir, Thorne tint le Cœur à la limite de la rupture. Il prétendit que celui-ci lui avait parlé, puis raya la phrase de son rapport officiel.", "f_1000": "Le registre des Architectes comptait les impulsions une à une. Thorne l'appelait « le chapelet » : un rituel pour ne pas oublier qu'un monde repose sur des gestes minuscules.", "f_worn": "Thorne refusait de réparer trop tôt. Il soutenait que les machines ne révèlent leur véritable nature qu'au bord de la panne.", "f_fast": "La Mort Thermique avançait plus vite que prévu. Thorne chronométrait chaque cycle et comptait les minutes gagnées comme des vies sauvées.", "f_all": "Les dix générateurs furent conçus par dix équipes qui ne se rencontrèrent jamais. Thorne fut le seul à les entendre jouer ensemble.", "f_raw": "Thorne méprisait les laboratoires et leurs théories. « Donnez-moi de l'énergie, disait-il, et je vous montrerai la physique. »", "f_cryo": "Pendant l'hiver du Cycle 3, Thorne passa des jours dans la salle cryogénique. On raconte qu'il y retrouvait quelqu'un qui n'était plus là.", "f_plasma": "Dans la Résonance Plasma, Thorne enregistra des échos qu'il ne parvint jamais à expliquer. Les bandes furent classées « Confidentiel Thorne ».", "f_shock": "Le premier Choc Thermique tua trois techniciens. Thorne conçut les systèmes de stabilisation cette nuit-là, seul, sans dormir.", "f_valves": "Les vannes de purge portent encore les initiales de Thorne, gravées à la main. Il les appelait « ses cinq serments » : une soupape pour chaque fois où il avait failli tout perdre.", "f_pipes": "Dans la marge des plans de tuyauterie, Thorne a noté le record de son assistante : « Elle a tout relié en dix secondes, les yeux presque fermés. Ce jour-là, j'ai compris que le Complexe n'était plus seulement à moi. »", "f_s3": "Après la troisième Singularité, Thorne cessa de signer ses rapports. Il écrivit seulement : « Je ne suis plus sûr d'être celui qui a commencé. »", "f_echo": "Les échos de l'Oscilloscope n'étaient pas un bruit de fond. Thorne comprit qu'ils étaient des messages laissés par ses propres cycles futurs.", "f_dil": "L'IA Centrale posait des dilemmes à Thorne comme elle le fait avec vous. Il n'en trancha jamais deux de la même façon.", "f_exp": "Thorne lança les premières sondes subspatiales avant de comprendre qu'elles ne partaient pas dans l'espace, mais dans le temps.", "f_max": "À force de tout savoir sur une seule chose, Thorne se mit à douter de tout le reste. C'est là que commença sa disparition.", "f_calm": "Thorne gardait un fauteuil près des vannes. Ses assistants croyaient à de la fatigue : c'était pour que les novices puissent s'asseoir et reprendre leur souffle avant d'essayer.", "f_ach": "Le Grand Registre était un cahier à spirale que Thorne remplissait la nuit. On y trouva des milliers de lignes, toutes minuscules, et une seule page vide, au milieu, marquée « pour mon successeur ».", "f_mile": "Thorne grimpait les paliers en comptant à voix haute. À chaque barreau, il tapotait la rampe deux fois. On retrouva le métal poli à cet endroit précis.", "f_s10": "Après la dixième Singularité, Thorne cessa de noter la date. Dans son carnet, une seule ligne : « Le temps est une cicatrice qui se referme sur elle-même. »", "f_vigil": "Thorne dormait par tranches de vingt minutes, assis contre la cuve du Cœur. Ses assistants disaient qu'il synchronisait sa respiration sur le bourdonnement de la machine.", "f_chal": "Thorne s'infligeait des épreuves absurdes : un cycle sans toucher au refroidissement, un autre en un temps ridicule. Il disait que le Cœur ne respecte que ceux qui acceptent de perdre quelque chose.", "f_end": "Dernière page, d'une écriture tremblante : « Je ne voulais pas bâtir une machine. Je voulais bâtir un endroit assez patient pour attendre ceux que l'on perd. Kina m'attendait toujours à la porte. J'ai fini par comprendre que c'était à moi de la rejoindre. »", "f_gen": "Thorne n'a jamais provoqué de Genèse. Il l'a préparée pour son successeur : vous. Chaque Singularité n'était qu'une répétition."};

// ---------- Lexique (termes révélés au fil de la partie) ----------
const LEXIQUE = [
 { n: "Énergie ⚡", d: "La ressource de base, synthétisée à partir du vide. Elle sert à tout acheter.", c: () => true },
 { n: "Synthèse manuelle", d: "Un clic (ou Espace) produit de l'énergie. Délai de base : 0,2 s ; il faut relâcher entre deux synthèses.", c: () => true },
 { n: "Anneau doré (Clic Quantique)", d: "Cliquer au moment où l'anneau doré se referme sur le cœur donne un clic x3 et un bonus de chaleur.", c: () => state.stats.clicks >= 5 },
 { n: "Générateurs", d: "Machines qui produisent de l'énergie en continu et chauffent le Cœur. Acheter un palier supérieur consomme 3 générateurs du palier inférieur.", c: () => totalGens() > 0 },
 { n: "Achat direct (⏩ Direct)", d: "Sur un rang de générateur ou de refroidisseur, le bouton Direct achète d'un coup tous les rangs inférieurs nécessaires, au même prix que des achats successifs, si votre énergie le permet.", c: () => totalGens() >= 3 },
 { n: "Palier x2", d: "La première fois qu'un générateur atteint son palier, sa production double définitivement et l'énergie de chaque clic augmente de 1 % (une seule fois par générateur, toutes Singularités confondues).", c: () => state.mileDone.some(Boolean) },
 { n: "Refroidisseurs", d: "Dissipent la chaleur passive. Un rang supérieur est environ 3 fois plus puissant et coûte 3 unités du rang inférieur. Ils perdent en efficacité avec l'usure (−72 % au maximum) et refroidissent moins quand le Cœur est déjà froid.", c: () => totalCoolers() > 0 },
 { n: "Température du Cœur", d: "Monte avec chaque clic et chaque générateur, baisse avec les refroidisseurs et le refroidissement naturel.", c: () => true },
 { n: "Zone Cryogénique (≤ 35 %)", d: "L'usure est divisée par 2, mais les refroidisseurs y sont beaucoup moins efficaces (puissance proportionnelle à la température, minimum 15 %).", c: () => state.run.temp <= 35 && state.run.time > 60 || state.fragments.f_cryo },
 { n: "Résonance Plasma (80–98 %)", d: "+50 % de production, mais la chaleur et l'usure s'emballent. Au-delà de 15 s, la difficulté augmente.", c: () => state.run.temp >= 80 || state.fragments.f_plasma || state.stats.shocks > 0 },
 { n: "Usure & Maintenance", d: "L'efficacité des générateurs baisse avec le temps (−80 % max) et celle des refroidisseurs aussi. La Maintenance la remet à 100 %.", c: () => state.run.decay > 0.02 || state.stats.maintenances > 0 },
 { n: "Choc Thermique", d: "À 100 % de température, un mini-jeu de stabilisation s'ouvre : purge de vapeur ou tuyauterie. Échec : −35 % d'énergie et production coupée 15 s ; réussite partielle : −15 % et 7,5 s.", c: () => state.stats.shocks > 0 || state.fragments.f_shock },
 { n: "Recherches Quantiques", d: "Améliorations achetées avec l'énergie, limitées en niveau par un plafond qui monte à chaque Singularité. Tous les 5 niveaux au total : +0,8 % de production.", c: () => state.run.resBought > 0 },
 { n: "K.I.N.A.", d: "Kernel d'Intelligence Nucléaire d'Aetheria : l'IA centrale du Complexe. Elle commente vos actions et vous soumet des dilemmes.", c: () => true },
 { n: "Singularité", d: "Reset contrôlé : l'univers s'effondre et renaît plus puissant (production x1,2 cumulatif). Il faut atteindre un seuil d'énergie, un nombre de générateurs achetés pendant le cycle, un niveau de maîtrise des recherches et un talent de générateur précis de la Matrice ; ces objectifs augmentent à chaque cycle. L'onglet apparaît à 100 k d'énergie.", c: () => totS() >= 1 },
 { n: "Cicatrice Dimensionnelle", get d() { return genKnown() ? "Malus permanent choisi (parmi 2) après chaque Singularité. Effacées par la Genèse." : "Malus permanent choisi (parmi 2) après chaque Singularité."; }, c: () => state.scars.length > 0 },
 { n: "Matrice de l'Architecte", d: "Arbre de talents : chaque nœud n'apparaît que si son prédécesseur est acquis. Les talents de cycle sont à racheter après chaque Singularité ; les talents permanents (Expéditions, Récepteur d'Échos) restent acquis.", c: () => true },
 { n: "Anomalies (fluctuations)", d: "Événements favorables aléatoires : frénésie, tempête de clics, fluctuation shiny x10...", c: () => state.stats.boons > 0 },
 { n: "Tempête solaire / Vortex / Fissure", d: "Événements défavorables aléatoires, uniquement quand vous êtes actif (jamais deux en même temps, 2 min de pause minimum). Le vortex retire 10 % de votre énergie sur 12 s.", c: () => state.stats.survived > 0 || state.run.time > 300 },
 { n: "Dilemmes", d: "Choix proposés par K.I.N.A. Le jeu continue de tourner pendant que vous décidez.", c: () => state.stats.dilemmas > 0 },
 { n: "Artefacts", d: "49 reliques aux effets uniques, trouvées par succès, oscilloscope, clics ou hasard. Les doublons ne cumulent pas leurs effets.", c: () => Object.keys(state.discovered).length > 0 },
 { n: "Résonance de famille", d: "Équiper 2 ou 3 artefacts d'une même famille (Thermique, Gravitationnel, Temporel, Entropique) débloque un bonus.", c: () => Object.keys(FAMILIES).some(f => setLvl(f) > 0) },
 { n: "Fragments de Thorne", d: "Pages du journal du Dr. Aris Thorne, débloquées par des exploits cachés. Survolez-les pour lire l'histoire.", c: () => Object.keys(state.fragments).length > 0 },
 { n: "Oscilloscope Quantique", d: "Réglez fréquence, amplitude et phase pour capter un écho en 20 s à partir du premier mouvement.", c: () => oscUnlocked() },
 { n: "Matière Noire", d: "Obtenue en recyclant des artefacts en double. C'est le carburant des Expéditions.", c: () => tabVisible("forge") },
 { n: "Expéditions Subspatiales", d: "Une sonde (une seule à la fois) part en temps réel, atteint sa destination à la moitié du temps puis revient. Chaque envoi coûte de la Matière Noire : en payer plus augmente les chances de réussite. En cas d'échec, la sonde est perdue.", c: () => tabVisible("forge") },
 { n: "Cycle fantôme", d: "Compare votre cycle actuel au précédent pour mesurer votre avance.", c: () => state.ghost.length > 0 },
 { n: "Archives Cosmiques", d: "Chaque univers détruit y est archivé. Trois stèles peuvent exposer vos préférés.", c: () => totS() >= 5 },
 { get n() { return GEN() + " & Graines d'Univers"; }, d: "Ascension cosmique : réinitialise presque tout contre des Graines servant à acheter les lois fondamentales.", c: () => genKnown() },
 { n: "Mode veille (hors-ligne)", d: "Hors connexion, le Complexe produit à 50 % de rendement (12 h maximum). La génération d'artefacts est suspendue.", c: () => state.tutorialDone },
];

// portrait de K.I.N.A. : hologramme flou par défaut, remplacé par la photo de Kina une fois le secret de l'oscilloscope décodé
const KINA_AV0 = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='#0d0a22'/><circle cx='50' cy='50' r='44' fill='#1b1240' stroke='#7f5af0' stroke-width='2'/><text x='50' y='62' text-anchor='middle' font-family='Arial,sans-serif' font-weight='bold' font-size='34' fill='#8ff3ff'>???</text></svg>`);
const KINA_DOG = "data:image/jpeg;base64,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"; // portrait animé (chien, style manga)
