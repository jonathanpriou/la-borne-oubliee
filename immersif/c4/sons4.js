'use strict';
/* Chapitre 4 : les sons de chaque lieu (le moteur sonore est dans ../moteur/).
   Aujourd'hui (musée, fouille) puis le village vers 3800 av. J.-C. : dehors le vent, les bêtes, la source ; dedans le feu. */
Object.assign(SCENES, {
  museum:   SC('hall', 'wood', [['room', .1], ['clock', 1]], [['parquet', 8000, 2500]], [['car', 16000, 5000], ['pigeon', 14000, 7000]]),
  fouille:  SC('open', 'earth', [['wind', .07], ['leaves', .03]], [['lark', 12000, 3000], ['blackbird', 9000, 3000], ['car', 30000, 12000]]),
  village:  SC('court', 'earth', [['wind', .06]], [['dog', 26000, 12000], ['ox', 30000, 12000], ['sparrow', 8000]]),
  maison:   SC('shop', 'earth', [['room', .07]], [], [['dog', 26000, 9000]]),
  source:   SC('open', 'earth', [['wind', .05], ['river', .05]], [['blackbird', 11000, 4000], ['sparrow', 7000]]),
  soir:     SC('open', 'earth', [['wind', .04]], [['owl', 22000, 8000], ['dog', 30000, 12000]]),
  nuit:     SC('open', 'earth', [['wind', .08]], [['owl', 14000, 4000]]),
  frisson:  SC('open', 'earth', [['wind', .16]], [['gust', 5000, 1500]]),
  aube:     SC('open', 'earth', [['wind', .05]], [['lark', 12000, 3000], ['sparrow', 7000]]),
  auj:      SC('open', 'earth', [['wind', .07], ['leaves', .03]], [['lark', 12000, 3000], ['car', 30000, 12000], ['sparrow', 6000]])
});
const MUSIC_OF = { museum: 'jour', fouille: 'enquete', village: 'neo', maison: 'neo', source: 'enquete', soir: 'mystere', nuit: 'silence', frisson: 'silence', aube: 'neo', auj: 'enquete' };
var SND_LIST = ['amb_musee', 'mus_jour', 'amb_campagne', 'mus_enquete', 'gratter', 'amb_village_neo', 'mus_neo', 'amb_maison_neo', 'amb_source', 'couvercle',
  'mus_mystere', 'sting_ombre', 'amb_nuit_neo', 'amb_aube', 'corde'];
var SND_FIRST = ['amb_musee', 'mus_jour', 'amb_campagne'];
var REAL = {
  museum:  { bed: ['amb_musee', .22], keep: ['parquet'], outside: true },
  fouille: { bed: ['amb_campagne', .42], keep: ['lark', 'blackbird'] },
  village: { bed: ['amb_village_neo', .5], keep: ['dog'] },
  maison:  { bed: ['amb_maison_neo', .5], keep: [], outside: true },
  source:  { bed: ['amb_source', .5], keep: ['blackbird'] },
  soir:    { bed: ['amb_nuit_neo', .3], keep: ['owl'] },
  nuit:    { bed: ['amb_nuit_neo', .5], keep: ['owl'] },
  frisson: { bed: ['amb_nuit_neo', .08], keep: ['gust'] },
  aube:    { bed: ['amb_aube', .5], keep: ['lark'] },
  auj:     { bed: ['amb_campagne', .42], keep: ['lark', 'car'] }
};
// musique propre au chapitre 4 : en attendant son chargement, une musique synthétisée voisine
THEMES.neo = THEMES.jour;
