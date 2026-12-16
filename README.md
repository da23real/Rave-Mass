# Rave Mass · V8.04

[Ouvrir l’atelier dans le navigateur](https://da23real.github.io/Rave-Mass/) · [Chaîne ERS 115](https://www.youtube.com/@ERS115-23)

Rave Mass est un éditeur de bijoux paramétriques pour impression 3D. Pars d’un modèle ou d’un anneau nu, règle les dimensions et compose les reliefs en mode Studio.

## 1. Créer et imprimer

- **Express** permet de personnaliser un modèle. **Studio** donne accès aux couches mères et filles, aux pièces intégrées et aux inserts séparés.
- **Enregistrer** conserve une création dans ce navigateur pour cette origine. Pour passer d’un appareil ou d’un hébergement à l’autre, exporte le projet modifiable en JSON puis utilise **Ouvrir un projet**.
- **Pièces séparées** fournit un STL à plat par variante. Le nom indique combien d’exemplaires imprimer. **Assemblage** conserve les répétitions en position pour un import simultané.
- Vérifie les appuis, les jeux et les premières couches dans ton trancheur. Les alertes géométriques donnent des estimations. Déclic et le 3MF multiplateau restent expérimentaux.

## 2. Nouveautés de la V8.04

- **Fabrication.** Les contrôles portent sur le corps creusé et les inserts à plat. À l’export, compare les logements avant et après évasement, conserve les découpes originales ou reviens régler leur profondeur. La correction concerne uniquement les fichiers de fabrication. Vérifie les surplombs restants dans le trancheur.
- **Création.** Passe de la 3D à la vue déroulée 2D. Utilise les macros pour faire varier la taille, le relief ou l’espacement des motifs. Le mode Expert élargit les réglages et peut augmenter les risques d’impression.
- **Mensurations.** Les modes Bras et Cou conservent leurs dimensions respectives. Les profils corporels restent dans ton navigateur.
- **Lettrage.** Importe une police TTF ou OTF, puis active l’italique si tu le souhaites. Impact utilise la police installée sur ton appareil si le navigateur autorise son accès. Les polices personnelles ne sont pas incluses dans le projet JSON.

## 3. Sources et crédits

Projet original de **DA23REAL** · [**ERS 115**](https://www.youtube.com/@ERS115-23).  
Source officielle — [github.com/da23real/Rave-Mass](https://github.com/da23real/Rave-Mass).

Le dépôt contient les sources de la version web, directement utilisables avec un serveur HTTP statique qui sert les modules JavaScript et WebAssembly. Le traitement géométrique est local. La version web de test utilise les alertes textuelles sans les illustrations provisoires.

## 4. Licence

Copyright © 2026 DA23REAL · ERS 115

Le code original de Rave Mass est distribué sous la [GNU Affero General Public License, version 3 uniquement](LICENSE) (AGPL-3.0-only), sans garantie. Pour un remix, merci de conserver les crédits et le lien vers le projet original. Les conditions de redistribution, de modification et d’accès au code source sont précisées dans la licence.

Les composants tiers conservent leurs licences respectives. Voir [Manifold](vendor/LICENSE), [opentype.js](vendor/LICENSE-opentype) et les [notices des polices](fonts/) Manrope, Open Sans et DejaVu.
