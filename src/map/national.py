"""Réglages du fond de carte à l'échelle de la France (à relancer après build_style.py)."""
import json,os
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for n,c in(('light','#A98B6E'),('dark','#7A6250')):
    f=f'{R}/map/torreo-{n}.json';s=json.load(open(f));s['layers']=[l for l in s['layers'] if l['id']!='boundary-country']
    L={l['id']:l for l in s['layers']}
    L['place-city']['minzoom']=9;L['water-name-point']['minzoom']=9;L['water-name-line']['minzoom']=9;L['boundary-arr']['minzoom']=10
    for i in('landcover-green','park'):L[i]['paint']['fill-opacity']=['interpolate',['linear'],['zoom'],5,.3,9,.6,12,1]
    k=[l['id'] for l in s['layers']].index('boundary-arr')
    s['layers'].insert(k,{'id':'boundary-country','type':'line','source':'ofm','source-layer':'boundary','maxzoom':12,'filter':['all',['==',['get','admin_level'],2],['!=',['get','maritime'],1]],'layout':{'line-join':'round'},'paint':{'line-color':c,'line-width':['interpolate',['linear'],['zoom'],4,1.2,9,2.2]}})
    json.dump(s,open(f,'w'),ensure_ascii=False,separators=(',',':'))
