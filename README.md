# Rave Mass · V8.17

[Ouvrir l’atelier dans le navigateur](https://da23real.github.io/Rave-Mass/) · [Chaîne vidéo](https://www.youtube.com/@ERS115-23)

Rave Mass est un éditeur de bijoux paramétriques pour impression 3D. Pars d’un modèle ou d’un anneau nu, règle les dimensions et compose les reliefs en mode Studio.

## 1. Créer et imprimer

- **Express** permet de personnaliser un modèle. **Studio** donne accès aux couches mères et filles, aux pièces intégrées et aux inserts séparés.
- **Enregistrer** conserve une création dans ce navigateur pour cette origine. Pour passer d’un appareil ou d’un hébergement à l’autre, exporte le projet modifiable au format RVM ou JSON puis utilise **Ouvrir un projet**.
- **Pièces séparées** fournit un STL à plat par variante. Le nom indique combien d’exemplaires imprimer. **Assemblage** conserve les répétitions en position pour un import simultané.
- Vérifie les appuis, les jeux et les premières couches dans ton trancheur. Les alertes géométriques donnent des estimations. Le 3MF multiplateau reste expérimental.

## 2. Nouveautés de la V8.17

- **Inserts**. Choisis une base plane pour poser la pièce à plat ou une base courbe pour suivre le bracelet. Les anciens clips sont convertis en inserts à coller. Vérifie les anciens projets avant de relancer une impression.
- **Contours imbriqués**. Ajoute une fille à un contour pour épouser son ouverture. Le jeu par côté, la profondeur et le relief restent réglables.
- **Préparation de l’impression**. Les petits supports cassables remplacent le chanfrein de fabrication quand la géométrie le permet. Garde corps et supports alignés à l’import. Pour les contours en pièces séparées, le fond détachable ajoute une fine membrane à retirer.
- **Formes**. Essaie les textures ajourées, l’évasement et l’arrondi intérieur aux extrémités d’un torque rond posé à plat, sans filetage.
- **Partage**. Un projet RVM peut inclure des glyphes locaux si tu disposes des droits nécessaires. Vérifie les crédits et les ressources avant diffusion.

[Lire les conseils de modélisation et d’impression](Documentation/NOTICE-V8.17.md). La tenue des pièces et des attaches dépend du filament et des réglages. Commence par un essai.

L’interface est disponible en français, anglais, allemand, italien et espagnol. Les calculs restent locaux. Les compteurs d’utilisation de Rave Mass sont désactivés dans cette publication.

## 3. Sources et crédits

Projet original de **da23real**. [Dépôt officiel](https://github.com/da23real/Rave-Mass).

Les fichiers à la racine du dépôt constituent la version Web. Utilise un serveur HTTP statique qui sert les modules JavaScript et WebAssembly avec les types MIME appropriés.

## 4. Licence

Copyright © 2026 da23real

Le code original de Rave Mass est distribué sous la [GNU Affero General Public License, version 3 uniquement](LICENSE) (AGPL-3.0-only), sans garantie. Pour un remix, merci de conserver les crédits et le lien vers le projet original. Les conditions de redistribution, de modification et d’accès au code source sont précisées dans la licence.

Les composants tiers conservent leurs licences respectives. Voir [Manifold](vendor/LICENSE), [opentype.js](vendor/LICENSE-opentype) et les [notices des polices](fonts/) Manrope, Open Sans et DejaVu.
