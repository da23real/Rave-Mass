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
