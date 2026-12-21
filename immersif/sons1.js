'use strict';
/* Chapitre 1 : les sons de chaque lieu (le moteur sonore est dans moteur/). */
Object.assign(SCENES, {
  // nuit dans les rues de Mirebourg : vent par rafales, gouttières, lampadaire, chouette, chien au loin, l'église
  night: SC('street', 'paving', [['wind', .05], ['vent', .06], ['lamp', .004]],
    [['gust', 9000, 1500], ['gutter', 2600, 800], ['owl', 14000, 4000], ['dog', 28000, 12000], ['passerby', 40000, 20000], ['chime', 70000, 45000]]),
  // musée : grand volume, ventilation, horloge murale, parquet qui craque ; la ville étouffée derrière les fenêtres
  museum: SC('hall', 'wood', [['hum', .006], ['room', .1], ['clock', 1]],
    [['parquet', 8000, 2500], ['rustle', 26000, 12000]],
    [['car', 16000, 5000], ['pigeon', 14000, 7000], ['passerby', 20000, 9000], ['bell', 60000, 30000]]),
  // place de la fontaine : la fontaine, les passants, des conversations, les pigeons, l'écho des façades
  place: SC('street', 'paving', [['fountain', .09], ['wind', .05], ['vent', .04]],
    [['passerby', 7000, 1200], ['pigeon', 8000, 2000], ['flap', 20000, 9000], ['sparrow', 6000], ['shopbell', 24000, 7000], ['car', 32000, 15000], ['bell', 80000, 40000]]),
  // horlogerie : petite boutique feutrée, une dizaine de mécanismes, coucous et pendules ; la place étouffée
  horlo: SC('shop', 'wood', [['clocks', 1], ['room', .07]],
    [['pendule', 9000, 3000], ['cuckoo', 26000, 11000], ['tinker', 12000, 5000]],
    [['fountain_', 0], ['pigeon', 12000, 4000], ['passerby', 15000, 6000]]),
  // L'Ombre apparaît : la place se tait, le vent se lève, les horloges ; puis presque plus rien
  ombre: SC('street', 'paving', [['wind', .2], ['clocks', 1]], [['gust', 5000, 1500]]),
  ombreSil: SC('street', 'paving', [['wind', .03]], []),
  // cabinet du plan : petite pièce, papier, horloge
  plan: SC('study', 'wood', [['room', .1], ['clock', 1]],
    [['rustle', 7000, 1500], ['parquet', 15000, 6000]],
    [['car', 25000, 9000], ['pigeon', 18000, 8000]]),
  // la borne aujourd'hui : en pleine campagne, la rivière, l'alouette, une route au loin
  today: SC('open', 'grass', [['river', .2], ['wind', .07], ['leaves', .025]],
    [['lark', 15000, 2500], ['sparrow', 6000], ['gust', 16000, 7000], ['car', 30000, 12000], ['tractor', 45000, 20000], ['bell', 60000, 25000]]),
  // la voie romaine : chaleur, cigales, chariots, bœufs
  roman: SC('open', 'gravel', [['wind', .12], ['cicadas', .022]],
    [['cricket', 2600], ['sparrow', 6500], ['cart', 15000, 4000], ['ox', 24000, 10000], ['dog', 32000, 16000], ['hooves', 40000, 20000]]),
  // seuil de la villa : cour fermée, tourterelles, merle
  seuil: SC('court', 'gravel', [['wind', .08], ['leaves', .03], ['cicadas', .01]],
    [['dove', 9000, 2500], ['blackbird', 11000, 6000], ['sparrow', 7000]]),
  // atrium : pierre et eau, gouttes de l'impluvium, le jardin étouffé au-delà des colonnes
  atrium: SC('stone', 'tile', [['room', .08], ['trickle', .012], ['drips2', .3]],
    [['splash', 6000]],
    [['cicadas_', 0], ['dove', 14000, 5000], ['sparrow', 9000], ['lyre', 50000, 20000]]),
  // jardin : bassin, abeilles, oiseaux, ouvert
  jardin: SC('court', 'grass', [['fountain', .05], ['cicadas', .018], ['wind', .06], ['leaves', .02]],
    [['bee', 6000, 1500], ['blackbird', 9000, 4000], ['sparrow', 5000], ['dove', 16000], ['lyre', 60000, 25000]])
});

const MUSIC_OF = { night: 'mystere', museum: 'jour', place: 'enquete', horlo: 'enquete', ombre: 'silence', ombreSil: 'silence', plan: 'enquete', today: 'enquete', roman: 'romain', seuil: 'romain', atrium: 'romain', jardin: 'romain' };

var SND_LIST = ['amb_place', 'amb_route', 'amb_villa', 'amb_nuit', 'amb_musee', 'amb_horlo', 'amb_campagne', 'amb_atrium', 'amb_jardin',
  'foule_ville', 'foule_romaine', 'mus_mystere', 'mus_jour', 'mus_enquete', 'mus_romain', 'mus_final', 'sting_ombre'];
var SND_FIRST = ['amb_nuit', 'mus_mystere', 'amb_musee', 'mus_jour'];
var REAL = {
  night:  { bed: ['amb_nuit', .45], keep: ['owl', 'dog', 'chime', 'gutter'] },
  museum: { bed: ['amb_musee', .22], keep: ['parquet'], outside: true },
  place:  { bed: ['amb_place', .4], crowd: ['foule_ville', .32], keep: ['pigeon', 'flap', 'shopbell', 'bell', 'car'] },
  horlo:  { bed: ['amb_horlo', .45], keep: ['pendule', 'cuckoo'], outside: true },
  ombre:  { bed: ['amb_horlo', .3], keep: ['gust'] },
  ombreSil: { bed: ['amb_horlo', .02], keep: [] },
  plan:   { bed: ['amb_musee', .16], keep: ['rustle', 'parquet'], outside: true },
  today:  { bed: ['amb_campagne', .45], keep: ['car', 'tractor', 'bell'] },
  roman:  { bed: ['amb_route', .45], crowd: ['foule_romaine', .14], keep: ['ox', 'dog', 'hooves'] },
  seuil:  { bed: ['amb_villa', .45], crowd: ['foule_romaine', .06], keep: [] },
  atrium: { bed: ['amb_atrium', .45], keep: [], outside: true },
  jardin: { bed: ['amb_jardin', .32], keep: [] }
};
