'use strict';
/* Chapitre 3 : les sons de chaque lieu (le moteur sonore est dans ../moteur/).
   Intérieur (musée, forge) : réverbération de pièce, le dehors étouffé ; extérieur : vent, bêtes, plein air. */
Object.assign(SCENES, {
  museum:      SC('hall', 'wood', [['room', .1], ['clock', 1]], [['parquet', 8000, 2500]], [['car', 16000, 5000], ['pigeon', 14000, 7000]]),
  colline:     SC('open', 'earth', [['wind', .07], ['leaves', .03]], [['lark', 12000, 3000], ['blackbird', 9000, 3000], ['sparrow', 6000]]),
  oppidum:     SC('court', 'earth', [['wind', .04]], [['ox', 24000, 9000], ['dog', 26000, 12000], ['sparrow', 6000], ['dove', 15000, 5000]]),
  forge:       SC('shop', 'earth', [['room', .07]], [], [['sparrow', 9000, 3000], ['ox', 30000, 10000]]),
  place:       SC('court', 'earth', [['wind', .04]], [['dog', 20000, 9000], ['ox', 26000, 9000], ['sparrow', 7000]]),
  fete:        SC('court', 'earth', [['wind', .04]], [['dog', 20000, 9000], ['ox', 26000, 9000], ['sparrow', 7000]]),
  rempart:     SC('open', 'wood', [['wind', .11], ['leaves', .02]], [['gust', 9000, 2500], ['lark', 14000, 4000]]),
  frisson:     SC('open', 'wood', [['wind', .2]], [['gust', 5000, 1500]]),
  nuit:        SC('open', 'earth', [['wind', .05]], [['owl', 14000, 4000], ['dog', 30000, 12000]]),
  tonnellerie: SC('court', 'earth', [['leaves', .03]], [['bee', 7000, 2500], ['sparrow', 6000], ['blackbird', 11000, 4000]]),
  porte:       SC('open', 'earth', [['wind', .06], ['river', .035]], [['ox', 20000, 8000], ['hooves', 26000, 9000], ['lark', 14000, 4000]]),
  feu:         SC('open', 'earth', [['wind', .03]], [['owl', 26000, 9000]]),
  auj:         SC('open', 'earth', [['wind', .07], ['leaves', .03]], [['lark', 12000, 3000], ['car', 30000, 12000], ['sparrow', 6000]])
});
const MUSIC_OF = { museum: 'jour', colline: 'enquete', oppidum: 'gaule', forge: 'gaule', fete: 'gaule', place: 'mystere', rempart: 'gaule', frisson: 'silence', nuit: 'mystere', tonnellerie: 'gaule', porte: 'enquete', feu: 'feu', auj: 'enquete' };
var SND_LIST = ['cor_midi', 'coffret', 'amb_musee', 'mus_jour', 'amb_campagne', 'mus_enquete', 'gravure', 'amb_oppidum', 'mus_gaule', 'amb_forge', 'foule_colere', 'mus_mystere', 'lingot', 'fonte',
  'sting_ombre', 'amb_nuit_oppidum', 'amb_tonnellerie', 'amb_feu', 'mus_feu'];
var SND_FIRST = ['amb_musee', 'mus_jour', 'amb_campagne'];
var REAL = {
  museum:      { bed: ['amb_musee', .22], keep: ['parquet'], outside: true },
  colline:     { bed: ['amb_campagne', .42], keep: ['lark', 'blackbird'] },
  oppidum:     { bed: ['amb_oppidum', .42], keep: ['ox', 'dog'] },
  forge:       { bed: ['amb_forge', .38], keep: [], outside: true },
  fete:        { bed: ['amb_oppidum', .38], keep: ['dog', 'ox'] },
  place:       { bed: ['amb_oppidum', .3], crowd: ['foule_colere', .2], keep: ['dog'] },
  rempart:     { bed: ['amb_oppidum', .16], keep: ['gust', 'lark'] },
  frisson:     { bed: ['amb_oppidum', .025], keep: ['gust'] },
  nuit:        { bed: ['amb_nuit_oppidum', .45], keep: ['owl'] },
  tonnellerie: { bed: ['amb_tonnellerie', .38], keep: ['bee'] },
  porte:       { bed: ['amb_oppidum', .2], keep: ['ox', 'hooves', 'lark'] },
  feu:         { bed: ['amb_feu', .45], keep: [] },
  auj:         { bed: ['amb_campagne', .42], keep: ['lark', 'car'] }
};
// musiques propres au chapitre 3 : en attendant leur chargement, une musique synthétisée voisine
THEMES.gaule = THEMES.romain || THEMES.jour; THEMES.feu = THEMES.final || THEMES.jour;
