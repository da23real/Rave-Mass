# Rave Mass · V8.06

[Ouvrir l’atelier dans le navigateur](https://da23real.github.io/Rave-Mass/) · [Chaîne vidéo](https://www.youtube.com/@ERS115-23)

Rave Mass est un éditeur de bijoux paramétriques pour impression 3D. Pars d’un modèle ou d’un anneau nu, règle les dimensions et compose les reliefs en mode Studio.

## 1. Créer et imprimer

- **Express** permet de personnaliser un modèle. **Studio** donne accès aux couches mères et filles, aux pièces intégrées et aux inserts séparés.
- **Enregistrer** conserve une création dans ce navigateur pour cette origine. Pour passer d’un appareil ou d’un hébergement à l’autre, exporte le projet modifiable en JSON puis utilise **Ouvrir un projet**.
- **Pièces séparées** fournit un STL à plat par variante. Le nom indique combien d’exemplaires imprimer. **Assemblage** conserve les répétitions en position pour un import simultané.
- Vérifie les appuis, les jeux et les premières couches dans ton trancheur. Les alertes géométriques donnent des estimations. Déclic et le 3MF multiplateau restent expérimentaux.

## 2. Nouveautés de la V8.06

- **Même découpe sur toutes les pièces.** Une découpe retire la matière de chaque pièce traversée, y compris les inserts. L’œil masque uniquement la couche à l’écran. Vérifie les anciens projets avant impression, car les couches précédemment désactivées participent désormais à la fabrication.
- **Aperçu automatique.** Glisse pour tourner le bijou, utilise Alt et le mouvement horizontal pour pivoter autour de l’axe de vision. Double-clique pour recentrer. Le calcul des logements et des découpes se termine après la manipulation.
- **Lettrage.** Place un astérisque entre deux mots, par exemple `Urban*Kiz`, pour les aligner de chaque côté d’un motif. Le chanfrein adaptatif préserve les détails fins.
- **Impression.** Règle la largeur, la profondeur et la marge du plateau. Vérifie les surplombs en 3D avant de choisir une correction à l’export.
- **Projets.** Utilise **Mes créations → + Nouveau** pour repartir d’un anneau lisse. Un avertissement signale les modifications non enregistrées lors du changement de modèle.
- **Partage.** La flèche d’export permet de préparer une description pour une plateforme 3D ou de copier un lien contenant les réglages du projet. Toute personne disposant du lien peut consulter le contenu partagé. Les polices locales ne sont pas incluses.
- **Galerie.** Le bouton **+ Soumettre** prépare une proposition avec photo ou projet. Vérifie son contenu puis transmets-la volontairement à da23real pour validation.

L’interface est disponible en français, anglais, allemand, italien et espagnol. Les calculs restent locaux. Les compteurs d’utilisation de Rave Mass sont désactivés dans cette publication.

## 3. Sources et crédits

Projet original de **da23real**. [Dépôt officiel](https://github.com/da23real/Rave-Mass).

Les fichiers à la racine du dépôt constituent la version Web. Utilise un serveur HTTP statique qui sert les modules JavaScript et WebAssembly avec les types MIME appropriés.

## 4. Licence

Copyright © 2026 da23real

Le code original de Rave Mass est distribué sous la [GNU Affero General Public License, version 3 uniquement](LICENSE) (AGPL-3.0-only), sans garantie. Pour un remix, merci de conserver les crédits et le lien vers le projet original. Les conditions de redistribution, de modification et d’accès au code source sont précisées dans la licence.

Les composants tiers conservent leurs licences respectives. Voir [Manifold](vendor/LICENSE), [opentype.js](vendor/LICENSE-opentype) et les [notices des polices](fonts/) Manrope, Open Sans et DejaVu.
