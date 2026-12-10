# Historique des prompts

## 2026-12-10

Cree le fichier d'instructions de ce projet (CLAUDE.md si tu es Claude) avec ces regles: 1. Appui-toi sur SPEC.md pour toutes tes decisions. 2. Uniquement HTML, CSS et JavaScrirt, sans framework et sans rien a installer. 3. A chaque demande, ajoute mon prompt a le fin de PROMPTS.md, avec la date.

## 2026-12-10

Pas besoin de garder avec Note.js,

## 2026-12-10

c est quoi l email pour log in?

## 2026-12-10

Fait un commit sur Githup

## 2026-12-10

GILLES

## 2026-12-10

https://github.com/GillesNgouma/NEWGARDEN

## 2026-12-10

c est fait, verifie

## 2026-12-10

Ajoute au site de l'école un nouvel onglet « L'établissement ». Utilise uniquement HTML, CSS et JavaScript, sans Node.js, sans serveur et sans base de données. Le site doit fonctionner en ouvrant simplement index.html dans le navigateur (ou avec l'extension Live Server de VS Code).

### Structure des fichiers
- index.html (page existante)
- etablissement.html (nouvelle page)
- css/style.css (styles communs)
- js/etablissement.js (affichage du contenu)
- data/contenu.js (toutes les informations modifiables, sous forme de variables JavaScript)
- images/etablissement/ (photos : facade.jpg, cour.jpg, classe.jpg, cdi.jpg, cantine.jpg, gymnase.jpg)

### L'onglet
- Ajoute « L'établissement » dans le menu de navigation de toutes les pages.
- Un clic mène directement à etablissement.html.
- L'onglet est mis en évidence quand on est sur cette page.
- Sur téléphone, le menu devient un bouton « hamburger ».

### Contenu de etablissement.html (dans cet ordre)
1. Bandeau d'accueil : nom de l'école, une phrase de présentation et une grande photo de l'établissement en fond.
2. Galerie photos : une grille de 6 emplacements. Si une image est introuvable, afficher un cadre gris avec le texte « Image à venir ». Un clic sur une photo l'agrandit (lightbox en JavaScript).
3. Infos du jour : la date du jour s'affiche automatiquement. Le script affiche les infos prévues pour cette date dans data/contenu.js (menu de la cantine, événements, changements d'emploi du temps). S'il n'y en a pas, afficher « Aucune information particulière aujourd'hui ».
4. Programme scolaire : une section dépliable par niveau (ex. 6e, 5e, 4e, 3e) avec les matières et le volume horaire par semaine.
5. Types de formation : une carte par formation (ex. filière générale, technologique, professionnelle, options, sections sportives ou linguistiques) avec titre, description, durée et diplôme préparé.
6. Pied de page : adresse, téléphone, email, horaires d'ouverture.

### Modification du contenu
- Tous les textes (infos du jour, programme, formations, coordonnées) sont dans data/contenu.js, avec des commentaires en français qui expliquent comment ajouter ou modifier une entrée.
- Pour changer une photo, il suffit de remplacer le fichier dans images/etablissement/ en gardant le même nom.
- Pas de fetch() de fichiers JSON, pour que le site marche aussi en ouvrant le fichier directement.

### Exigences
- Style cohérent avec le reste du site, responsive (la galerie passe sur une colonne sur téléphone).
- Texte alternatif (alt) sur toutes les images.
- Code commenté et simple, compréhensible par un débutant.
- Données de test : 3 infos du jour (dont une à la date d'aujourd'hui), 4 formations, le programme de 4 niveaux.
- Un fichier README.md qui explique comment ouvrir le site et modifier le contenu.

Montre-moi d'abord la liste des fichiers, puis écris le code.

## 2026-12-10

oui, vas-y avec tes trois choix

## 2026-12-10

Fait un commit sur Github
