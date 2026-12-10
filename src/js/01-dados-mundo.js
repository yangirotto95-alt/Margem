// Subestações, subáreas, linhas, gasodutos, contorno do Brasil e projeção do mapa
// ===================== Dados do mundo =====================
const SES = [
 {id:'gilbues',n:'Gilbués II',uf:'PI',lon:-45.34,lat:-9.83,m:600,ghi:6.0,v:7.2,gas:0,pop:0},
 {id:'sjpiaui',n:'São João do Piauí',uf:'PI',lon:-42.25,lat:-8.36,m:450,ghi:6.1,v:8.8,gas:0,pop:0},
 {id:'juazeiro',n:'Juazeiro III',uf:'BA',lon:-40.5,lat:-9.43,m:300,ghi:6.2,v:7.9,gas:0,pop:1},
 {id:'bjlapa',n:'Bom Jesus da Lapa II',uf:'BA',lon:-43.42,lat:-13.25,m:500,ghi:6.2,v:6.8,gas:0,pop:0},
 {id:'igapora',n:'Igaporã III',uf:'BA',lon:-42.7,lat:-14.0,m:350,ghi:6.0,v:9.0,gas:0,pop:0},
 {id:'ourolandia',n:'Ourolândia II',uf:'BA',lon:-41.07,lat:-10.96,m:400,ghi:5.9,v:8.9,gas:0,pop:0},
 {id:'morro',n:'Morro do Chapéu II',uf:'BA',lon:-41.15,lat:-11.55,m:150,ghi:5.8,v:9.3,gas:0,pop:0},
 {id:'camacari',n:'Camaçari IV',uf:'BA',lon:-38.32,lat:-12.7,m:300,ghi:5.5,v:6.2,gas:1,pop:2,pipe:'Malha Nordeste + terminal de GNL da Bahia'},
 {id:'milagres',n:'Milagres',uf:'CE',lon:-38.94,lat:-7.3,m:250,ghi:6.0,v:7.4,gas:0,pop:0},
 {id:'quixada',n:'Quixadá',uf:'CE',lon:-39.02,lat:-4.97,m:120,ghi:5.9,v:7.9,gas:0,pop:0},
 {id:'pecem',n:'Pecém II',uf:'CE',lon:-38.85,lat:-3.55,m:200,ghi:5.6,v:8.6,gas:1,pop:2,pipe:'Gasfor + terminal de GNL do Pecém'},
 {id:'acu',n:'Açu III',uf:'RN',lon:-36.9,lat:-5.58,m:180,ghi:5.9,v:9.4,gas:1,pop:0,pipe:'Nordestão (UPGN de Guamaré)'},
 {id:'campina',n:'Campina Grande III',uf:'PB',lon:-35.88,lat:-7.23,m:0,ghi:5.6,v:7.2,gas:1,pop:2,pipe:'Nordestão'},
 {id:'suape',n:'Suape III',uf:'PE',lon:-35.0,lat:-8.39,m:0,ghi:5.5,v:7.0,gas:1,pop:2,pipe:'Malha Nordeste'},
 {id:'garanhuns',n:'Garanhuns II',uf:'PE',lon:-36.49,lat:-8.89,m:90,ghi:5.5,v:8.1,gas:0,pop:1},
 {id:'janauba',n:'Janaúba 3',uf:'MG',lon:-43.3,lat:-15.8,m:450,ghi:6.1,v:6.6,gas:0,pop:0},
 {id:'pirapora',n:'Pirapora 2',uf:'MG',lon:-44.94,lat:-17.35,m:300,ghi:6.0,v:6.2,gas:0,pop:0},
 {id:'mclaros',n:'Montes Claros 2',uf:'MG',lon:-43.86,lat:-16.73,m:160,ghi:5.9,v:6.6,gas:0,pop:1},
 {id:'araraquara',n:'Araraquara 2',uf:'SP',lon:-48.18,lat:-21.79,m:350,ghi:5.3,v:5.6,gas:1,pop:1,pipe:'Gasbol'},
 {id:'assis',n:'Assis',uf:'SP',lon:-50.41,lat:-22.66,m:180,ghi:5.3,v:5.6,gas:0,pop:0},
 {id:'rioverde',n:'Rio Verde Norte',uf:'GO',lon:-50.9,lat:-17.8,m:220,ghi:5.6,v:5.8,gas:0,pop:0},
 {id:'fdias',n:'Fernão Dias',uf:'SP',lon:-46.6,lat:-23.2,m:250,ghi:5.0,v:5.2,gas:1,pop:2,pipe:'Gasbol'},
 {id:'cpaulista',n:'Cachoeira Paulista',uf:'SP',lon:-45.0,lat:-22.66,m:200,ghi:5.0,v:5.3,gas:1,pop:1,pipe:'Gasoduto Rio–São Paulo'},
 {id:'macae',n:'Macaé',uf:'RJ',lon:-41.78,lat:-22.37,m:400,ghi:5.2,v:6.3,gas:1,pop:1,pipe:'Cabiúnas · gás do pré-sal'},
 {id:'areia',n:'Areia',uf:'PR',lon:-51.9,lat:-25.9,m:200,ghi:4.8,v:6.2,gas:0,pop:0},
 {id:'blumenau',n:'Blumenau',uf:'SC',lon:-49.07,lat:-26.9,m:150,ghi:4.5,v:6.0,gas:1,pop:2,pipe:'Gasbol (trecho Sul)'},
 {id:'gravatai',n:'Gravataí',uf:'RS',lon:-50.99,lat:-29.94,m:0,ghi:4.7,v:7.4,gas:1,pop:2,pipe:'Gasbol (trecho Sul)'},
 {id:'miracema',n:'Miracema',uf:'TO',lon:-48.39,lat:-9.56,m:280,ghi:5.6,v:5.6,gas:0,pop:0},
 {id:'imperatriz',n:'Imperatriz',uf:'MA',lon:-47.47,lat:-5.53,m:240,ghi:5.5,v:5.4,gas:0,pop:1},
 {id:'satlopes',n:'Santo Antônio dos Lopes',uf:'MA',lon:-44.37,lat:-4.87,m:250,ghi:5.6,v:6.0,gas:1,pop:0,pipe:'Gás onshore da Bacia do Parnaíba'},
 {id:'tucurui',n:'Tucuruí',uf:'PA',lon:-49.67,lat:-3.77,m:150,ghi:5.2,v:4.9,gas:0,pop:0},
 {id:'pvelho',n:'Coletora Porto Velho',uf:'RO',lon:-63.9,lat:-8.76,m:0,ghi:4.9,v:4.5,gas:0,pop:1}
];
const SE = Object.fromEntries(SES.map(s=>[s.id,s]));
// f = exposição ao vertimento do NE; ne = peso no balanço do Nordeste
const SUBS = [
 {id:'pisf',n:'Piauí–S. Francisco',f:1.1,ne:1,ses:['gilbues','sjpiaui','juazeiro']},
 {id:'bac',n:'Bahia Central',f:1.0,ne:1,ses:['ourolandia','morro','bjlapa','igapora']},
 {id:'rec',n:'Recôncavo',f:0.7,ne:1,ses:['camacari']},
 {id:'ce',n:'Ceará',f:1.15,ne:1,ses:['milagres','quixada','pecem']},
 {id:'lne',n:'Leste do NE',f:1.2,ne:1,ses:['acu','campina','suape','garanhuns']},
 {id:'nmg',n:'Norte de Minas',f:0.6,ne:0.5,ses:['janauba','pirapora','mclaros']},
 {id:'nor',n:'TO–MA–PA',f:0.3,ne:0,ses:['miracema','imperatriz','satlopes','tucurui']},
 {id:'spi',n:'Interior SP–GO',f:0.1,ne:0,ses:['araraquara','assis','rioverde']},
 {id:'spv',n:'Grande SP–Vale',f:0.05,ne:0,ses:['fdias','cpaulista']},
 {id:'rj',n:'Norte Fluminense',f:0.05,ne:0,ses:['macae']},
 {id:'sul',n:'Sul',f:0.15,ne:0,ses:['areia','blumenau','gravatai']},
 {id:'ro',n:'Rondônia',f:0.1,ne:0,ses:['pvelho']}
];
const SUB = Object.fromEntries(SUBS.map(s=>[s.id,s]));
const SUBOF = {}; SUBS.forEach(s=>s.ses.forEach(id=>SUBOF[id]=s.id));
const LINES = [['tucurui','imperatriz'],['imperatriz','miracema'],['imperatriz','satlopes'],['satlopes','sjpiaui'],['satlopes','pecem'],['miracema','gilbues'],['gilbues','bjlapa'],['gilbues','sjpiaui'],['sjpiaui','milagres'],['milagres','quixada'],['quixada','pecem'],['milagres','acu'],['milagres','campina'],['campina','suape'],['suape','garanhuns'],['garanhuns','juazeiro'],['juazeiro','sjpiaui'],['juazeiro','ourolandia'],['ourolandia','morro'],['morro','camacari'],['morro','bjlapa'],['bjlapa','igapora'],['igapora','janauba'],['janauba','mclaros'],['mclaros','pirapora'],['pirapora','araraquara'],['miracema','rioverde'],['rioverde','araraquara'],['araraquara','assis'],['araraquara','fdias'],['fdias','cpaulista'],['cpaulista','macae'],['cpaulista','pirapora'],['assis','areia'],['areia','blumenau'],['blumenau','gravatai'],['camacari','macae']];
const HVDC = [['pvelho','araraquara'],['tucurui','janauba']];
const PIPES = [
 {n:'Gasbol', p:[[-57.65,-19.0],[-54.6,-20.45],[-51.7,-20.8],[-48.18,-21.79],[-47.1,-22.8],[-46.6,-23.2],[-46.0,-23.4]]},
 {n:'Gasbol Sul', p:[[-47.1,-22.8],[-49.27,-25.43],[-49.07,-26.9],[-48.6,-27.6],[-50.99,-29.94]]},
 {n:'Rio–SP', p:[[-46.0,-23.4],[-45.0,-22.66],[-44.1,-22.5],[-43.2,-22.9],[-41.78,-22.37]]},
 {n:'Gasene', p:[[-41.78,-22.37],[-40.3,-20.3],[-39.9,-19.5],[-39.2,-17.0],[-38.38,-12.35]]},
 {n:'Malha Nordeste', p:[[-38.32,-12.7],[-38.38,-12.35],[-37.07,-10.9],[-35.95,-9.6],[-35.0,-8.39],[-34.86,-7.12],[-35.2,-5.8],[-36.32,-5.11],[-38.85,-3.55]]},
 {n:'', p:[[-34.86,-7.12],[-35.88,-7.23]]},
 {n:'', p:[[-36.32,-5.11],[-36.9,-5.58]]}
];
const LNG = [[-38.85,-3.55,'Pecém'],[-38.6,-12.85,'Bahia'],[-37.0,-10.95,'Sergipe'],[-41.0,-21.8,'Açu'],[-48.55,-26.25,'S. Francisco do Sul']];
const BR = [[-51.6,4.4],[-50,1.8],[-49.9,0],[-48.5,-0.7],[-47,-0.6],[-44.4,-2.5],[-42,-2.8],[-40,-2.9],[-38.5,-3.7],[-37.2,-4.8],[-35.6,-5.1],[-35.2,-6],[-34.8,-7.2],[-35.1,-9],[-36.4,-10.5],[-37.2,-11.5],[-38.5,-13],[-39,-14.8],[-39.2,-17.5],[-39.8,-19.6],[-40.5,-20.8],[-41,-22],[-42,-22.9],[-43.2,-23],[-44.7,-23.4],[-46.5,-24.1],[-48,-25.5],[-48.6,-26.5],[-48.7,-28.3],[-49.8,-29.5],[-50.7,-31],[-52.1,-32.1],[-53.4,-33.7],[-53.5,-32.5],[-55.5,-30.9],[-57.6,-30.2],[-56,-28.5],[-54.6,-27],[-53.7,-26.2],[-54.6,-25.5],[-54.3,-24],[-55.4,-23.9],[-55.8,-22.3],[-57.9,-22.1],[-58,-20],[-57.5,-18],[-58.4,-16.3],[-60.2,-16.2],[-60.5,-13.7],[-62.5,-13],[-64.4,-12.4],[-65.4,-11],[-65.4,-9.8],[-67,-10],[-68.6,-11],[-70.6,-11],[-70.5,-9.5],[-72.5,-9.5],[-73.9,-7.5],[-73,-5.3],[-70,-4.2],[-69.6,-1],[-69.9,1.1],[-67.3,2],[-66.9,1.2],[-64,1.9],[-63.4,3.9],[-61,4.5],[-60.7,5.2],[-60,5],[-57,2],[-55,2.4],[-52.9,2.2]];
const REG = [['NORTE',-60,-5],['NORDESTE',-40.5,-6.2],['CENTRO-OESTE',-54,-15],['SUDESTE',-46.5,-19.5],['SUL',-52.5,-28]];
const px = lon => (lon+74)/40*600 + 4, py = lat => (5.5-lat)/39.5*600 + 2;

