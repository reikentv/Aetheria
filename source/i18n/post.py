import json
e=json.load(open('en.json',encoding='utf-8'))
fr=[("recherches, particules, bonus x2","recherches, bonus x2"),
("Vous conservez artefacts, isotopes, fréquences","Vous conservez artefacts, fréquences"),
("les recherches, les particules et les Cicatrices sont effacés. Vous conservez vos artefacts, isotopes, fréquences","les recherches et les Cicatrices sont effacés. Vous conservez vos artefacts, fréquences"),
("artefacts, isotopes, particules, fréquences, modules","artefacts, fréquences, modules"),
("énergie maximale, particule dominante et","énergie maximale et")]
en=[("research, particles, x2","research, x2"),
("You keep artifacts, isotopes, frequencies","You keep artifacts, frequencies"),
("research, particles and Scars are erased. You keep your artifacts, isotopes, frequencies","research and Scars are erased. You keep your artifacts, frequencies"),
("artifacts, isotopes, particles, frequencies","artifacts, frequencies"),
("maximum energy, dominant particle and","maximum energy and")]
n=0
for k,v in list(e.items()):
    for (a,b),(x,y) in zip(fr,en):
        if a in k:
            assert x in v,(x,v[:80]); e[k.replace(a,b)]=v.replace(x,y); n+=1
json.dump(e,open('en.json','w',encoding='utf-8'),ensure_ascii=False)
print('patched',n)
