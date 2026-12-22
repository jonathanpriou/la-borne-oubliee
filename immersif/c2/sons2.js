'use strict';
/* Chapitre 2 : les sons de chaque lieu (le moteur sonore est dans ../moteur/). */
Object.assign(SCENES, {
  museum:     SC('hall', 'wood', [['room', .1], ['clock', 1]], [['parquet', 8000, 2500]], [['car', 16000, 5000], ['pigeon', 14000, 7000]]),
  archives:   SC('study', 'wood', [['room', .08], ['clock', 1]], [['rustle', 6000, 1500]], [['car', 25000, 9000]]),
  placeauj:   SC('street', 'paving', [['fountain', .09], ['wind', .05]], [['passerby', 7000, 1200], ['pigeon', 8000, 2000], ['sparrow', 6000]]),
  place1790:  SC('street', 'paving', [['fountain', .07], ['wind', .05]], [['hooves', 22000, 6000], ['pigeon', 9000, 2000], ['sparrow', 6000], ['bell', 70000, 30000]]),
  imprimerie: SC('shop', 'wood', [['room', .08]], [['rustle', 7000, 2000]], [['passerby', 14000, 5000]]),
  mairie:     SC('hall', 'wood', [['room', .1]], [['parquet', 9000, 3000]], [['passerby', 12000, 4000]]),
  relais:     SC('court', 'paving', [['wind', .05]], [['owl', 16000, 6000], ['dog', 26000, 12000], ['hooves', 20000, 8000]]),
  route:      SC('open', 'earth', [['wind', .07], ['leaves', .02]], [['lark', 14000, 3000], ['sparrow', 6000]]),
  atelier:    SC('study', 'wood', [['room', .06]], [['rustle', 9000, 3000]], [['sparrow', 9000, 3000]]),
  serment:    SC('street', 'paving', [['fountain', .05], ['wind', .04]], [['bell', 20000, 2000], ['pigeon', 9000, 3000]]),
  night:      SC('street', 'paving', [['wind', .05], ['vent', .06]], [['gust', 9000, 1500], ['owl', 14000, 4000]])
});
const MUSIC_OF = { museum: 'jour', archives: 'jour', placeauj: 'enquete', place1790: 'fete', imprimerie: 'jour', mairie: 'rumeur', relais: 'mystere', route: 'mystere', atelier: 'jour', serment: 'fete', night: 'mystere' };
var SND_LIST = ['amb_musee', 'mus_jour', 'amb_archives', 'amb_place', 'mus_enquete', 'cloches_midi', 'amb_place1790', 'foule_fete', 'mus_fete', 'amb_imprimerie', 'tirage', 'plomb_pose', 'encrage',
  'amb_mairie', 'foule_colere', 'mus_rumeur', 'sting_ombre', 'amb_relais', 'depart_coche', 'mus_mystere', 'amb_route_aube', 'amb_atelier', 'toc_creux', 'serment', 'mus_final', 'amb_nuit'];
var SND_FIRST = ['amb_musee', 'mus_jour', 'amb_archives'];
var REAL = {
  museum:     { bed: ['amb_musee', .22], keep: ['parquet'], outside: true },
  archives:   { bed: ['amb_archives', .35], keep: [], outside: true },
  placeauj:   { bed: ['amb_place', .4], keep: ['pigeon', 'passerby'] },
  place1790:  { bed: ['amb_place1790', .38], crowd: ['foule_fete', .3], keep: ['pigeon', 'bell'] },
  imprimerie: { bed: ['amb_imprimerie', .26], keep: [], outside: true },
  mairie:     { bed: ['amb_mairie', .22], crowd: ['foule_colere', .2], keep: ['parquet'] },
  relais:     { bed: ['amb_relais', .42], keep: ['owl', 'dog'] },
  route:      { bed: ['amb_route_aube', .45], keep: ['lark'] },
  atelier:    { bed: ['amb_atelier', .3], keep: [], outside: true },
  serment:    { bed: ['serment', .45], crowd: ['foule_fete', .25], keep: ['pigeon'] },
  night:      { bed: ['amb_nuit', .4], keep: ['owl'] }
};
// les deux musiques propres au chapitre 2 ; la musique de fête et la rumeur n'ont pas de version synthétisée
THEMES.fete = THEMES.enquete; THEMES.rumeur = THEMES.mystere;
