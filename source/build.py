import re
import os
d=os.path.dirname(os.path.abspath(__file__))+'/'
VER=open(d+'VERSION').read().strip()
rd=lambda f:open(d+f,encoding='utf-8').read()
fav="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='28' fill='%231a1033'/%3E%3Ccircle cx='32' cy='32' r='13' fill='%237f5af0'/%3E%3Ccircle cx='32' cy='32' r='22' fill='none' stroke='%232cb67d' stroke-width='3' stroke-dasharray='8 6'/%3E%3C/svg%3E"
import base64,json,os
DICT={l:json.load(open(d+'i18n/'+l+'.json',encoding='utf-8')) for l in ['en'] if os.path.exists(d+'i18n/'+l+'.json')}
vid=base64.b64encode(open(d+'assets/aetheria_fin_dr_kina_fantome.mp4','rb').read()).decode()
html=f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8">
<meta name="screen-orientation" content="portrait"><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#0f0e17">
<title>AETHERIA : Genèse Quantique ({VER})</title>
<link rel="icon" href="{fav}">
<style>
{rd('base.css')}
{rd('extra.css')}
</style></head><body>
{rd('body.html')}
<script>

const I18N_DICT = {json.dumps(DICT,ensure_ascii=False)};
{rd('p0_i18n.js')}
const END_VIDEO_B64 = "{vid}";
{rd('p1_data.js')}
{rd('p2_core.js')}
{rd('p3_systems.js')}
{rd('p4_ui.js')}
{rd('p5_canvas_main.js')}
i18nInit();
</script></body></html>'''
html=html.replace('</body>\n<script>','<script>') if False else html
open(d+'../index.html','w',encoding='utf-8').write(html)
print(len(html))
