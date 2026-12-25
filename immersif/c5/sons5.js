'use strict';
/* Chapitre 5 : les sons de chaque lieu (le moteur sonore est dans ../moteur/).
   Aujourd'hui (le musée) puis Athènes en 443 av. J.-C. : la cour de l'atelier, le tas de tessons, l'agora un matin de vote, le soir. */
Object.assign(SCENES, {
  museum:  SC('hall', 'wood', [['room', .1], ['clock', 1]], [['parquet', 8000, 2500]], [['car', 16000, 5000], ['pigeon', 14000, 7000]]),
  atelier: SC('court', 'earth', [['wind', .04]], [['sparrow', 7000], ['blackbird', 11000, 4000], ['dog', 28000, 12000]]),
  tessons: SC('court', 'earth', [['wind', .05]], [['sparrow', 8000], ['dog', 26000, 12000]]),
  agora:   SC('court', 'earth', [['wind', .04]], [['sparrow', 7000], ['dog', 24000, 10000], ['hooves', 30000, 12000]]),
  soir:    SC('open', 'earth', [['wind', .05]], [['dog', 26000, 10000], ['owl', 22000, 8000]]),
  frisson: SC('hall', 'wood', [['room', .05]], [['gust', 6000, 2000]])
});
const MUSIC_OF = { museum: 'jour', atelier: 'grec', tessons: 'enquete', agora: 'grec', soir: 'mystere', frisson: 'silence' };
var SND_LIST = ['amb_musee', 'mus_jour', 'amb_villa', 'mus_grec', 'mus_enquete', 'foule_romaine', 'pieces', 'tesson', 'vase', 'mus_mystere', 'sting_ombre', 'amb_nuit'];
var SND_FIRST = ['amb_musee', 'mus_jour', 'amb_villa'];
var REAL = {
  museum:  { bed: ['amb_musee', .22], keep: ['parquet'], outside: true },
  atelier: { bed: ['amb_villa', .4], keep: ['sparrow'] },
  tessons: { bed: ['amb_villa', .32], keep: ['sparrow'] },
  agora:   { bed: ['amb_villa', .25], crowd: ['foule_romaine', .16], keep: ['dog'] },
  soir:    { bed: ['amb_nuit', .3], crowd: ['foule_romaine', .06], keep: ['dog'] },
  frisson: { bed: ['amb_musee', .08], keep: ['gust'] }
};
// musique de l'Antiquité grecque : en attendant son chargement, une musique synthétisée voisine
THEMES.grec = THEMES.jour;
