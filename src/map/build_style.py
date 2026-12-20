import json
PAL={
 'light':dict(bg='#F1E7D6',water='#B4CAC6',waterline='#9DB7B2',park='#DDD5B8',wood='#D2C9A6',sand='#EEE3CC',
   building='#E6DDCE',building_line='#DACFBC',minor='#FFFDF8',minor_case='#E3D8C6',major='#F6E6C2',major_case='#E0CDA2',
   motorway='#F0D9A8',motorway_case='#D9C08E',path='#D9CDB9',rail='#C2B6A2',ink='#3B2418',ink2='#6E5442',ink3='#9A8470',
   halo='#F6EEE2',water_ink='#3E6F6A',boundary='#B9A99A',accent='#B83C26'),
 'dark':dict(bg='#17120E',water='#1E2C2B',waterline='#29403D',park='#231F16',wood='#262217',sand='#22231D',
   building='#211A15',building_line='#2C231C',minor='#30271F',minor_case='#1C1611',major='#3A3A2C',major_case='#24251C',
   motorway='#4A4430',motorway_case='#2C2A1E',path='#33291F',rail='#43382D',ink='#F1E6D6',ink2='#CBB79E',ink3='#9C8873',
   halo='#17120E',water_ink='#8FB9B3',boundary='#54473A',accent='#FF9479')}
F_REG=['Noto Sans Regular'];F_BOLD=['Noto Sans Bold'];F_IT=['Noto Sans Italic']
def z(*pairs,base=1.5):return ['interpolate',['exponential',base],['zoom'],*[v for p in pairs for v in p]]
def lz(*pairs):return ['interpolate',['linear'],['zoom'],*[v for p in pairs for v in p]]
MINOR=['in',['get','class'],['literal',['minor','service','street','living_street','residential','unclassified']]]
MAJOR=['in',['get','class'],['literal',['primary','secondary','tertiary','trunk']]]
MOTOR=['==',['get','class'],'motorway']
PATH=['in',['get','class'],['literal',['path','pedestrian','track']]]
RAIL=['in',['get','class'],['literal',['rail','transit']]]
def style(name,c):
 L=[]
 L.append({'id':'background','type':'background','paint':{'background-color':c['bg']}})
 L.append({'id':'landuse-residential','type':'fill','source':'ofm','source-layer':'landuse','filter':['in',['get','class'],['literal',['residential','suburb','neighbourhood']]],'paint':{'fill-color':c['bg']}})
 L.append({'id':'landcover-sand','type':'fill','source':'ofm','source-layer':'landcover','filter':['==',['get','class'],'sand'],'paint':{'fill-color':c['sand']}})
 L.append({'id':'park','type':'fill','source':'ofm','source-layer':'park','paint':{'fill-color':c['park']}})
 L.append({'id':'landcover-green','type':'fill','source':'ofm','source-layer':'landcover','filter':['in',['get','class'],['literal',['grass','wood','farmland','wetland']]],'paint':{'fill-color':['match',['get','class'],'wood',c['wood'],c['park']]}})
 L.append({'id':'landuse-green','type':'fill','source':'ofm','source-layer':'landuse','filter':['in',['get','class'],['literal',['cemetery','pitch','stadium','playground','garden']]],'paint':{'fill-color':c['park'],'fill-opacity':.8}})
 L.append({'id':'waterway','type':'line','source':'ofm','source-layer':'waterway','paint':{'line-color':c['water'],'line-width':z((12,.8),(18,6))}})
 L.append({'id':'water','type':'fill','source':'ofm','source-layer':'water','filter':['!=',['get','brunnel'],'tunnel'],'paint':{'fill-color':c['water'],'fill-outline-color':c['waterline']}})
 L.append({'id':'building','type':'fill','source':'ofm','source-layer':'building','minzoom':14,'paint':{'fill-color':c['building'],'fill-outline-color':c['building_line'],'fill-opacity':lz((14,0),(15,1))}})
 L.append({'id':'rail','type':'line','source':'ofm','source-layer':'transportation','minzoom':13,'filter':['all',RAIL,['!=',['get','brunnel'],'tunnel']],'paint':{'line-color':c['rail'],'line-width':z((13,.6),(18,2)),'line-dasharray':[3,2]}})
 L.append({'id':'path','type':'line','source':'ofm','source-layer':'transportation','minzoom':15,'filter':['all',PATH,['!=',['get','brunnel'],'tunnel']],'paint':{'line-color':c['path'],'line-width':z((15,.8),(18,2.5)),'line-dasharray':[2,1.5]}})
 for kind,flt,col,case,w in [('minor',MINOR,c['minor'],c['minor_case'],((12,.4),(14,1.6),(16,6),(18,18))),
                             ('major',MAJOR,c['major'],c['major_case'],((10,.8),(13,2.4),(16,10),(18,26))),
                             ('motorway',MOTOR,c['motorway'],c['motorway_case'],((8,.8),(12,2.4),(16,12),(18,30)))]:
  f=['all',flt,['!=',['get','brunnel'],'tunnel']]
  L.append({'id':f'road-{kind}-case','type':'line','source':'ofm','source-layer':'transportation','filter':f,'minzoom':12 if kind=='minor' else 8,
   'layout':{'line-cap':'round','line-join':'round'},'paint':{'line-color':case,'line-width':z(*[(a,b*1.35+.6) for a,b in w])}})
 for kind,flt,col,case,w in [('minor',MINOR,c['minor'],c['minor_case'],((12,.4),(14,1.6),(16,6),(18,18))),
                             ('major',MAJOR,c['major'],c['major_case'],((10,.8),(13,2.4),(16,10),(18,26))),
                             ('motorway',MOTOR,c['motorway'],c['motorway_case'],((8,.8),(12,2.4),(16,12),(18,30)))]:
  f=['all',flt,['!=',['get','brunnel'],'tunnel']]
  L.append({'id':f'road-{kind}','type':'line','source':'ofm','source-layer':'transportation','filter':f,'minzoom':12 if kind=='minor' else 8,
   'layout':{'line-cap':'round','line-join':'round'},'paint':{'line-color':col,'line-width':z(*w)}})
 L.append({'id':'boundary-arr','type':'line','source':'ofm','source-layer':'boundary','filter':['all',['>=',['get','admin_level'],8],['<=',['get','admin_level'],9]],'paint':{'line-color':c['boundary'],'line-width':lz((11,.6),(16,1.4)),'line-dasharray':[4,3],'line-opacity':.7}})
 halo={'text-halo-color':c['halo'],'text-halo-width':1.6,'text-halo-blur':.4}
 for g,pl in [('LineString','line'),('Point','point')]:
  L.append({'id':'water-name-'+pl,'type':'symbol','source':'ofm','source-layer':'water_name','filter':['==',['geometry-type'],g],'layout':{'text-field':['coalesce',['get','name:fr'],['get','name']],'text-font':F_IT,'text-size':lz((12,11),(17,15)),'symbol-placement':pl,'text-letter-spacing':.12},'paint':{'text-color':c['water_ink'],**halo}})
 L.append({'id':'waterway-name','type':'symbol','source':'ofm','source-layer':'waterway','minzoom':13,'layout':{'text-field':['coalesce',['get','name:fr'],['get','name']],'text-font':F_IT,'text-size':12,'symbol-placement':'line','text-letter-spacing':.1},'paint':{'text-color':c['water_ink'],**halo}})
 L.append({'id':'street-name','type':'symbol','source':'ofm','source-layer':'transportation_name','minzoom':14,'filter':['in',['get','class'],['literal',['minor','street','residential','tertiary','secondary','primary','trunk','living_street','pedestrian']]],
  'layout':{'text-field':['coalesce',['get','name:fr'],['get','name']],'text-font':F_REG,'text-size':lz((14,10),(18,14)),'symbol-placement':'line','text-max-angle':30,'text-padding':4},'paint':{'text-color':c['ink2'],**halo}})
 L.append({'id':'metro','type':'symbol','source':'ofm','source-layer':'poi','minzoom':13,'filter':['all',['==',['get','class'],'railway'],['in',['get','subclass'],['literal',['subway','station','halt','light_rail']]]],
  'layout':{'text-field':['coalesce',['get','name:fr'],['get','name']],'text-font':F_BOLD,'text-size':lz((13,10),(17,13)),'text-anchor':'top','text-offset':[0,.4],'text-max-width':8,'text-padding':6},'paint':{'text-color':c['ink'],**halo}})
 L.append({'id':'metro-dot','type':'circle','source':'ofm','source-layer':'poi','minzoom':13,'filter':['all',['==',['get','class'],'railway'],['in',['get','subclass'],['literal',['subway','station','halt','light_rail']]]],
  'paint':{'circle-radius':lz((13,2.5),(17,4.5)),'circle-color':c['ink'],'circle-stroke-color':c['halo'],'circle-stroke-width':1.5}})
 L.append({'id':'place-quarter','type':'symbol','source':'ofm','source-layer':'place','minzoom':13,'maxzoom':16.5,'filter':['in',['get','class'],['literal',['quarter','neighbourhood','suburb']]],
  'layout':{'text-field':['upcase',['coalesce',['get','name:fr'],['get','name']]],'text-font':F_BOLD,'text-size':lz((13,10),(16,12)),'text-letter-spacing':.18,'text-max-width':7,'text-padding':8},'paint':{'text-color':c['ink3'],**halo}})
 L.append({'id':'place-city','type':'symbol','source':'ofm','source-layer':'place','maxzoom':13,'filter':['in',['get','class'],['literal',['city','town']]],
  'layout':{'text-field':['coalesce',['get','name:fr'],['get','name']],'text-font':F_BOLD,'text-size':lz((8,13),(12,20)),'text-letter-spacing':.06},'paint':{'text-color':c['ink'],**halo}})
 return {'version':8,'name':f'Torréo {name}','metadata':{'torreo:palette':c},
  'sources':{'ofm':{'type':'vector','url':'https://tiles.openfreemap.org/planet','attribution':'<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'}},
  'glyphs':'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf','layers':L}
for n,c in PAL.items():
  json.dump(style(n,c),open(f'/home/claude/torreo-map/torreo-{n}.json','w'),ensure_ascii=False,indent=1)
print('ok')
