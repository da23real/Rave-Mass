// Display strings only. Keep identifiers, uploaded data and part names in the project language.
const codes=['fr','en','de','it','es']
const words=`Langue|Language|Sprache|Lingua|Idioma
Enregistrer|Save|Speichern|Salva|Guardar
Exporter|Export|Exportieren|Esporta|Exportar
Couches|Layers|Ebenen|Livelli|Capas
Anneau nu|Blank ring|Leerer Ring|Anello base|Aro liso
Mère|Parent|Hauptform|Madre|Madre
Fille|Child|Kindform|Figlia|Hija
Corps du bijou|Body|Grundkörper|Corpo|Cuerpo
Voir le STL du bijou|Preview body STL|STL ansehen|Anteprima STL|Ver STL del cuerpo
Retour au montage|Back to assembly|Zur Montage|Torna al montaggio|Volver al montaje
Calcul des volumes…|Building solids…|Berechnung…|Calcolo…|Calculando…
Zones de travail|Work areas|Arbeitsbereiche|Zone di lavoro|Áreas de trabajo
Modificateurs|Modifiers|Modifikatoren|Modificatori|Modificadores
Modèles|Templates|Vorlagen|Modelli|Modelos
Mes créations|My designs|Meine Entwürfe|Le mie creazioni|Mis diseños
Ouvrir un projet|Open project|Projekt öffnen|Apri progetto|Abrir proyecto
Ouvrir un projet Rave Mass (.json)|Open Rave Mass project (.json)|Rave Mass öffnen (.json)|Apri Rave Mass (.json)|Abrir Rave Mass (.json)
Adapter les motifs|Fit patterns|Muster anpassen|Adatta motivi|Ajustar motivos
Couleurs|Colors|Farben|Colori|Colores
Impression|Print|Druck|Stampa|Impresión
Base|Base|Basis|Base|Base
Création|Design|Entwurf|Progetto|Diseño
Motif|Pattern|Muster|Motivo|Motivo
Bijou|Jewelry|Schmuck|Gioiello|Joya
Bras|Arm|Arm|Braccio|Brazo
Cou|Neck|Hals|Collo|Cuello
Dimensions|Dimensions|Maße|Dimensioni|Dimensiones
Largeur|Width|Breite|Larghezza|Ancho
Passage de la main|Hand clearance|Handdurchlass|Passaggio mano|Paso de la mano
Mesurer|Measure|Messen|Misura|Medir
Tour de main|Hand circumference|Handumfang|Circonferenza mano|Contorno de mano
Tour intérieur|Inner circumference|Innenumfang|Circonferenza interna|Contorno interior
Mesure au plus large de la main, doigts serrés et pouce replié dans la paume.|Measure around the widest part of your hand with fingers together and thumb tucked into your palm.|Miss die breiteste Stelle der Hand mit geschlossenen Fingern und in die Handfläche gelegtem Daumen.|Misura il punto più largo della mano con le dita unite e il pollice ripiegato nel palmo.|Mide la parte más ancha de la mano con los dedos juntos y el pulgar doblado hacia la palma.
Marge sur le tour, à titre indicatif. Vérifie le passage avec un anneau rigide de même diamètre et largeur.|Estimated circumference difference. Try a rigid ring of the same diameter and width.|Geschätzte Umfangsdifferenz. Probiere einen starren Ring mit gleichem Durchmesser und gleicher Breite an.|Differenza indicativa di circonferenza. Prova un anello rigido dello stesso diametro e larghezza.|Diferencia de contorno orientativa. Prueba un aro rígido del mismo diámetro y ancho.
Diamètre intérieur|Inner diameter|Innendurchmesser|Diametro interno|Diámetro interior
Ouverture|Opening|Öffnung|Apertura|Apertura
Épaisseur|Thickness|Dicke|Spessore|Grosor
Chanfrein|Bevel|Fase|Smusso|Chaflán
Arrondi|Rounded|Rund|Arrotondato|Redondeado
Droit|Straight|Gerade|Dritto|Recto
Convexe|Convex|Konvex|Convesso|Convexo
Concave|Concave|Konkav|Concavo|Cóncavo
Double|Double|Doppelt|Doppio|Doble
Torque ouvert|Open cuff|Offener Reif|Aperto|Aro abierto
Torque|Cuff|Reif|Aperto|Aro
Bordures|Edges|Kanten|Bordi|Bordes
Forme|Shape|Form|Forma|Forma
Hexagone|Hexagon|Sechseck|Esagono|Hexágono
Rond|Circle|Kreis|Cerchio|Círculo
Losange|Diamond|Raute|Rombo|Rombo
Étoile|Star|Stern|Stella|Estrella
Triangle|Triangle|Dreieck|Triangolo|Triángulo
Rectangle|Rectangle|Rechteck|Rettangolo|Rectángulo
Ellipse|Ellipse|Ellipse|Ellisse|Elipse
Polygone|Polygon|Vieleck|Poligono|Polígono
Spirale|Spiral|Spirale|Spirale|Espiral
Turbine|Turbine|Turbine|Turbina|Turbina
Onde audio|Waveform|Wellenform|Onda sonora|Onda sonora
Rosace|Rosette|Rosette|Rosetta|Roseta
Engrenage|Gear|Zahnrad|Ingranaggio|Engranaje
Texte|Text|Text|Testo|Texto
Police|Font|Schrift|Carattere|Fuente
Hauteur des lettres|Letter height|Schrifthöhe|Altezza lettere|Altura de letras
Largeur relative|Relative width|Relative Breite|Larghezza relativa|Ancho relativo
Nom de la couche|Layer name|Ebenenname|Nome livello|Nombre de capa
Couleur de la couche|Layer color|Ebenenfarbe|Colore livello|Color de capa
Première couche|First layer|Erste Ebene|Primo livello|Primera capa
Ajouter une mère|Add parent|Hauptform anlegen|Aggiungi madre|Añadir madre
Pièce intégrée|Built-in part|Einzelteil|Parte integrata|Pieza integrada
Fusionné|Fused|Vereint|Fuso|Fusionado
Modificateur|Modifier|Modifikator|Modificatore|Modificador
Découpe|Cut|Ausschnitt|Taglio|Corte
Insert séparé|Separate insert|Loser Einsatz|Inserto separato|Inserto separado
Taille|Size|Größe|Misura|Tamaño
Allongement|Stretch|Streckung|Allungamento|Estiramiento
Branches|Points|Zacken|Punte|Puntas
Côtés|Sides|Seiten|Lati|Lados
Rotation propre|Rotation|Drehung|Rotazione|Rotación
Position|Position|Position|Posizione|Posición
Surface du bijou|Body surface|Oberfläche|Superficie del gioiello|Superficie de la joya
Surface du support|Parent surface|Trägerfläche|Superficie di appoggio|Superficie del soporte
Depuis le bord intérieur|From inner edge|Ab Innenkante|Dal bordo interno|Desde el borde interior
Toute la paroi|Full wall|Ganze Wand|Intera parete|Toda la pared
Départ intérieur|Inner offset|Innenversatz|Offset interno|Inicio interior
Relief|Relief|Relief|Rilievo|Relieve
Profondeur|Depth|Tiefe|Profondità|Profundidad
Dos plat|Flat back|Flache Rückseite|Retro piano|Dorso plano
Face courbe|Curved face|Gewölbt|Faccia curva|Cara curva
Face plane|Flat face|Flach|Faccia piana|Cara plana
Creuser dans|Recess in|Aussparung in|Scava in|Ahuecar en
Automatique|Automatic|Automatisch|Automatico|Automático
Pièce mère|Parent part|Hauptteil|Parte madre|Pieza madre
À coller|Glue-in|Kleben|Da incollare|Para pegar
À clipser · bêta|Snap-fit · beta|Clip · Beta|Scatto · beta|Clip · beta
Saillie du cran|Latch reach|Rastüberstand|Sporgenza|Resalte
Jeu par côté|Gap per side|Spiel je Seite|Gioco per lato|Holgura por lado
Jeu au fond|Bottom gap|Bodenspiel|Gioco sul fondo|Holgura al fondo
Autoriser un fond sous 0,6 mm|Allow floors under 0.6 mm|Boden unter 0,6 mm zulassen|Consenti fondo sotto 0,6 mm|Permitir fondo menor de 0,6 mm
La profondeur peut alors traverser la paroi.|The recess may cut through the wall.|Die Vertiefung kann die Wand durchbrechen.|La sede può attraversare la parete.|El hueco puede atravesar la pared.
Trou d’extraction|Push-out hole|Ausdrückloch|Foro di estrazione|Orificio de extracción
Ø du trou|Hole Ø|Loch-Ø|Ø foro|Ø del orificio
Jeu total sur la largeur|Total width clearance|Gesamtspiel|Gioco totale|Holgura total
Fond hors trou|Floor outside hole|Restboden|Fondo fuori foro|Fondo sin orificio
Insert au plus fin|Thinnest point|Dünnste Stelle|Spessore minimo|Grosor mínimo
Sans logement|No pocket|Ohne Aussparung|Senza sede|Sin hueco
pièce à coller|glue-in part|Klebeteil|da incollare|para pegar
Répartition|Layout|Verteilung|Distribuzione|Distribución
Aucune · sur le bijou|None · on body|Keine · am Körper|Nessuna · sul corpo|Ninguna · en la joya
Sur la mère|On parent|Auf Hauptform|Sulla madre|Sobre madre
Autour|Around|Rundum|Attorno|Alrededor
Intercalé|Between|Dazwischen|Tra forme|Intercalado
Toutes|All|Alle|Tutte|Todas
Tous|All|Alle|Tutti|Todos
1 sur N|1 in N|1 von N|1 su N|1 de N
Une seule|Single|Einzeln|Una sola|Una sola
Un seul|Single|Einzeln|Uno solo|Uno solo
Intervalle|Interval|Intervall|Intervallo|Intervalo
Intervalle n°|Gap no.|Lücke Nr.|Spazio n.|Espacio n.º
Mère n°|Parent no.|Hauptform Nr.|Madre n.|Madre n.º
Une mère sur|Every Nth|Jede n-te|Una ogni|Una de cada
Un intervalle sur|Every Nth gap|Jede n-te Lücke|Uno ogni|Uno de cada
À partir de|Start at|Ab|A partire da|A partir de
Filles par mère|Per parent|Pro Hauptform|Per madre|Por madre
Rayon autour|Orbit radius|Radius|Raggio|Radio
Angle de départ|Start angle|Startwinkel|Angolo iniziale|Ángulo inicial
Répétitions|Repeats|Wiederholungen|Ripetizioni|Repeticiones
Espacement|Spacing|Abstand|Spaziatura|Espaciado
Décalage axial|Axial offset|Achsversatz|Offset assiale|Desfase axial
Symétrie axiale|Axial symmetry|Achssymmetrie|Simmetria assiale|Simetría axial
Miroir|Mirror|Spiegeln|Specchio|Espejo
Copie liée|Linked copy|Verknüpft|Copia collegata|Copia vinculada
Autoriser la superposition|Allow overlap|Überlappung erlauben|Consenti sovrapposizione|Permitir superposición
Décalage sur le tour|Angular offset|Winkelversatz|Offset angolare|Desfase angular
Décalage radial|Radial offset|Radialversatz|Offset radiale|Desfase radial
Chanfrein effectif|Actual bevel|Effektive Fase|Smusso reale|Chaflán real
Relief conseillé jusqu’à|Suggested relief up to|Empfohlenes Relief bis|Rilievo consigliato fino a|Relieve recomendado hasta
Couleurs des pièces|Part colors|Teilfarben|Colori parti|Colores de piezas
Motifs|Patterns|Muster|Motivi|Motivos
Motifs alternés|Alternating patterns|Wechselmuster|Motivi alternati|Motivos alternos
Alternance|Alternate colors|Farbwechsel|Alternanza|Alternancia
Activer|Enable|Aktivieren|Attiva|Activar
Activée|Enabled|Aktiv|Attiva|Activa
Un motif sur|Every Nth|Jedes n-te|Uno ogni|Uno de cada
Découpage des reliefs|Group reliefs|Reliefs aufteilen|Raggruppa rilievi|Agrupar relieves
Par série|By series|Pro Serie|Per serie|Por serie
Par motif|By pattern|Pro Muster|Per motivo|Por motivo
Position sur le plateau|Print orientation|Drucklage|Posizione sul piano|Posición en la cama
À plat|Flat|Flach|In piano|Plano
Sur la tranche du bijou|Resting on the rim|Auf der Kante|Sul bordo|Sobre el borde
Torque debout|Upright cuff|Stehend|In verticale|Aro vertical
Deux extrémités planes|Two flat ends|Zwei flache Enden|Due estremità piane|Dos extremos planos
Sur présentoir|On stand|Auf Ständer|Su supporto|En expositor
Berceau et picots à détacher|Cradle with breakaway pins|Halter mit Sollbruchstiften|Supporto con perni staccabili|Base con pines separables
Présentoir|Stand|Ständer|Supporto|Expositor
Surplombs|Overhangs|Überhänge|Sporgenze|Voladizos
Pente minimale|Minimum angle|Mindestwinkel|Pendenza minima|Ángulo mínimo
Repérage en orange|Highlight in orange|Orange markieren|Evidenzia in arancio|Marcar en naranja
Colonnes de picots|Pin columns|Stiftreihen|Colonne di perni|Columnas de pines
Diamètre de rupture|Breakaway Ø|Bruchstelle Ø|Ø rottura|Ø de rotura
Écart du berceau|Cradle gap|Abstand zum Halter|Distanza supporto|Separación de base
Hauteur de pointe|Spike height|Spitzenhöhe|Altezza punta|Altura de punta
Base de la pointe|Spike base|Spitzenbasis|Base punta|Base de punta
Exporter pour l’impression|Export for printing|Druckexport|Esporta per la stampa|Exportar para imprimir
Encombrement|Dimensions|Abmessungen|Ingombro|Dimensiones
Vol. brut|Gross vol.|Rohvol.|Vol. lordo|Vol. bruto
Volume|Volume|Volumen|Volume|Volumen
Repère de bras|Arm reference|Armreferenz|Riferimento braccio|Referencia de brazo
Repère de cou|Neck reference|Halsreferenz|Riferimento collo|Referencia de cuello
Femme|Female|Frau|Donna|Mujer
Homme|Male|Mann|Uomo|Hombre
Tour de bras|Arm circumference|Armumfang|Circonferenza braccio|Contorno de brazo
Tour de cou|Neck circumference|Halsumfang|Circonferenza collo|Contorno de cuello
Teinte de peau|Skin tone|Hautton|Tono pelle|Tono de piel
Gabarit indicatif exclu de l’export.|Reference only, excluded from export.|Nur Vorschau, kein Export.|Sagoma esclusa dall’esportazione.|Referencia excluida de la exportación.
3D|3D|3D|3D|3D
2D déplié à plat|2D flat unfolded|2D flach abgewickelt|2D steso in piano|2D desplegado plano
Orthographique|Orthographic|Orthografisch|Ortografica|Ortográfica
Italique|Italic|Kursiv|Corsivo|Cursiva
Impact|Impact|Impact|Impact|Impact
Profil corporel|Body profile|Körperprofil|Profilo corporeo|Perfil corporal
Aucun profil enregistré|No saved profile|Kein Profil gespeichert|Nessun profilo salvato|Ningún perfil guardado
Nom du profil|Profile name|Profilname|Nome profilo|Nombre del perfil
Supprimer|Delete|Löschen|Elimina|Eliminar
Dessus|Top|Oben|Alto|Superior
Face|Front|Vorne|Fronte|Frente
Profil|Side|Seite|Lato|Perfil
Isométrique|Isometric|Isometrisch|Isometrica|Isométrica
Dessous|Bottom|Unten|Basso|Inferior
Annuler|Cancel|Abbrechen|Annulla|Cancelar
Rétablir|Redo|Wiederholen|Ripeti|Rehacer
Fermer|Close|Schließen|Chiudi|Cerrar
Exporter le bijou|Export jewelry|Schmuck exportieren|Esporta gioiello|Exportar joya
Pièces séparées|Separate parts|Einzelteile|Parti separate|Piezas separadas
Assemblage|Assembly|Montage|Assemblaggio|Montaje
Choisir un STL individuel|Choose a single STL|Einzelne STL wählen|Scegli un STL singolo|Elegir un STL individual
STL du corps|Body STL|Körper STL|STL corpo|STL del cuerpo
STL monobloc|One-piece STL|Einteilige STL|STL unico|STL único
3MF assemblé|Assembled 3MF|3MF montiert|3MF assemblato|3MF ensamblado
3MF multiplateau · bêta|Multi-plate 3MF · beta|3MF Mehrplatten · Beta|3MF multipiatto · beta|3MF multibandeja · beta
Plateau carré|Square bed|Quadratische Platte|Piano quadrato|Cama cuadrada
Pièces séparées · ZIP|Separate parts · ZIP|Einzelteile · ZIP|Parti separate · ZIP|Piezas separadas · ZIP
ZIP assemblé · STL|Assembly ZIP · STL|Montage ZIP · STL|ZIP montato · STL|ZIP montado · STL
Projet modifiable · JSON|Editable project · JSON|Projekt · JSON|Progetto · JSON|Proyecto editable · JSON
Corps et un STL par variante avec sa quantité|Body and one STL per variant with quantity|Körper und eine STL je Variante mit Menge|Corpo e un STL per variante con quantità|Cuerpo y un STL por variante con cantidad
Corps puis inserts à plat en quantité complète|Body and all inserts laid flat|Körper und alle Einsätze flach ausgelegt|Corpo e tutti gli inserti in piano|Cuerpo y todos los insertos en plano
Logements inclus, sans inserts ni modificateurs|Pockets included, no inserts or modifiers|Mit Aussparungen, ohne Einsätze oder Modifikatoren|Con sedi, senza inserti e modificatori|Con huecos, sin insertos ni modificadores
Un seul solide, sans couleurs ni modificateurs|One solid, no colors or modifiers|Ein Körper ohne Farben oder Modifikatoren|Un solido senza colori né modificatori|Un sólido sin colores ni modificadores
Pièces et couleurs en position, sans modificateurs|Parts and colors in place, no modifiers|Teile und Farben ohne Modifikatoren|Parti e colori in posizione, senza modificatori|Piezas y colores colocados, sin modificadores
Toutes les répétitions en position, un STL par groupe|All repeats in place, one STL per group|Alle Wiederholungen, eine STL je Gruppe|Tutte le copie in posizione, un STL per gruppo|Todas las copias colocadas, un STL por grupo
Pour rouvrir, partager ou créer une variante|Reopen, share or make a variant|Öffnen, teilen oder ändern|Riapri, condividi o modifica|Reabrir, compartir o modificar
Créer une variante avec une IA|Make a variant with AI|Variante mit KI|Variante con IA|Variante con IA
Préparation du fichier…|Preparing file…|Datei wird erstellt…|Preparazione…|Preparando archivo…
Un exemplaire par fichier. Duplique-le selon la quantité indiquée.|One per file. Duplicate to the indicated quantity.|Ein Exemplar je Datei. Auf die angegebene Anzahl vervielfältigen.|Uno per file. Duplica per la quantità indicata.|Una por archivo. Duplica según la cantidad indicada.
Renommer|Rename|Umbenennen|Rinomina|Renombrar
Renommer la création|Rename design|Entwurf umbenennen|Rinomina progetto|Renombrar diseño
Enregistrer une création|Save design|Entwurf speichern|Salva progetto|Guardar diseño
Supprimer|Delete|Löschen|Elimina|Eliminar
Repères de conception|Design guide|Entwurfshilfe|Guida|Guía de diseño
Soutenir sur Ko-fi|Support on Ko-fi|Auf Ko-fi helfen|Sostieni su Ko-fi|Apoyar en Ko-fi
L’IA ne fait|AI can’t do|KI kann nicht|L’IA non fa|La IA no lo hace
pas tout.|everything.|alles.|tutto.|todo.
Et toi, tu ajouterais|What would you|Was würdest du|Tu cosa|¿Qué añadirías
quoi ?|add?|ergänzen?|aggiungeresti?|tú?`
const phrases=`Une pièce par couche, toutes les répétitions en position. Les couches du bas sont prioritaires à l’export multipièce.|One part per layer. Lower layers have priority in multi-part exports.|Ein Teil je Ebene. Untere Ebenen haben Vorrang beim Export.|Una parte per livello. Quelli in basso hanno priorità in esportazione.|Una pieza por capa. Las inferiores tienen prioridad al exportar.
Pièce imprimée à part. Choisis son logement et son mode de fixation.|Printed separately. Choose a pocket and fastening method.|Separat gedruckt. Aussparung und Befestigung wählen.|Stampa separata. Scegli sede e fissaggio.|Se imprime aparte. Elige hueco y fijación.
Même pièce et même filament que son support, y compris dans le ZIP et le 3MF.|Same part and filament as the support, including ZIP and 3MF.|Gleiches Teil und Filament wie der Träger, auch in ZIP und 3MF.|Stessa parte e filamento del supporto, anche in ZIP e 3MF.|Misma pieza y filamento que el soporte, incluso en ZIP y 3MF.
Zone hachurée pour modifier le remplissage sans changer le bijou. Utilise le ZIP assemblé.|Hatched zone for infill changes. Use the assembly ZIP.|Schraffierter Bereich für Füllung. Montage-ZIP verwenden.|Area tratteggiata per il riempimento. Usa lo ZIP montato.|Área rayada para cambiar el relleno. Usa el ZIP montado.
La zone rayée sera soustraite à l’export. Vérifie le résultat avec « Voir le STL du bijou ».|Striped areas are cut out at export. Check the STL preview.|Schraffur wird ausgeschnitten. STL in der Vorschau prüfen.|L’area tratteggiata verrà sottratta. Verifica l’anteprima STL.|Se recortará el área rayada. Comprueba el STL.
Deux languettes latérales. Teste un insert avant de lancer la série. Jeu par côté réglable.|Two flexible tabs. Test one insert before printing the set. Adjust the side gap.|Zwei Rastarme. Vor der Serie einen Einsatz testen. Spiel je Seite einstellbar.|Due linguette. Prova un inserto prima della serie. Gioco regolabile per lato.|Dos pestañas. Prueba un inserto antes de la serie. Holgura ajustable por lado.
Pour repousser la pièce depuis l’intérieur.|Push the insert out from inside.|Einsatz von innen herausdrücken.|Spingi dall’interno per estrarre.|Empuja desde dentro para extraer.
Un trou par lettre.|One hole per letter.|Ein Loch pro Buchstabe.|Un foro per lettera.|Un orificio por letra.
Ø conseillé au maximum|Maximum recommended Ø|Empfohlenes max. Ø|Ø massimo consigliato|Ø máximo recomendado
Le rayon place une ou plusieurs filles autour du centre de la mère.|Set the radius around each parent.|Radius um die Hauptform festlegen.|Imposta il raggio attorno alla madre.|Define el radio alrededor de la madre.
Une fille par mère sélectionnée. Les décalages restent réglables.|One child per selected parent. Adjust the offsets below.|Eine Kindform pro gewählter Hauptform. Versatz einstellbar.|Una figlia per madre selezionata. Offset regolabili.|Una hija por madre elegida. Desplazamientos ajustables.
À 50 %, le motif est à mi-chemin entre deux mères et repose sur le bijou.|50% places the child halfway between parents on the body.|50 % setzt die Form mittig zwischen die Hauptformen auf den Körper.|Al 50% il motivo si trova a metà tra le madri sul corpo.|Al 50 % la hija queda a mitad entre las madres sobre el cuerpo.
La forme et ses filles sont réfléchies de l’autre côté du bijou.|Mirror this shape and its children across the center.|Form und Kindformen spiegeln.|Specchia la forma e le figlie.|Refleja la forma y sus hijas.
La copie suit les réglages et garde la même orientation.|Keep the same orientation.|Ausrichtung beibehalten.|Mantieni l’orientamento.|Conservar orientación.
Règle le décalage axial. Au centre, un seul motif suffit.|Set the axial offset. Centered patterns appear once.|Achsversatz einstellen. Mittige Muster erscheinen nur einmal.|Imposta l’offset assiale. Al centro compare un solo motivo.|Ajusta el desfase axial. Los motivos centrados aparecen una vez.
Bord arrondi côté plateau. Vérifie la première couche et les surplombs, même avec une bordure d’adhérence.|Rounded edge on the bed. Check the first layer and overhangs even with a brim.|Rundung auf dem Druckbett. Erste Schicht und Überhänge auch mit Brim prüfen.|Bordo arrotondato sul piano. Controlla primo strato e sporgenze anche con brim.|Borde redondeado en la cama. Comprueba primera capa y voladizos incluso con borde de adhesión.
Chanfrein sur le plateau. Contrôle la largeur de contact dans le trancheur.|Bevel on the bed. Check contact width in the slicer.|Fase auf Druckbett. Auflage im Slicer prüfen.|Smusso sul piano. Controlla l’appoggio nello slicer.|Chaflán en la cama. Verifica el apoyo en el laminador.
Sélectionne une pièce, puis une teinte. Clique sur son nuancier pour une couleur personnalisée.|Choose a part and a color. Click its swatch for a custom color.|Teil und Farbe wählen. Farbfeld für eigene Farben anklicken.|Scegli una parte e un colore. Clicca il campione per personalizzare.|Elige pieza y color. Pulsa la muestra para personalizar.
Choisis une deuxième couleur pour rythmer la série.|Pick a second color.|Zweite Farbe wählen.|Scegli un secondo colore.|Elige otro color.
Ce réglage concerne les reliefs de base du 3MF. Pour les couches Studio, choisis leur rôle dans Motif et exporte en ZIP.|Applies to base reliefs. For Studio layers choose a role under Pattern and export as ZIP.|Gilt für Basisreliefs. Für Studio die Rolle unter Muster wählen und ZIP exportieren.|Per i rilievi della base. Per Studio scegli il ruolo in Motivo ed esporta ZIP.|Para relieves de base. En Studio elige función en Motivo y exporta ZIP.
Le 3MF contient les teintes et les pièces. Vérifie l’affectation des filaments dans le trancheur.|Check 3MF filament assignments in the slicer.|3MF-Filamentzuordnung im Slicer prüfen.|Controlla i filamenti 3MF nello slicer.|Comprueba los filamentos del 3MF en el laminador.
L’anneau repose sur un bord. La largeur donne la hauteur imprimée.|The ring rests on its rim. Its width is the printed height.|Ring liegt auf der Kante. Breite entspricht Druckhöhe.|L’anello poggia sul bordo. La larghezza è l’altezza stampata.|El aro descansa en el borde. El ancho determina la altura impresa.
Les deux extrémités touchent le plateau. Contrôle le sommet intérieur de la voûte avant impression.|Both ends rest on the bed. Check the top of the arch.|Beide Enden auf der Platte. Bogen oben prüfen.|Estremità sul piano. Verifica la volta.|Ambos extremos apoyados. Revisa el arco.
Le bijou et son berceau sont reliés par des picots. Fais un essai avant une grande impression.|Breakaway pins connect the stand. Test first.|Stifte verbinden den Ständer. Vorher testen.|Perni staccabili sul supporto. Prova prima.|Pines separables en la base. Haz una prueba.
Des surfaces sont sous le seuil. Contrôle les appuis dans le trancheur.|Check steep overhangs in your slicer.|Überhänge im Slicer prüfen.|Controlla gli sbalzi nello slicer.|Verifica los voladizos en el laminador.
Aucune face du bijou sous le seuil hors plateau.|No faces below the limit above the bed.|Keine Flächen unter dem Grenzwert über dem Bett.|Nessuna faccia sotto il limite sopra il piano.|Sin caras bajo el límite encima de la cama.
Ce contrôle mesure seulement l’angle depuis le plateau. Il ne détecte pas les débuts de couches dans le vide. Vérifie les ailettes, les ponts et la voûte couche par couche dans le trancheur.|Angle check only. Check bridges and floating areas layer by layer.|Nur Winkelprüfung. Brücken und freie Bereiche schichtweise prüfen.|Solo verifica angolare. Controlla ponti e parti sospese strato per strato.|Solo mide ángulos. Comprueba puentes y zonas sin apoyo capa a capa.
Le 3MF multiplateau utilise les repères Bambu Studio. Vérifie le plateau, les filaments et les positions. Utilise le ZIP pour les modificateurs.|Multi-plate uses Bambu Studio coordinates. Check bed size, filaments and positions. Use ZIP for modifiers.|Mehrplatten nach Bambu Studio. Bettgröße, Filamente und Positionen prüfen. ZIP für Modifikatoren.|Coordinate Bambu Studio. Verifica piano, filamenti e posizioni. ZIP per i modificatori.|Coordenadas de Bambu Studio. Revisa cama, filamentos y posiciones. ZIP para modificadores.
Bambu Studio · Décompresse le ZIP assemblé, sélectionne tous les STL ensemble et importe-les comme un objet à plusieurs pièces.|Bambu Studio · Unzip and import all STL files together as one object with multiple parts.|Bambu Studio · ZIP entpacken und alle STL gemeinsam als ein Objekt mit mehreren Teilen importieren.|Bambu Studio · Estrai e importa tutti gli STL insieme come un oggetto con più parti.|Bambu Studio · Descomprime e importa todos los STL juntos como objeto de varias piezas.
Créer Rave Mass m’a demandé beaucoup de temps… et de crédits. Merci de soutenir le projet sur Ko-fi ou de vous abonner à ma chaîne YouTube !|Rave Mass took time and credits. Support me on Ko-fi or subscribe to my YouTube channel!|Rave Mass hat Zeit und Credits gekostet. Unterstütze mich auf Ko-fi oder abonniere meinen YouTube-Kanal!|Rave Mass ha richiesto tempo e crediti. Sostienimi su Ko-fi o iscriviti al mio canale YouTube!|Rave Mass me ha costado tiempo y créditos. ¡Apóyame en Ko-fi o suscríbete a mi canal de YouTube!
J’aimerais faire pulser mes bijoux au rythme des basses avec des LED et un Arduino. Lui, il imagine un présentoir serpent.|I’d love my jewelry to pulse to the bass with LEDs and an Arduino. He’s designing a snake stand.|Mit LEDs und Arduino soll mein Schmuck zum Bass pulsieren. Er entwirft einen Schlangenständer.|Vorrei gioielli che pulsano a ritmo di bassi con LED e Arduino. Lui progetta un espositore a serpente.|Quiero que mis joyas sigan el ritmo de los bajos con LED y Arduino. Él diseña un expositor serpiente.
Un dessin, un modèle, du code ? Viens faire évoluer Rave Mass, avec ou sans IA !|A sketch, a design, some code? Help shape Rave Mass, with or without AI!|Skizze, Modell oder Code? Gestalte Rave Mass mit oder ohne KI mit!|Un disegno, un modello, del codice? Fai crescere Rave Mass, con o senza IA!|¿Un dibujo, modelo o código? ¡Mejora Rave Mass con o sin IA!
Profondeur limitée pour conserver le fond. Active le mode traversant pour aller plus loin.|Depth limited to retain the floor. Enable thin floors to go deeper.|Tiefe begrenzt. Für mehr Tiefe dünne Böden zulassen.|Profondità limitata. Abilita il fondo sottile per scavare ancora.|Profundidad limitada. Permite fondo fino para profundizar.
Fond sous 0,6 mm. Vérifie les appuis avant impression.|Floor under 0.6 mm. Check support.|Boden unter 0,6 mm. Auflage prüfen.|Fondo sotto 0,6 mm. Controlla l’appoggio.|Fondo menor de 0,6 mm. Revisa el apoyo.
La fille est hors de sa mère. Choisis le corps du bijou ou rapproche la fille.|Child outside parent. Choose the body or move closer.|Außerhalb der Hauptform. Körper wählen oder näher schieben.|Fuori dalla madre. Scegli il corpo o avvicina la figlia.|Fuera de la madre. Elige el cuerpo o acerca la hija.
Sans logement, vérifie la zone de collage sur la courbe.|No pocket. Check contact on the curve.|Keine Aussparung. Klebefläche prüfen.|Senza sede. Controlla l’incollaggio.|Sin hueco. Revisa la zona de pegado.
Clip · choisis un hexagone de 16 mm ou un rectangle de 10 × 8 mm au minimum.|Clip · use a 16 mm hexagon or a 10 × 8 mm rectangle or larger.|Clip · mindestens 16 mm Sechseck oder 10 × 8 mm Rechteck.|Clip · esagono da 16 mm o rettangolo da 10 × 8 mm minimo.|Clip · hexágono de 16 mm o rectángulo de 10 × 8 mm mínimo.
Clip · augmente la profondeur ou réduis la taille pour loger les crans.|Clip · deepen pocket or reduce size.|Clip · tiefer oder kleiner einstellen.|Clip · aumenta profondità o riduci misura.|Clip · aumenta profundidad o reduce tamaño.
Clip · conserve 0,8 mm de matière au fond et autour des encoches.|Clip · leave 0.8 mm below and around the notches.|Clip · 0,8 mm unter und neben den Kerben lassen.|Clip · lascia 0,8 mm sotto e intorno agli incavi.|Clip · deja 0,8 mm bajo y alrededor de las muescas.
Joins le projet JSON à ta demande. Essaie « Garde les dimensions et les identifiants des couches, change la répartition des motifs et renvoie le JSON complet. » Rouvre le fichier dans Rave Mass et vérifie le résultat avant impression.|Attach the JSON and ask AI to vary the pattern while preserving dimensions and layer IDs. Reopen and check before printing.|JSON anhängen. Muster ändern lassen und Maße und IDs erhalten. Vor dem Druck prüfen.|Allega il JSON. Chiedi di variare il motivo mantenendo misure e ID. Riapri e verifica.|Adjunta el JSON. Pide variar el motivo manteniendo dimensiones e identificadores. Abre y revisa.`
const tips=`Compris|Got it|Verstanden|Capito|Entendido
Ajouter une fille à|Add a child to|Kindform hinzufügen zu|Aggiungi figlia a|Añadir hija a
Grille du plateau|Bed grid|Plattenraster|Griglia|Cuadrícula
Choisir un axe de vue|Choose a view axis|Achse auswählen|Scegli un asse|Elegir un eje
Mode de conception|Design mode|Modus|Modalità|Modo
Ajouter une ouverture au bras|Open arm ring|Armring öffnen|Apri anello braccio|Abrir aro de brazo
Fermer l’anneau du bras|Close arm ring|Armring schließen|Chiudi anello braccio|Cerrar aro de brazo
Fond restant|Floor|Restboden|Fondo|Fondo
Export interrompu.|Export stopped.|Export gestoppt.|Esportazione interrotta.|Exportación interrumpida.
dépassement du bord ou de l’ouverture.|crosses edge or opening.|ragt über Rand oder Öffnung.|oltre il bordo o l’apertura.|supera el borde o la apertura.
répétitions superposées. Réduis la taille ou autorise le chevauchement.|copies overlap. Reduce size or allow overlap.|Überlappung. Verkleinern oder Überlappung erlauben.|copie sovrapposte. Riduci o consenti sovrapposizione.|copias superpuestas. Reduce o permite la superposición.
fond plat hors du support. Réduis la taille ou ajuste la profondeur.|flat back outside body. Reduce size or adjust depth.|Boden außerhalb. Größe oder Tiefe ändern.|fondo esterno. Riduci la misura o regola la profondità.|fondo fuera del soporte. Reduce el tamaño o ajusta la profundidad.
Réduis le jeu au fond.|Reduce the bottom gap.|Bodenspiel verringern.|Riduci il gioco sul fondo.|Reduce la holgura al fondo.
Hors de la largeur ou de l’ouverture.|Outside the body or opening.|Außerhalb des Körpers.|Oltre il corpo o l’apertura.|Fuera del cuerpo o abertura.
Le fond plat dépasse du support. Augmente la profondeur ou réduis la taille.|Increase depth or reduce size.|Tiefe erhöhen oder verkleinern.|Aumenta la profondità o riduci la misura.|Aumenta la profundidad o reduce el tamaño.
Les répétitions se superposent.|Copies overlap.|Überlappung.|Copie sovrapposte.|Copias superpuestas.
Surplombs sous|Overhangs below|Überhänge unter|Sbalzi sotto|Voladizos bajo
Ajuster|Adjust|Einstellen|Regola|Ajustar
Régler|Set|Einstellen|Regola|Ajustar
Agrandir l’aperçu|Expand preview|Vorschau vergrößern|Espandi anteprima|Ampliar vista
Grille|Grid|Raster|Griglia|Cuadrícula
Maillage|Mesh|Netz|Mesh|Malla
Vue cotée|Dimensions|Bemaßung|Quote|Cotas
Recentrer la vue|Center view|Zentrieren|Centra|Centrar
Replier les modèles|Hide templates|Vorlagen ausblenden|Nascondi modelli|Ocultar modelos
Modèles précédents|Previous templates|Vorherige Vorlagen|Modelli precedenti|Modelos anteriores
Modèles suivants|Next templates|Nächste Vorlagen|Modelli successivi|Modelos siguientes
Supprimer la branche|Delete branch|Zweig löschen|Elimina ramo|Eliminar rama
Dupliquer la branche|Duplicate branch|Zweig duplizieren|Duplica ramo|Duplicar rama
Monter la couche|Move up|Nach oben|Sposta su|Subir capa
Descendre la couche|Move down|Nach unten|Sposta giù|Bajar capa
Largeur estimée|Estimated width|Geschätzte Breite|Larghezza stimata|Ancho estimado
Contact possible au centre|Possible contact at center|Mittiger Kontakt möglich|Possibile contatto centrale|Posible contacto central
Marge radiale au centre ≈|Radial clearance ≈|Spiel in der Mitte ≈|Gioco al centro ≈|Holgura central ≈
Plateau trop petit|Bed too small|Platte zu klein|Piano troppo piccolo|Cama demasiado pequeña
Toutes les pièces et les modificateurs en position|All parts and modifiers in place|Alle Teile und Modifikatoren in Position|Parti e modificatori in posizione|Piezas y modificadores en posición
Fond hors du support. Augmente la profondeur.|Pocket outside body. Increase depth.|Außerhalb des Körpers. Tiefe erhöhen.|Sede fuori supporto. Aumenta la profondità.|Hueco fuera del soporte. Aumenta la profundidad.
Insert sous 0,2 mm. Augmente le relief ou la profondeur.|Insert below 0.2 mm. Increase relief or depth.|Einsatz unter 0,2 mm. Relief oder Tiefe erhöhen.|Inserto sotto 0,2 mm. Aumenta rilievo o profondità.|Inserto inferior a 0,2 mm. Aumenta relieve o profundidad.
Clip · utilise le corps lisse du bijou.|Clip · use a smooth base.|Clip · glatten Körper verwenden.|Clip · usa una base liscia.|Clip · usa una base lisa.
Clip · jeu par côté de 0,08 à 0,30 mm, jeu au fond nul et chanfrein de 0,6 mm maximum.|Clip · side gap 0.08–0.30 mm, bottom gap 0, bevel up to 0.6 mm.|Clip · Seitenspiel 0,08–0,30 mm, Boden 0, Fase bis 0,6 mm.|Clip · gioco laterale 0,08–0,30 mm, fondo 0, smusso fino a 0,6 mm.|Clip · holgura lateral 0,08–0,30 mm, fondo 0, chaflán máximo 0,6 mm.
La fille est hors de sa mère.|Child outside parent.|Außerhalb der Hauptform.|Fuori dalla madre.|Fuera de la madre.
Ajoute une mère pour placer les premiers motifs. Sélectionne-la pour ajouter une fille.|Add a parent pattern, then select it to add a child.|Hauptform anlegen und für eine Kindform auswählen.|Aggiungi una madre e selezionala per aggiungere una figlia.|Añade una madre y selecciónala para añadir una hija.
Ajoute une forme mère sur le bijou. Tu pourras ensuite répartir des filles sur ses répétitions.|Add a parent to place child shapes on its repeats.|Hauptform hinzufügen und Kindformen darauf verteilen.|Aggiungi una madre e distribuisci le figlie sulle copie.|Añade una madre y distribuye hijas en sus copias.
Chaque enregistrement ajoute une copie dans « Mes créations », sur ce navigateur.|Each save adds a copy to My designs in this browser.|Jede Speicherung legt eine lokale Kopie an.|Ogni salvataggio crea una copia locale.|Cada guardado añade una copia local.
Création enregistrée dans ce navigateur|Design saved in this browser|Entwurf lokal gespeichert|Progetto salvato localmente|Diseño guardado en el navegador
Cette forme est monobloc.|One-piece shape.|Einteilige Form.|Pezzo unico.|Pieza única.
Les reliefs de même série forment une pièce commune.|Reliefs in a series share one part.|Reliefs je Serie als ein Teil.|Un elemento per serie.|Una pieza por serie.
Chaque relief aura sa propre pièce pour le trancheur.|Each relief is a separate part.|Jedes Relief ist ein eigenes Teil.|Ogni rilievo è separato.|Cada relieve es una pieza.
Projet prêt à rouvrir dans Rave Mass|Ready to reopen in Rave Mass|Bereit für Rave Mass|Pronto per Rave Mass|Listo para Rave Mass
Autres options d’export|More export options|Weitere Exportoptionen|Altre opzioni di esportazione|Más opciones de exportación
Exporter les fichiers 3D|Export 3D files|3D-Dateien exportieren|Esporta file 3D|Exportar archivos 3D
Exporter le projet modifiable|Export editable project|Bearbeitbares Projekt exportieren|Esporta progetto modificabile|Exportar proyecto editable
Partager sur un site 3D|Share on a 3D platform|Auf einer 3D-Plattform teilen|Condividi su un sito 3D|Compartir en una plataforma 3D
Copier un lien personnalisable|Copy a link to edit this design|Link zum Anpassen kopieren|Copia link per personalizzare|Copiar enlace para personalizar
Proposer ma création|Submit my design|Entwurf einreichen|Proponi la mia creazione|Proponer mi diseño
Copier les paramètres|Copy settings|Einstellungen kopieren|Copia parametri|Copiar parámetros
Coller les paramètres|Paste settings|Einstellungen einfügen|Incolla parametri|Pegar parámetros
Copier tous les paramètres|Copy all settings|Alle Einstellungen kopieren|Copia tutti i parametri|Copiar todos los parámetros
Copier|Copy|Kopieren|Copia|Copiar
Collage impossible|Cannot paste|Einfügen fehlgeschlagen|Impossibile incollare|No se puede pegar
Presse-papiers inaccessible|Clipboard unavailable|Zwischenablage nicht verfügbar|Appunti non disponibili|Portapapeles no disponible
Copie d’abord les paramètres d’une couche.|Copy a layer’s settings first.|Kopiere zuerst die Einstellungen einer Ebene.|Copia prima i parametri di un livello.|Copia primero los parámetros de una capa.
Copié dans le presse-papiers|Copied to clipboard|In die Zwischenablage kopiert|Copiato negli appunti|Copiado al portapapeles
Galerie|Gallery|Galerie|Galleria|Galería
+ Nouveau|+ New|+ Neu|+ Nuovo|+ Nuevo
+ Soumettre|+ Submit|+ Einreichen|+ Proponi|+ Enviar
Les photos validées apparaîtront ici.|Approved photos will appear here.|Freigegebene Fotos erscheinen hier.|Qui appariranno le foto approvate.|Aquí aparecerán las fotos aprobadas.
Proposer une réalisation|Submit a creation|Kreation einreichen|Proponi una creazione|Enviar una creación
Pseudonyme facultatif|Nickname (optional)|Pseudonym (optional)|Pseudonimo facoltativo|Seudónimo opcional
Description, matériaux, conseils…|Description, materials, tips…|Beschreibung, Materialien, Tipps…|Descrizione, materiali, consigli…|Descripción, materiales, consejos…
Photo facultative|Optional photo|Optionales Foto|Foto facoltativa|Foto opcional
JPEG, PNG ou WebP, 12 Mo maximum|JPEG, PNG or WebP, up to 12 MB|JPEG, PNG oder WebP, max. 12 MB|JPEG, PNG o WebP, massimo 12 MB|JPEG, PNG o WebP, máximo 12 MB
J’autorise da23real à publier les éléments joints dans la galerie après validation.|I allow da23real to publish the attachments in the gallery after review.|Ich erlaube da23real, die Anhänge nach Prüfung in der Galerie zu veröffentlichen.|Autorizzo da23real a pubblicare gli allegati nella galleria dopo la verifica.|Autorizo a da23real a publicar los archivos adjuntos en la galería tras revisarlos.
Photo non prise en charge|Unsupported photo|Foto wird nicht unterstützt|Foto non supportata|Foto no compatible
Photo illisible|Cannot read photo|Foto nicht lesbar|Foto illeggibile|No se puede leer la foto
Préparer la proposition|Prepare submission|Beitrag vorbereiten|Prepara la proposta|Preparar el envío
Choisis une photo ou le projet, puis confirme ton autorisation.|Choose a photo or the project, then confirm your permission.|Wähle ein Foto oder das Projekt und bestätige deine Zustimmung.|Scegli una foto o il progetto e conferma il consenso.|Elige una foto o el proyecto y confirma tu autorización.
Vérifie la photo.|Check the photo.|Prüfe das Foto.|Controlla la foto.|Revisa la foto.
Contenu du ZIP|ZIP contents|ZIP-Inhalt|Contenuto dello ZIP|Contenido del ZIP
Télécharger le ZIP|Download ZIP|ZIP herunterladen|Scarica ZIP|Descargar ZIP
Ouvrir Discord|Open Discord|Discord öffnen|Apri Discord|Abrir Discord
Envoyer…|Send…|Senden…|Invia…|Enviar…
Personnaliser|Customize|Anpassen|Personalizza|Personalizar
Création partagée|Shared design|Geteilter Entwurf|Creazione condivisa|Diseño compartido
Ouvrir dans l’atelier|Open in the workshop|In der Werkstatt öffnen|Apri nel laboratorio|Abrir en el taller
Lien de création invalide|Invalid design link|Ungültiger Entwurfslink|Link alla creazione non valido|Enlace de diseño no válido
Lien personnalisable|Link to edit the design|Link zum Anpassen|Link per personalizzare|Enlace para personalizar
Modifie la description, copie-la puis colle-la sur la plateforme de ton choix avec les fichiers exportés.|Edit the description, then copy and paste it on your chosen platform with the exported files.|Bearbeite die Beschreibung und füge sie mit den exportierten Dateien auf der gewählten Plattform ein.|Modifica la descrizione, copiala e incollala sulla piattaforma scelta insieme ai file esportati.|Edita la descripción, cópiala y pégala en la plataforma que elijas junto con los archivos exportados.
Copier la description|Copy description|Beschreibung kopieren|Copia descrizione|Copiar descripción
Ajouter le lien personnalisable|Add a link to edit this design|Link zum Anpassen hinzufügen|Aggiungi link per personalizzare|Añadir enlace para personalizar
Autres applications|Other apps|Weitere Apps|Altre app|Otras aplicaciones
Réalisé avec Rave Mass|Made with Rave Mass|Erstellt mit Rave Mass|Realizzato con Rave Mass|Creado con Rave Mass
Choisis une police intégrée pour partager un lien reproductible.|Choose a built-in font so others can open the same design.|Wähle eine integrierte Schriftart, damit andere den Entwurf öffnen können.|Scegli un carattere integrato per condividere lo stesso progetto.|Elige una fuente integrada para que otros puedan abrir el mismo diseño.
Lien trop long. Partage le fichier JSON.|Link too long. Share the JSON file.|Link zu lang. Teile die JSON-Datei.|Link troppo lungo. Condividi il file JSON.|Enlace demasiado largo. Comparte el archivo JSON.
Lien trop long|Link too long|Link zu lang|Link troppo lungo|Enlace demasiado largo
Création trop volumineuse|Design too large|Entwurf zu groß|Creazione troppo grande|Diseño demasiado grande
Modifications non enregistrées|Unsaved changes|Ungespeicherte Änderungen|Modifiche non salvate|Cambios sin guardar
Ce modèle contient des modifications non enregistrées. Que veux-tu faire ?|This design has unsaved changes. What would you like to do?|Dieser Entwurf enthält ungespeicherte Änderungen. Was möchtest du tun?|Questo modello contiene modifiche non salvate. Cosa vuoi fare?|Este modelo tiene cambios sin guardar. ¿Qué quieres hacer?
Quitter sans enregistrer|Leave without saving|Ohne Speichern verlassen|Esci senza salvare|Salir sin guardar
Ne plus afficher ce message|Don’t show this again|Nicht mehr anzeigen|Non mostrare più|No volver a mostrar
Anciennes couches désactivées|Previously disabled layers|Zuvor deaktivierte Ebenen|Livelli prima disattivati|Capas antes desactivadas
toutes sont maintenant actives à l’export. Vérifie le modèle.|All are now included in exports. Check the design.|Alle werden jetzt exportiert. Prüfe den Entwurf.|Ora vengono esportati tutti. Verifica il modello.|Ahora se exportan todas. Revisa el modelo.
Aperçu simplifié|Simplified preview|Einfache Vorschau|Anteprima semplificata|Vista previa simplificada
calcul 3D indisponible|3D calculation unavailable|3D-Berechnung nicht verfügbar|Calcolo 3D non disponibile|Cálculo 3D no disponible
Place * entre les deux parties du texte pour les aligner autour de la mère.|Put * between the two text sections to align them around the parent.|Setze * zwischen die Textteile, um sie an der Hauptform auszurichten.|Inserisci * tra le due parti del testo per allinearle intorno alla madre.|Pon * entre las dos partes del texto para alinearlas alrededor de la madre.
Intérieur|Inner|Innen|Interno|Interior
Centré|Centered|Zentriert|Centrato|Centrado
Extérieur|Outer|Außen|Esterno|Exterior
Justifié|Justified|Blocksatz|Giustificato|Justificado
Distance à la mère|Gap to parent|Abstand zur Hauptform|Distanza dalla madre|Distancia a la madre
Chanfrein adaptatif (local)|Adaptive chamfer (local)|Adaptive Fase (lokal)|Smusso adattivo (locale)|Chaflán adaptativo (local)
Chanfrein plus doux sur les zones fines et les angles serrés, maillage fermé|Reduce the chamfer around thin details and sharp corners while keeping the mesh closed.|Kleinere Fase an feinen Details und spitzen Ecken bei geschlossenem Netz.|Smusso ridotto nei dettagli sottili e negli angoli acuti, con mesh chiusa.|Reduce el chaflán en detalles finos y ángulos agudos con malla cerrada.
Profil du chanfrein|Chamfer profile|Fasenprofil|Profilo dello smusso|Perfil del chaflán
Enveloppe extérieure|Outer envelope|Außenhülle|Involucro esterno|Envolvente exterior
Limiter au plateau|Limit to bed|Auf Druckbett begrenzen|Limita al piano|Limitar a la cama
Marge par bord|Margin per edge|Randabstand|Margine per lato|Margen por lado
Plateau|Print bed|Druckbett|Piano di stampa|Cama de impresión
Dépassement du plateau|Exceeds print bed|Druckbett überschritten|Supera il piano|Supera la cama
Encombrement orienté|Print dimensions|Druckmaße|Ingombro di stampa|Dimensiones de impresión
mm · réglable dans Impression|mm · set in Print|mm · unter Druck einstellen|mm · regola in Stampa|mm · ajustable en Impresión
Décompresser automatiquement après export ZIP · dossier voisin sécurisé|Extract ZIP automatically into a new folder next to it|ZIP automatisch in einen neuen Ordner daneben entpacken|Estrai lo ZIP in una nuova cartella accanto al file|Extraer el ZIP en una carpeta nueva junto al archivo
ZIP conservé et décompressé|ZIP saved and extracted|ZIP gespeichert und entpackt|ZIP salvato ed estratto|ZIP guardado y extraído
ZIP enregistré|ZIP saved|ZIP gespeichert|ZIP salvato|ZIP guardado
Export annulé|Export canceled|Export abgebrochen|Esportazione annullata|Exportación cancelada
Coupe de bordure|Edge cut|Randausschnitt|Taglio sul bordo|Corte de borde
Contrôle de coupe indisponible|Cut check unavailable|Schnittprüfung nicht verfügbar|Controllo taglio non disponibile|Comprobación de corte no disponible
Proposer une correction|Suggest a fix|Korrektur vorschlagen|Proponi correzione|Proponer corrección
Aucune amélioration trouvée. Vérifie les supports dans le trancheur.|No improvement found. Check supports in the slicer.|Keine Verbesserung gefunden. Prüfe die Stützen im Slicer.|Nessun miglioramento. Verifica i supporti nello slicer.|No se encontró ninguna mejora. Revisa los soportes en el laminador.
Solide détaché ou départ dans le vide possible|A separate solid or unsupported start is possible|Losgelöster Körper oder freier Druckbeginn möglich|Possibile solido staccato o inizio nel vuoto|Posible sólido suelto o inicio en el aire
Alertes|Warnings|Warnungen|Avvisi|Alertas
Correction automatique|Auto-fix|Automatisch korrigieren|Correzione automatica|Corrección automática
Correction automatique appliquée|Automatic fix applied|Automatisch korrigiert|Correzione applicata|Corrección aplicada
Correction partielle|Partial fix|Teils korrigiert|Correzione parziale|Corrección parcial
risques résiduels conservés|some risks remain|Restrisiken bleiben|restano alcuni rischi|quedan algunos riesgos
Ctrl + Z pour annuler|Ctrl + Z to undo|Strg + Z zum Rückgängigmachen|Ctrl + Z per annullare|Ctrl + Z para deshacer
Logement à examiner|Recess to inspect|Aussparung prüfen|Sede da esaminare|Alojamiento que revisar
Avant|Before|Vorher|Prima|Antes
Après|After|Nachher|Dopo|Después
Isoler le logement · glisser pour tourner, molette pour zoomer|Isolate recess · drag to rotate, scroll to zoom|Aussparung isolieren · ziehen zum Drehen, Mausrad zum Zoomen|Isola la sede · trascina per ruotare, rotella per lo zoom|Aislar alojamiento · arrastra para girar, rueda para acercar
Aperçu 3D interactif du logement : glisser pour tourner, molette pour zoomer|3D preview of the recess. Drag to rotate and scroll to zoom.|3D-Vorschau der Aussparung. Ziehen zum Drehen, Mausrad zum Zoomen.|Anteprima 3D della sede. Trascina per ruotare, rotella per lo zoom.|Vista 3D del alojamiento. Arrastra para girar y usa la rueda para acercar.
Angle (°)|Angle (°)|Winkel (°)|Angolo (°)|Ángulo (°)
Profondeur (mm)|Depth (mm)|Tiefe (mm)|Profondità (mm)|Profundidad (mm)
0 mm = toute la profondeur disponible. Une valeur plus faible préserve une partie des flancs droits.|0 mm uses the full depth. A smaller positive value leaves part of the walls straight.|0 mm nutzt die volle Tiefe. Ein kleinerer positiver Wert erhält einen Teil der geraden Wände.|0 mm usa tutta la profondità. Un valore positivo inferiore lascia parte delle pareti dritte.|0 mm usa toda la profundidad. Un valor positivo menor conserva parte de las paredes rectas.
Prévisualiser le chanfrein|Preview chamfer|Fase anzeigen|Anteprima smusso|Vista previa del chaflán
Chanfreiner les surplombs et exporter|Chamfer overhangs and export|Überhänge anfasen und exportieren|Smussa le sporgenze ed esporta|Achaflanar voladizos y exportar
Continuer sans correction · supports dans le trancheur|Continue unchanged · add supports in slicer|Unverändert fortfahren · Stützen im Slicer|Continua senza correzioni · supporti nello slicer|Continuar sin corregir · soportes en el laminador
Retour à l’édition|Back to editing|Zur Bearbeitung|Torna alla modifica|Volver a editar
Surplombs des logements|Recess overhangs|Überhänge an Aussparungen|Sporgenze nelle sedi|Voladizos en alojamientos
Surfaces à vérifier|Surfaces to check|Flächen prüfen|Superfici da verificare|Superficies que revisar
Aucun plafond de logement à évaser. Vérifie les surfaces signalées dans le trancheur.|No recess roofs to bevel. Check the flagged surfaces in the slicer.|Keine Aussparung zum Anfasen. Prüfe die markierten Flächen im Slicer.|Nessuna sede da smussare. Controlla le superfici segnalate nello slicer.|No hay techos que achaflanar. Revisa las superficies señaladas en el laminador.
Surface des faces à contrôler dans le trancheur.|Area to check in the slicer.|Im Slicer zu prüfende Fläche.|Area da verificare nello slicer.|Área que revisar en el laminador.
aucun surplomb détecté|no overhangs detected|keine Überhänge erkannt|nessuna sporgenza rilevata|no se detectaron voladizos
Logements|Recesses|Aussparungen|Sedi|Alojamientos
Vert|Green|Grün|Verde|Verde
pente corrigée|corrected slope|korrigierte Neigung|pendenza corretta|pendiente corregida
Orange|Orange|Orange|Arancione|Naranja
surplomb restant|remaining overhang|verbleibender Überhang|sporgenza residua|voladizo restante
surplomb détecté|overhang detected|Überhang erkannt|sporgenza rilevata|voladizo detectado
Vue locale|Local view|Detailansicht|Vista locale|Vista local
Sélection|Selection|Auswahl|Selezione|Selección
Fond incliné ou logement protégé. Aucune correction locale.|Sloped floor or protected recess. No local fix.|Schräger Boden oder geschützte Aussparung. Keine lokale Korrektur.|Fondo inclinato o sede protetta. Nessuna correzione locale.|Fondo inclinado o alojamiento protegido. Sin corrección local.
Lance l’aperçu pour contrôler les nouvelles pentes.|Preview to check the new slopes.|Prüfe die neuen Neigungen in der Vorschau.|Avvia l’anteprima per verificare le nuove pendenze.|Abre la vista previa para revisar las nuevas pendientes.
Découpe et contrôle du maillage…|Cutting and checking mesh…|Netz wird geschnitten und geprüft…|Taglio e verifica della mesh…|Cortando y comprobando la malla…
Comparaison des logements impossible.|Cannot compare recesses.|Vergleich der Aussparungen nicht möglich.|Impossibile confrontare le sedi.|No se pueden comparar los alojamientos.
Évasement limité localement pour préserver la matière.|Bevel limited locally to preserve material.|Fase lokal begrenzt, um Material zu erhalten.|Smusso limitato localmente per conservare materiale.|Chaflán limitado localmente para conservar material.
Des surplombs subsistent. Vérifie les supports dans le trancheur.|Overhangs remain. Check supports in the slicer.|Überhänge bleiben. Prüfe die Stützen im Slicer.|Restano sporgenze. Controlla i supporti nello slicer.|Quedan voladizos. Revisa los soportes en el laminador.
Aucun surplomb résiduel détecté sur les logements. Vérifie le tranchage.|No remaining overhangs detected in recesses. Check slicing.|Keine Überhänge in den Aussparungen erkannt. Prüfe die Schichten im Slicer.|Nessuna sporgenza residua nelle sedi. Controlla lo slicing.|No quedan voladizos en los alojamientos. Revisa el laminado.
Correction indisponible|Fix unavailable|Korrektur nicht verfügbar|Correzione non disponibile|Corrección no disponible
Contrôle les appuis avant impression.|Check supports before printing.|Prüfe die Auflageflächen vor dem Druck.|Verifica gli appoggi prima di stampare.|Revisa los apoyos antes de imprimir.
Mode avancé · couches mères et filles|Advanced mode · parent and child layers|Erweitert · Haupt- und Kindformen|Modalità avanzata · livelli madre e figlia|Modo avanzado · capas madre e hija
Mode Expert · limites élargies et saisie libre|Expert mode · wider limits and free input|Expertenmodus · größere Bereiche und freie Eingabe|Modalità esperto · limiti estesi e input libero|Modo experto · límites ampliados y entrada libre
Annuler (Ctrl + Z)|Undo (Ctrl + Z)|Rückgängig (Strg + Z)|Annulla (Ctrl + Z)|Deshacer (Ctrl + Z)
Rétablir (Ctrl + Y)|Redo (Ctrl + Y)|Wiederholen (Strg + Y)|Ripeti (Ctrl + Y)|Rehacer (Ctrl + Y)
Enregistrer dans ce navigateur|Save in this browser|In diesem Browser speichern|Salva nel browser|Guardar en este navegador
Couches de motifs|Pattern layers|Musterebenen|Livelli dei motivi|Capas de motivos
Supprimer la couche et ses filles|Delete layer and children|Ebene mit Kindformen löschen|Elimina livello e figlie|Eliminar la capa y sus hijas
Vue 3D du bijou|3D jewelry view|3D-Schmuckansicht|Vista 3D del gioiello|Vista 3D de la joya
Tourner avec la souris ou les flèches. Déplacer avec le clic droit. Zoom avec la molette ou les touches plus et moins.|Rotate with the mouse or arrow keys. Right-drag to pan. Zoom with the wheel or plus and minus keys.|Mit Maus oder Pfeiltasten drehen. Mit rechter Maustaste verschieben. Mit Mausrad oder Plus und Minus zoomen.|Ruota con il mouse o le frecce. Sposta con il tasto destro. Zoom con la rotella o i tasti più e meno.|Gira con el ratón o las flechas. Desplaza con el botón derecho. Usa la rueda o las teclas más y menos para el zoom.
Affichage|View|Ansicht|Vista|Vista
Dérouler le bijou à plat|Unroll jewelry|Schmuck abwickeln|Srotola il gioiello|Desplegar la joya
Expert · risques d’impression accrus|Expert · higher print risk|Experte · erhöhtes Druckrisiko|Esperto · maggiori rischi di stampa|Experto · mayor riesgo de impresión
Réduire ou développer les alertes|Collapse or expand warnings|Warnungen ein- oder ausklappen|Comprimi o espandi avvisi|Contraer o ampliar alertas
Choisir les couleurs des pièces|Choose part colors|Teilefarben wählen|Scegli i colori dei pezzi|Elegir colores de las piezas
Palette de couleurs|Color palette|Farbpalette|Tavolozza colori|Paleta de colores
Zoom arrière|Zoom out|Verkleinern|Riduci zoom|Alejar
Remettre le zoom à 100 %|Reset zoom to 100%|Zoom auf 100 % setzen|Ripristina zoom al 100%|Restablecer zoom al 100 %
Zoom avant|Zoom in|Vergrößern|Aumenta zoom|Acercar
Recentrer la vue (double-clic)|Recenter view (double-click)|Ansicht zentrieren (Doppelklick)|Ricentra vista (doppio clic)|Centrar vista (doble clic)
Zone du mannequin|Body reference|Körpermodell|Riferimento corporeo|Referencia corporal
Mannequin du bras|Arm model|Armmodell|Modello del braccio|Modelo de brazo
Mannequin du cou|Neck model|Halsmodell|Modello del collo|Modelo de cuello
Afficher ou retirer le mannequin du bras|Show or hide arm|Arm ein- oder ausblenden|Mostra o nascondi il braccio|Mostrar u ocultar el brazo
Afficher ou retirer le mannequin du cou|Show or hide neck|Hals ein- oder ausblenden|Mostra o nascondi il collo|Mostrar u ocultar el cuello
Régler le tour de bras|Adjust arm circumference|Armumfang anpassen|Regola circonferenza braccio|Ajustar contorno del brazo
Régler le tour de cou|Adjust neck circumference|Halsumfang anpassen|Regola circonferenza collo|Ajustar contorno del cuello
Réduire|Collapse|Einklappen|Riduci|Contraer
Nom du profil corporel|Body profile name|Name des Körperprofils|Nome profilo corporeo|Nombre del perfil corporal
Surplombs à vérifier|Check overhangs|Überhänge prüfen|Sporgenze da verificare|Voladizos que revisar
Bibliothèque de modèles|Design library|Vorlagenbibliothek|Libreria modelli|Biblioteca de modelos
Afficher ou masquer la liste de modèles|Show or hide designs|Vorlagen ein- oder ausblenden|Mostra o nascondi modelli|Mostrar u ocultar modelos
Afficher les modèles|Show designs|Vorlagen anzeigen|Mostra modelli|Mostrar modelos
Outils|Tools|Werkzeuge|Strumenti|Herramientas
Fabrication de la couche|Layer production|Ebenenfertigung|Produzione del livello|Fabricación de la capa
Forme du motif|Pattern shape|Musterform|Forma del motivo|Forma del motivo
Importer|Import|Importieren|Importa|Importar
Utiliser la police Impact installée sur Windows|Use Impact installed on Windows|Installierte Windows-Schrift Impact nutzen|Usa Impact installato su Windows|Usar Impact instalada en Windows
Incliner géométriquement cette couche de texte|Slant the text layer|Textebene neigen|Inclina il livello di testo|Inclinar esta capa de texto
Retirer la police locale|Remove local font|Lokale Schrift entfernen|Rimuovi carattere locale|Quitar la fuente local
Face visible de la pièce|Visible face|Sichtfläche|Faccia visibile|Cara visible
Pour repousser l’insert depuis l’intérieur du bijou.|Push the insert out from inside the jewelry.|Einsatz von innen herausdrücken.|Spingi l’inserto dall’interno del gioiello.|Empuja el inserto desde el interior de la joya.
Disposition des filles|Child placement|Kindformen anordnen|Posizione delle figlie|Disposición de las hijas
De chaque côté|On both sides|Beidseitig|Su entrambi i lati|A ambos lados
Type de symétrie axiale|Axial symmetry type|Art der Achsensymmetrie|Tipo di simmetria assiale|Tipo de simetría axial
Vague sur|Wave over|Welle über|Onda su|Onda en
Dissocier en filles indépendantes|Split into independent children|In einzelne Kindformen aufteilen|Separa in figlie indipendenti|Separar en hijas independientes
Dimensions et conseils d’impression|Dimensions and printing tips|Maße und Drucktipps|Dimensioni e consigli di stampa|Dimensiones y consejos de impresión
Réinitialiser les paramètres de ce modèle|Reset this design’s settings|Vorlage zurücksetzen|Ripristina parametri del modello|Restablecer parámetros del modelo
Réinitialiser les paramètres|Reset settings|Zurücksetzen|Ripristina parametri|Restablecer parámetros
Type de bijou|Jewelry type|Schmuckart|Tipo di gioiello|Tipo de joya
Ouvert|Open|Offen|Aperto|Abierto
Structure|Structure|Struktur|Struttura|Estructura
Relief existant|Existing relief|Vorhandenes Relief|Rilievo esistente|Relieve existente
Anneau plein|Solid band|Massiver Ring|Anello pieno|Aro macizo
Maillage croisé|Cross mesh|Kreuzgitter|Reticolo incrociato|Malla cruzada
Maillage hexagonal|Hex mesh|Wabengitter|Reticolo esagonale|Malla hexagonal
Flanc droit, facetté|Straight, faceted side|Gerade, facettierte Flanke|Fianco dritto a facce|Lado recto facetado
Flanc progressif|Gradual slope|Stetige Flanke|Fianco graduale|Lado progresivo
Alterner les motifs|Alternate patterns|Muster abwechseln|Alterna motivi|Alternar motivos
Soutenir Rave Mass|Support Rave Mass|Rave Mass unterstützen|Sostieni Rave Mass|Apoyar a Rave Mass
ZIP assemblé|Assembly ZIP|Montage-ZIP|ZIP assemblato|ZIP de montaje
STL en position|Positioned STL|Positionierte STL|STL posizionato|STL en posición
Solide complet en millimètres|Complete solid in millimeters|Gesamtkörper in Millimetern|Solido completo in millimetri|Sólido completo en milímetros
3MF multicolore|Multicolor 3MF|Mehrfarbige 3MF|3MF multicolore|3MF multicolor
Pièces et couleurs dans un fichier|Parts and colors in one file|Teile und Farben in einer Datei|Pezzi e colori in un file|Piezas y colores en un archivo
Contribuer à Rave Mass|Contribute to Rave Mass|Zu Rave Mass beitragen|Contribuisci a Rave Mass|Contribuir a Rave Mass
Profil GitHub de da23real|da23real’s GitHub profile|GitHub-Profil von da23real|Profilo GitHub di da23real|Perfil de GitHub de da23real
La zone rayée est soustraite à tous les solides qu’elle intersecte, y compris les inserts séparés. Vérifie l’aperçu réel automatique.|The striped area cuts through every solid it intersects, including separate inserts. Check the automatic preview.|Der schraffierte Bereich schneidet alle betroffenen Körper, auch separate Einsätze. Prüfe die automatische Vorschau.|La zona tratteggiata taglia tutti i solidi che attraversa, inclusi gli inserti separati. Verifica l’anteprima automatica.|La zona rayada corta todos los sólidos que atraviesa, incluidos los insertos separados. Revisa la vista previa automática.
Masquer la couche|Hide layer|Ebene ausblenden|Nascondi livello|Ocultar capa
Afficher la couche|Show layer|Ebene einblenden|Mostra livello|Mostrar capa
Indépendant|Independent|Eigenständig|Indipendente|Independiente
⚠ Surplomb|⚠ Overhang|⚠ Überhang|⚠ Sporgenza|⚠ Voladizo
surplomb, relief conseillé|overhang, recommended relief|Überhang, empfohlenes Relief|sporgenza, rilievo consigliato|voladizo, relieve recomendado
chanfrein ajusté|adjusted chamfer|angepasste Fase|smusso adattato|chaflán ajustado
Ajuste les décalages ou le nombre de répétitions.|Adjust offsets or repeat count.|Passe Versatz oder Anzahl der Wiederholungen an.|Regola gli spostamenti o il numero di ripetizioni.|Ajusta los desplazamientos o las repeticiones.
Paramètres copiés|Settings copied|Einstellungen kopiert|Parametri copiati|Parámetros copiados
Paramètres collés|Settings pasted|Einstellungen eingefügt|Parametri incollati|Parámetros pegados
Joindre le projet modifiable avec ses textes et réglages|Include the editable project with its text and settings|Bearbeitbares Projekt mit Texten und Einstellungen anhängen|Allega il progetto modificabile con testi e parametri|Adjuntar el proyecto editable con sus textos y ajustes
Rien n’est envoyé automatiquement. Transmets le ZIP à da23real en message privé sur Discord.|Nothing is sent automatically. Send the ZIP to da23real in a private Discord message.|Es wird nichts automatisch versendet. Schicke die ZIP-Datei per Discord-Privatnachricht an da23real.|Nessun invio automatico. Invia lo ZIP a da23real in un messaggio privato su Discord.|No se envía nada automáticamente. Envía el ZIP a da23real en un mensaje privado de Discord.
Angle depuis le plan du plateau. Les surplombs plus horizontaux sont signalés.|Angle from the print bed. Shallower overhangs are flagged.|Winkel zur Druckplatte. Flachere Überhänge werden markiert.|Angolo rispetto al piano. Le sporgenze più orizzontali sono segnalate.|Ángulo respecto a la cama. Se señalan los voladizos más horizontales.
Plateau utile dépassé|Exceeds usable bed area|Nutzfläche überschritten|Superata l’area utile|Supera el área útil
L’export reste possible.|You can still export.|Export weiterhin möglich.|Puoi comunque esportare.|Puedes exportar igualmente.
Corps après découpe et inserts à plat contrôlés lors de la fabrication.|The cut body and flat inserts are checked during export.|Der ausgeschnittene Körper und flache Einsätze werden beim Export geprüft.|Il corpo tagliato e gli inserti in piano vengono verificati all’esportazione.|El cuerpo recortado y los insertos planos se revisan al exportar.
Proposer une adaptation|Suggest adjustment|Anpassung vorschlagen|Proponi modifica|Proponer ajuste
Paramètres du bijou|Jewelry settings|Schmuckeinstellungen|Parametri gioiello|Parámetros de la joya
Faces à vérifier|Faces to check|Flächen prüfen|Facce da verificare|Caras que revisar
Surplombs estimés sous la pente choisie|Estimated overhangs below the selected slope|Geschätzte Überhänge unter der gewählten Neigung|Sporgenze stimate sotto la pendenza scelta|Voladizos estimados bajo la pendiente elegida
Porte-à-faux sous 45°|Overhang below 45°|Überhang unter 45°|Sporgenza sotto 45°|Voladizo inferior a 45°
Motif sans appui détecté|No support detected for pattern|Muster ohne Auflage|Motivo senza appoggio|Motivo sin apoyo
Contact fragile ou dépassement|Weak contact or overrun|Schwacher Kontakt oder Überstand|Contatto fragile o sporgenza|Contacto débil o saliente
Motif enterré|Buried pattern|Verdecktes Muster|Motivo nascosto|Motivo oculto
Pente de référence 45°|Reference slope 45°|Referenzneigung 45°|Pendenza di riferimento 45°|Pendiente de referencia 45°
Seuil actuel|Current threshold|Aktueller Grenzwert|Soglia attuale|Umbral actual
Pente|Slope|Neigung|Pendenza|Pendiente
Vérifie les reliefs et les bords de la base.|Check the relief and edges of the base.|Prüfe Relief und Kanten der Basis.|Verifica i rilievi e i bordi della base.|Revisa los relieves y los bordes de la base.
Un petit dépassement peut laisser des fils affaissés. Un support élevé peut marquer la face inférieure et gêner le ponçage.|A small overhang can leave sagging strands. Tall supports can mark the underside and make sanding harder.|Ein kleiner Überhang kann durchhängende Fäden verursachen. Hohe Stützen können die Unterseite markieren und das Schleifen erschweren.|Una piccola sporgenza può lasciare fili cadenti. Supporti alti possono segnare il fondo e complicare la levigatura.|Un pequeño saliente puede dejar hilos caídos. Los soportes altos pueden marcar la cara inferior y dificultar el lijado.
Paramètres à vérifier : angle, relief, chanfrein, pente du profil, pose à plat ou sur présentoir.|Check the angle, relief, chamfer, profile slope and print orientation.|Prüfe Winkel, Relief, Fase, Profilneigung und Druckausrichtung.|Verifica angolo, rilievo, smusso, pendenza del profilo e orientamento.|Revisa ángulo, relieve, chaflán, pendiente del perfil y orientación.
Une face descendante sous 45° ou une partie du contour peut manquer de support. Vérifie le tranchage et les chanfreins.|A downward face below 45° or part of the outline may lack support. Check the slices and chamfers.|Eine nach unten gerichtete Fläche unter 45° oder ein Teil der Kontur kann ungestützt sein. Prüfe Schichten und Fasen.|Una faccia rivolta in basso sotto 45° o parte del contorno può essere priva di supporto. Verifica gli strati e gli smussi.|Una cara descendente por debajo de 45° o parte del contorno puede quedar sin soporte. Revisa las capas y los chaflanes.
Les points examinés ne touchent pas le support. Rapproche le motif ou décale-le vers un brin.|The sampled points miss the support. Move the pattern closer or toward a strand.|Die Prüfpunkte berühren die Auflage nicht. Verschiebe das Muster näher an einen Steg.|I punti esaminati non toccano il supporto. Avvicina il motivo o spostalo verso un filo.|Los puntos revisados no tocan el soporte. Acerca el motivo o muévelo hacia una tira.
Moins de la moitié des points examinés sont en contact, ou le motif dépasse du bord ou de l’ouverture. Augmente la liaison ou réduis le dépassement.|Fewer than half the points touch or the pattern extends past an edge or opening. Increase contact or reduce the overrun.|Weniger als die Hälfte der Punkte liegt auf oder das Muster ragt über Rand oder Öffnung. Erhöhe den Kontakt oder verringere den Überstand.|Meno della metà dei punti tocca il supporto o il motivo supera il bordo o l’apertura. Aumenta il contatto o riduci la sporgenza.|Menos de la mitad de los puntos toca el soporte o el motivo rebasa el borde o la abertura. Aumenta el contacto o reduce el saliente.
Le relief recouvre le motif aux points examinés. Augmente sa hauteur ou réduis son enfoncement.|Relief covers the pattern at the sampled points. Raise the pattern or reduce its depth.|Das Relief verdeckt das Muster an den Prüfpunkten. Erhöhe das Muster oder verringere die Tiefe.|Il rilievo copre il motivo nei punti esaminati. Alzalo o riduci la profondità.|El relieve cubre el motivo en los puntos revisados. Aumenta su altura o reduce la profundidad.
Estimation géométrique à vérifier dans le trancheur.|Check this geometric estimate in the slicer.|Geometrische Schätzung im Slicer prüfen.|Verifica la stima geometrica nello slicer.|Comprueba la estimación geométrica en el laminador.
Aucun contact fiable sous le motif|No reliable contact under the pattern|Kein sicherer Kontakt unter dem Muster|Nessun contatto stabile sotto il motivo|Sin contacto fiable bajo el motivo
Dépassement possible du bord ou de l’ouverture, ou motif trop éloigné du support.|The pattern may extend past the edge or opening or be too far from the support.|Das Muster ragt eventuell über Rand oder Öffnung oder liegt zu weit von der Auflage entfernt.|Il motivo può superare il bordo o l’apertura o essere troppo lontano dal supporto.|El motivo puede rebasar el borde o la abertura o estar demasiado lejos del soporte.
Paramètres à vérifier : taille, décalage radial, décalage axial, phase, distance et point d’ancrage.|Check size, radial and axial offsets, phase, distance and anchor point.|Prüfe Größe, radialen und axialen Versatz, Phase, Abstand und Ankerpunkt.|Verifica dimensioni, spostamenti radiale e assiale, fase, distanza e ancoraggio.|Revisa tamaño, desplazamientos radial y axial, fase, distancia y anclaje.
Support : moins de la moitié des points touchent le support, ou contact fragile.|Fewer than half of the points touch the support or contact is weak.|Weniger als die Hälfte der Punkte liegt auf oder der Kontakt ist schwach.|Meno della metà dei punti tocca il supporto o il contatto è fragile.|Menos de la mitad de los puntos toca el soporte o el contacto es débil.
Dépassement du bord, de l’ouverture ou de la mère ; vérifie la symétrie et le rayon.|Beyond the edge, opening or parent. Check symmetry and radius.|Überstand an Rand, Öffnung oder Hauptform. Prüfe Symmetrie und Radius.|Oltre il bordo, l’apertura o la madre. Verifica simmetria e raggio.|Rebasa el borde, la abertura o la madre. Revisa la simetría y el radio.
Paramètres à vérifier : taille, axial, phase, distance, nombre de répétitions et chevauchement.|Check size, axial offset, phase, distance, repeat count and overlap.|Prüfe Größe, Axialversatz, Phase, Abstand, Anzahl und Überlappung.|Verifica dimensioni, asse, fase, distanza, ripetizioni e sovrapposizione.|Revisa tamaño, eje, fase, distancia, repeticiones y solapamiento.
Motif enterré : le relief recouvre le motif aux points examinés.|Relief covers the pattern at the sampled points.|Das Relief verdeckt das Muster an den Prüfpunkten.|Il rilievo copre il motivo nei punti esaminati.|El relieve cubre el motivo en los puntos revisados.
Support : le motif peut dépasser sous le plateau ou manquer d’appui vers l’intérieur.|The pattern may extend below the bed or lack support on the inside.|Das Muster kann unter die Druckplatte ragen oder innen ohne Auflage sein.|Il motivo può scendere sotto il piano o restare senza appoggio all’interno.|El motivo puede sobresalir bajo la cama o quedar sin apoyo interior.
Paramètres à vérifier : relief, décalage radial, point d’ancrage et épaisseur de la base.|Check relief, radial offset, anchor point and base thickness.|Prüfe Relief, Radialversatz, Ankerpunkt und Basisstärke.|Verifica rilievo, spostamento radiale, ancoraggio e spessore della base.|Revisa relieve, desplazamiento radial, anclaje y espesor de la base.
Logement concerné|Affected recess|Betroffene Aussparung|Sede interessata|Alojamiento afectado
Logements concernés|Affected recesses|Betroffene Aussparungen|Sedi interessate|Alojamientos afectados
L’évasement retire de la matière au support, sans changer les inserts ni le projet.|Flaring removes material from the support without changing the inserts or project.|Die Aufweitung entfernt Material von der Auflage. Einsätze und Projekt bleiben unverändert.|La svasatura toglie materiale dal supporto senza cambiare inserti o progetto.|El ensanchado retira material del soporte sin modificar los insertos ni el proyecto.
Inserts à plat|Flat inserts|Flach liegende Einsätze|Inserti in piano|Insertos planos
À vérifier|Check|Prüfen|Da verificare|Revisar
Sections protégées|Protected sections|Geschützte Abschnitte|Sezioni protette|Secciones protegidas
Profil d’origine. Choisis une pente pour le modifier.|Original profile. Select a slope to edit.|Originalprofil. Neigung wählen.|Profilo originale. Scegli pendenza.|Perfil original. Elige pendiente.`
const entries=[words,phrases,tips].join('\n').split('\n').map(line=>line.split('|'))
const map=new Map(entries.map(row=>[row[0],row]))
const originals=new WeakMap()
let lang=0
function translate(s){
 if(!lang||!s)return s
 const key=s.trim()
 const exact=map.get(key)
 if(exact)return s.replace(key,()=>exact[lang])
 if(!/[a-zÀ-ÿ]/i.test(key))return s
 if(key.startsWith('Pour repousser la pièce')){
  let result=s
  for(const k of ['Pour repousser la pièce depuis l’intérieur.','Un trou par lettre.','Ø conseillé au maximum'])result=result.replace(k,map.get(k)[lang])
  return result
 }
 if(s.includes(' · ')||s.includes(' × ')||s.includes('   /   ')){
  return s.split(/( · | × |   \/   )/).map((piece,i)=>i%2?piece:translate(piece)).join('')
 }
 for(const prefix of ['Surplombs sous','Ajouter une fille à','Export interrompu.','Largeur estimée','Marge radiale au centre ≈','Relief conseillé jusqu’à','Ajuster','Bras','Cou','Mère','Fille']){
  if(key.startsWith(prefix+' ')&&map.has(prefix))return s.replace(prefix,map.get(prefix)[lang])
 }
 return s
}
function localize(node){
 if(!node.isConnected)return
 const el=node.nodeType===3?node.parentElement:node
 if(!el||el.closest('script,style,[translate=no],svg,.pick strong,.tint,.card .select span,#variants,#summary'))return
 if(node.nodeType===3){
  const before=originals.get(node)
  const raw=before?.last===node.data?before.raw:node.data
  const last=translate(raw)
  originals.set(node,{raw,last})
  if(node.data!==last)node.data=last
 }else if(node.nodeType===1){
  const prev=originals.get(node)||{}
  for(const key of ['aria-label','title','placeholder']){
   const source=node.getAttribute(key)
   if(!source)continue
   const raw=prev[key]?.last===source?prev[key].raw:source
   const last=translate(raw)
   prev[key]={raw,last}
   if(last!==source)node.setAttribute(key,last)
  }
  originals.set(node,prev)
  for(const child of node.childNodes)localize(child)
 }
}
export function languages(){
 const select=document.getElementById('lang')
 const observer=new MutationObserver(changes=>{
  for(const m of changes){
   if(m.type==='childList')for(const node of m.addedNodes)localize(node)
   else localize(m.target)
  }
 })
 function apply(code){
  observer.disconnect()
  lang=Math.max(0,codes.indexOf(code))
  select.value=document.documentElement.lang=codes[lang]
  localize(document.body)
  if(lang)observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder']})
 }
 let initial=navigator.language.slice(0,2)
 try{initial=localStorage.getItem('rave.language')||initial}catch{}
 apply(initial)
 select.onchange=()=>{apply(select.value);try{localStorage.setItem('rave.language',select.value)}catch{}}
}

export function guide(notes){
 if(!lang)return notes
 const instructions=[
 ['Insert séparé','Select the parent, add a child and set its orbit radius. Under Separate insert, choose Body or Parent part for the pocket. Depth zero leaves the surface untouched. Preview the body STL. For a removable parent, check its own STL too.','Hauptform wählen, Kindform hinzufügen und Radius einstellen. Unter Loser Einsatz das Ziel wählen. Tiefe null erzeugt keine Aussparung. Körper-STL prüfen, bei losen Hauptformen auch deren Einzeldatei.','Seleziona la madre, aggiungi la figlia e regola il raggio. In Inserto separato scegli il corpo o la madre. Profondità zero lascia la superficie intatta. Controlla lo STL del corpo e quello della madre.','Elige la madre, añade una hija y ajusta el radio. En Inserto separado elige el cuerpo o la madre. La profundidad cero deja la superficie intacta. Revisa el STL del cuerpo y el de la madre.'],
 ['À clipser · bêta','Try Déclic on a smooth base. Two flexible tabs on a hexagon or rectangle engage in side notches. Leave 0.8 mm around the pocket. Test fit before duplicating.','Déclic auf glatter Basis testen. Zwei flexible Laschen an einem Sechs- oder Rechteck greifen in seitliche Kerben. 0,8 mm Wand lassen. Erst ein Exemplar prüfen.','Prova Déclic su una base liscia. Due linguette su esagono o rettangolo si incastrano in tacche laterali. Lascia 0,8 mm di parete. Verifica prima un inserto.','Prueba Déclic en una base lisa. Dos pestañas de un hexágono o rectángulo encajan en muescas laterales. Deja 0,8 mm de pared. Prueba primero una pieza.'],
 ['Texte','Choose Aa. Use Cut to engrave or Built-in part with Full wall for flush lettering. Keep tiny accents in mind.','Aa wählen. Zum Gravieren Ausschnitt wählen, für bündige Schrift Einzelteil und Ganze Wand. Auf kleine Akzente achten.','Scegli Aa. Per incidere usa Taglio, per testo a filo Parte integrata e Intera parete. Controlla gli accenti.','Elige Aa. Para grabar usa Corte. Para letras al ras usa Pieza integrada y Toda la pared. Revisa las tildes.'],
 ['Pièces séparées','Individual STL gives one copy, ZIP includes quantities. Multi-plate repeats the parts. Check size, orientation and supports in the slicer. Modifiers require the assembly ZIP.','Einzel-STL enthält eine Kopie, ZIP die Stückzahlen. Mehrplatten enthält die Wiederholungen. Maße, Ausrichtung und Stützen prüfen. Für Modifikatoren Montage-ZIP nutzen.','Ogni STL contiene una copia. ZIP indica le quantità. Il multipiatto crea le ripetizioni. Verifica dimensioni, orientamento e supporti. Per i modificatori usa lo ZIP montato.','Cada STL trae una copia. El ZIP indica cantidades. Multibandeja crea las repeticiones. Revisa medidas, orientación y soportes. Para modificadores usa ZIP montado.'],
 ['Dimensions','Allow room for the hand on closed bracelets. After selecting a slider, P/L adjusts it, O/K makes fine adjustments and I/J larger ones.','Bei geschlossenen Reifen die Hand berücksichtigen. Regler auswählen, P/L ändert den Wert, O/K fein, I/J grob.','Per bracciali chiusi considera la mano. Seleziona un cursore, P/L regola, O/K passi fini, I/J grandi.','Deja paso para la mano en pulseras cerradas. Selecciona un control y ajusta con P/L, O/K para pasos finos e I/J para grandes.']
 ]
 return instructions.map(a=>[map.get(a[0])[lang],a[lang]])
}
