import json
e=json.load(open('en.json',encoding='utf-8'))
P={
"Hangar d'Expéditions":"Expedition Hangar",
"Débloque les Expéditions : envoyez une sonde explorer le vide, avec la Matière Noire comme carburant.":"Unlocks Expeditions: send a probe to explore the void, with Dark Matter as fuel.",
"Thermostat d'Aris":"Aris's Thermostat",
"Maintient la température du Cœur entre 75 % et 85 % avec de petites fluctuations naturelles : plus de Choc Thermique. L'usure continue. Artefact unique, perdu à chaque Genèse.":"Keeps the Core's temperature between 75% and 85% with small natural fluctuations: no more Thermal Shock. Wear continues. Unique artifact, lost at every Genesis.",
"Aris l'avait bricolé après avoir tout vu brûler. Il ne règle pas la chaleur : il la fait respirer.":"Aris tinkered it together after watching everything burn. It does not control the heat: it lets it breathe.",
"min — Éclats de recherche (+2 niveaux) ou refroidissement instantané (−60 %).":"min — Research shards (+2 levels) or instant cooling (−60%).",
"niveaux de recherche ou −60 % de température":"research levels or −60% temperature",
"min — Journal exclusif de la Nébuleuse et Matière Noire.":"min — Exclusive Nebula log and Dark Matter.",
"à +14 Matière Noire et un journal exclusif":"to +14 Dark Matter and an exclusive log",
"h — 60 % : artefact Rare ou mieux. Sinon : +4 % permanents à toutes les stats.":"h — 60%: Rare or better artifact. Otherwise: +4% permanent to all stats.",
"d'un artefact Rare ou mieux, sinon +4 % permanents":"of a Rare or better artifact, otherwise +4% permanent",
"L'Expédition perdue":"The Lost Expedition",
"h — Un signal très ancien, signé « A.T. ». Elle ramène un objet laissé par Aris.":"h — A very old signal, signed “A.T.”. It brings back an object left by Aris.",
"Le Thermostat d'Aris (artefact unique)":"Aris's Thermostat (unique artifact)",
"Standard":"Standard","Renforcé":"Reinforced","Maximal":"Maximum",
"Capitaine B-0RIS":"Captain B-0RIS","Mécano RouiLLe":"Mechanic RustY","Navigatrice N4V":"Navigator N4V",
"Départ confirmé. Cap sur le secteur Alpha. Tout le monde a bouclé sa ceinture ?":"Departure confirmed. Heading for sector Alpha. Everyone buckled up?",
"J'ai trouvé une vis en trop. Je préfère ne pas savoir d'où elle vient.":"I found an extra screw. I'd rather not know where it came from.",
"Approche du secteur. Les instruments captent des éclats stables.":"Approaching the sector. Instruments are picking up stable shards.",
"Arrivés. On ramasse ce qu'on peut et on rentre. Demi-tour.":"We're here. We grab what we can and head back. Turning around.",
"J'ai compté les étoiles. Il y en a beaucoup. Je n'ai pas fini.":"I counted the stars. There are a lot. I haven't finished.",
"Je vous rassure : on n'est pas perdus. On explore avec enthousiasme.":"Rest assured: we're not lost. We're exploring with enthusiasm.",
"Les moteurs tiennent. Les soudures aussi, contre toute attente.":"The engines are holding. So are the welds, against all odds.",
"Le Complexe est en vue. Cargaison à bord.":"The Complex is in sight. Cargo on board.",
"Départ pour la Nébuleuse Oubliée. La sonde dérive doucement.":"Departing for the Forgotten Nebula. The probe drifts gently.",
"Cette nébuleuse a une odeur de chaussette. Je n'ai pas de nez. Je précise.":"This nebula smells like a sock. I have no nose. Just saying.",
"La nébuleuse chante. Elle connaît nos noms. Je préfère ne pas répondre.":"The nebula is singing. It knows our names. I'd rather not answer.",
"Arrivés. Quelqu'un a laissé une lanterne allumée dans le vide.":"We're here. Someone left a lantern lit in the void.",
"Réparation express : j'ai tapé dessus. Ça marche, c'est suspect.":"Express repair: I hit it. It works, which is suspicious.",
"Les étoiles de ce secteur sont rangées en cercle. Ce n'est pas un hasard.":"The stars in this sector are arranged in a circle. This is no accident.",
"J'ai trouvé de la Matière Noire. Elle est noire. Voilà, c'est tout.":"I found Dark Matter. It's dark. That's it, that's all.",
"Retour au Complexe. Le journal de bord est complet.":"Back at the Complex. The logbook is complete.",
"Cap sur la Faille du Néant. Ne regardez pas vers le bas.":"Heading for the Rift of Nothingness. Don't look down.",
"Question : le néant, c'est comme le vide, mais avec plus d'attitude ?":"Question: is nothingness like the void, but with more attitude?",
"Les lectures sont impossibles. Le vide ici a une forme.":"Readings are impossible. The void here has a shape.",
"Arrivés au bord de la Faille. Silence total. Il écoute.":"We've reached the edge of the Rift. Total silence. It's listening.",
"On a perdu un boulon dans la Faille. Il reviendra peut-être mieux.":"We lost a bolt in the Rift. It may come back better.",
"On s'éloigne. La Faille nous regarde partir.":"We're pulling away. The Rift watches us leave.",
"Si quelqu'un demande, on n'a jamais eu peur. Jamais.":"If anyone asks, we were never scared. Never.",
"Coque intacte. Étonnant, vu ce qu'on a traversé.":"Hull intact. Surprising, given what we went through.",
"Signal reçu : « A.T. ». Départ immédiat. Cette fois, on ne rentre pas sans réponse.":"Signal received: “A.T.”. Departing immediately. This time, we don't come back without an answer.",
"Je n'ai pas peur. C'est juste mon ventilateur qui tremble.":"I'm not scared. It's just my fan trembling.",
"Nous sommes plus loin que toute carte. Il n'y a plus de noms ici.":"We are farther than any map. There are no names here anymore.",
"Quelqu'un a pris mon tournevis ? Ah non, il est dans ma main. Continuons.":"Did someone take my screwdriver? Oh no, it's in my hand. Let's continue.",
"Arrivés. Il y a une lampe, posée là, allumée. Elle nous attendait.":"We're here. There's a lamp, sitting there, lit. It was waiting for us.",
"L'objet porte des initiales : A.T. Il est intact.":"The object bears initials: A.T. It is intact.",
"On rapporte un truc brillant. Personne ne le touche. Surtout pas PiPo.":"We're bringing back something shiny. Nobody touches it. Especially not PiPo.",
"Le Thermostat d'Aris est à bord. Retour au Complexe.":"Aris's Thermostat is on board. Returning to the Complex.",
"Capitaine : si vous lisez ceci, dites à K.I.N.A. que j'ai bien rangé la cabine.":"Captain: if you read this, tell K.I.N.A. I tidied the cabin.",
"La nébuleuse m'a appelé par mon nom. Je crois que je vais répondre…":"The nebula called me by name. I think I'm going to answer…",
"Je vois le fond de la Faille. Il est très… poli. Fin de transmission.":"I can see the bottom of the Rift. It's very… polite. End of transmission.",
"Le signal d'Aris vient de se taire. Si quelqu'un lit ceci : continuez.":"Aris's signal just went silent. If anyone reads this: keep going.",
"Obtenue en recyclant des artefacts en double. C'est le carburant des Expéditions.":"Obtained by recycling duplicate artifacts. It is the fuel for Expeditions.",
"Une sonde (une seule à la fois) part en temps réel, atteint sa destination à la moitié du temps puis revient. Chaque envoi coûte de la Matière Noire : en payer plus augmente les chances de réussite. En cas d'échec, la sonde est perdue.":"A probe (one at a time) travels in real time, reaches its destination halfway through the timer, then comes back. Each launch costs Dark Matter: paying more raises the success chance. On failure, the probe is lost.",
"Arbre de talents : chaque nœud n'apparaît que si son prédécesseur est acquis. Les talents de cycle sont à racheter après chaque Singularité ; les talents permanents (Expéditions, Récepteur d'Échos) restent acquis.":"Talent tree: each node only appears once its predecessor is acquired. Cycle talents must be bought again after every Singularity; permanent talents (Expeditions, Echo Receiver) stay acquired.",
"Pas assez de Matière Noire pour armer la sonde.":"Not enough Dark Matter to arm the probe.",
"Signal perdu : la sonde ne reviendra pas.":"Signal lost: the probe will not return.",
"{0} Expédition perdue : la sonde ne reviendra pas.":"{0} Expedition lost: the probe will not return.",
"Éclats de recherche : +2 niveaux ({0}).":"Research shards: +2 levels ({0}).",
"Éclats de recherche : +1 niveau ({0}).":"Research shards: +1 level ({0}).",
"Refroidissement instantané : température −60 %.":"Instant cooling: temperature −60%.",
"Bonus permanent : +{0} % sur toutes les stats.":"Permanent bonus: +{0}% to all stats.",
"Cap de bonus atteint : +20 Matière Noire.":"Bonus cap reached: +20 Dark Matter.",
"Artefact unique rapporté : Thermostat d'Aris.":"Unique artifact brought back: Aris's Thermostat.",
"K.I.N.A.] L'objet porte les initiales A.T. Il maintient le Cœur en équilibre : la chaleur respire enfin.":"K.I.N.A.] The object bears the initials A.T. It keeps the Core in balance: the heat finally breathes.",
"Le Thermostat d'Aris est déjà à bord.":"Aris's Thermostat is already on board.",
"Singularité #{0} requise":"Singularity #{0} required",
"Envoi unique":"Single launch","Récompense (succès)":"Reward (success)",
"Signal perdu.":"Signal lost.","Aucune expédition en cours.":"No expedition in progress.",
"Journal de bord de l'équipage":"Crew logbook","La sonde est perdue.":"The probe is lost.",
"Aller":"Outbound","Retour":"Return","{0} • retour dans {1}":"{0} • back in {1}",
"Voir le résultat":"See the result","Journal de bord : {0}":"Logbook: {0}",
"Destination":"Destination","Base":"Base","aucune sonde en mer":"no probe at sea",
"Signal perdu":"Signal lost","En route…":"En route…","cargaison à bord":"cargo on board",
"Les Expéditions":"Expeditions","Matière Noire et risque":"Dark Matter and risk","Le résultat est décidé au départ.":"The outcome is decided at launch.",
"Envoyez une sonde explorer le vide : elle voyage en temps réel, même hors-ligne, atteint sa destination à la moitié du temps puis revient avec des récompenses (éclats de recherche, matière noire, artefacts, bonus permanents).":"Send a probe to explore the void: it travels in real time, even offline, reaches its destination halfway through the timer, then returns with rewards (research shards, dark matter, artifacts, permanent bonuses).",
"Chaque envoi coûte de la Matière Noire, obtenue en recyclant les artefacts en double (Codex > Musée). Engager plus de Matière Noire augmente les chances de réussite : les taux sont affichés sur chaque bouton. En cas d'échec, la sonde est perdue et la Matière Noire aussi.":"Each launch costs Dark Matter, obtained by recycling duplicate artifacts (Codex > Museum). Committing more Dark Matter raises the success chance: the rates are shown on each button. On failure, the probe is lost, and so is the Dark Matter.",
"Le journal de l'équipage":"The crew logbook",
"Pendant le voyage, l'équipage de robots écrit dans son journal de bord. Certains messages sont sérieux, d'autres beaucoup moins.":"During the trip, the robot crew writes in its logbook. Some messages are serious, others much less so.",
"{0} {1} : signal perdu…":"{0} {1}: signal lost…",
"Envoyez une sonde explorer le vide (temps réel, même hors-ligne). La Matière Noire, obtenue en recyclant des artefacts en double, sert de carburant : en engager plus augmente les chances de réussite.":"Send a probe to explore the void (real time, even offline). Dark Matter, obtained by recycling duplicate artifacts, serves as fuel: committing more raises the success chance.",
"Destinations":"Destinations","Disposition PC":"PC layout","Expéditions":"Expeditions",
}
# textes modifiés : dérivés des anciennes traductions
D=[("fréquences, modules, archives et lois. Chaque Genèse","artifacts, frequencies, modules, archives and laws","artifacts (except Aris's Thermostat), frequencies, archives and laws","Vous conservez artefacts (sauf le Thermostat d'Aris), fréquences, archives et lois. Chaque Genèse multiplie aussi votre production par 3 de façon permanente."),
]
n=0
for k,v in P.items(): e[k]=v; n+=1
def derive(oldsub, oen, nen, newkey_fn):
    c=0
    for k,v in list(e.items()):
        if oldsub in k and oen in v:
            nk=newkey_fn(k); e[nk]=v.replace(oen,nen); c+=1
    return c
c=0
c+=derive("fréquences, modules, archives et lois","artifacts, frequencies, modules, archives and laws","artifacts (except Aris's Thermostat), frequencies, archives and laws",lambda k:k.replace("artefacts, fréquences, modules, archives et lois","artefacts (sauf le Thermostat d'Aris), fréquences, archives et lois").replace("vos artefacts, fréquences, modules, archives et lois","vos artefacts (sauf le Thermostat d'Aris), fréquences, archives et lois"))
c+=derive("Vous conservez vos artefacts, fréquences, modules, archives","your artifacts, frequencies, modules, archives and laws","your artifacts (except Aris's Thermostat), frequencies, archives and laws",lambda k:k.replace("vos artefacts, fréquences, modules, archives et lois","vos artefacts (sauf le Thermostat d'Aris), fréquences, archives et lois"))
c+=derive("artefacts, isotopes, particules","x","y",lambda k:k)
c+=derive("multiplicateur de production, artefacts, fréquences, modules et talents permanents","artifacts, frequencies, modules and permanent talents","artifacts, frequencies and permanent talents",lambda k:k.replace("artefacts, fréquences, modules et talents permanents","artefacts, fréquences et talents permanents"))
print(n,c)
json.dump(e,open('en.json','w',encoding='utf-8'),ensure_ascii=False)
e=json.load(open('en.json',encoding='utf-8'))
e["Arbre de talents : chaque nœud n'apparaît que si son prédécesseur est acquis. Les talents de cycle sont à racheter après chaque Singularité ; les talents permanents (Expéditions, Récepteur d'Échos) restent acquis."]="Talent tree: each node only appears once its predecessor is acquired. Cycle talents must be bought again after every Singularity; permanent talents (Expeditions, Echo Receiver) stay acquired."
e["colonnes (avec le lore)"]="columns (with the lore)"
e["colonnes (classique)"]="columns (classic)"
json.dump(e,open('en.json','w',encoding='utf-8'),ensure_ascii=False)
e=json.load(open('en.json',encoding='utf-8'))
e.update({"Derniers déblocages":"Latest unlocks","Rien de débloqué pour l'instant.":"Nothing unlocked yet.","🏆 Succès : {0}":"🏆 Achievement: {0}","🔮 Artefact : {0}":"🔮 Artifact: {0}","🌳 Talent : {0}":"🌳 Talent: {0}","📂 Onglet : {0}":"📂 Tab: {0}","Succès : {0}":"Achievement: {0}","Artefact : {0}":"Artifact: {0}","Talent : {0}":"Talent: {0}","Onglet : {0}":"Tab: {0}"})
json.dump(e,open('en.json','w',encoding='utf-8'),ensure_ascii=False)
e=json.load(open('en.json',encoding='utf-8'))
e.update({"🔮 Artefact en double : {0}":"🔮 Duplicate artifact: {0}","Artefact en double : {0}":"Duplicate artifact: {0}","📖 Fragment : {0}":"📖 Fragment: {0}","Fragment : {0}":"Fragment: {0}","〰️ Fréquence : {0}":"〰️ Frequency: {0}","Fréquence : {0}":"Frequency: {0}","🌱 Loi : {0}":"🌱 Law: {0}","Loi : {0}":"Law: {0}","🩸 Cicatrice : {0}":"🩸 Scar: {0}","Cicatrice : {0}":"Scar: {0}"})
json.dump(e,open('en.json','w',encoding='utf-8'),ensure_ascii=False)
e=json.load(open('en.json',encoding='utf-8'))
e.update({"🛠️ Mode admin":"🛠️ Admin mode","Ctrl + Alt + K + I + N + A pour fermer.":"Ctrl + Alt + K + I + N + A to close."})
json.dump(e,open('en.json','w',encoding='utf-8'),ensure_ascii=False)
e=json.load(open('en.json',encoding='utf-8'))
e.update({"🛰️ Sonde en mer : attendez son retour pour en envoyer une autre.":"🛰️ Probe at sea: wait for its return before sending another.","Sonde en mer : attendez son retour pour en envoyer une autre.":"Probe at sea: wait for its return before sending another.","🛰️ Expédition réussie : {0}":"🛰️ Expedition succeeded: {0}","Expédition réussie : {0}":"Expedition succeeded: {0}"})
json.dump(e,open('en.json','w',encoding='utf-8'),ensure_ascii=False)
