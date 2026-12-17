# Le Carnet de Léonie — chapitre 1 : La borne oubliée

Jeu d'enquête en bande dessinée pour les CM2 et les 6e. Application web installable, jouable sans connexion.
Aucune donnée n'est collectée : la partie est enregistrée sur l'appareil du joueur.

## Mettre le jeu en ligne (GitHub Pages)

1. Créer un dépôt public nommé `la-borne-oubliee`.
2. « Add file » → « Upload files » : glisser **le contenu** de ce dossier (pas le dossier lui-même).
3. Settings → Pages → Source : « Deploy from a branch », branche `main`, dossier `/ (root)`.
4. Le jeu est en ligne quelques minutes plus tard à l'adresse `https://<compte>.github.io/la-borne-oubliee/`.

## Publier une nouvelle version

Après toute modification, régénérer `sw.js` (il porte le numéro de version que les tablettes comparent),
puis remettre en ligne les fichiers modifiés **et** `sw.js`. Les appareils se mettent à jour seuls,
jamais au milieu d'une énigme.

## Contenu

- `index.html`, `manifest.webmanifest`, `sw.js` : page d'entrée, installation, mode hors ligne.
- `js/` : application ; `js/puzzles/` : logique des 4 énigmes.
- `screens/` : planches de BD, énigmes, carnet.
- `assets/fonts/` : polices hébergées avec le jeu (licence SIL OFL, fichiers LICENSE joints).
