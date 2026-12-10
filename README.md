# The New Garden

L'espace en ligne de l'école The New Garden. Chacun se connecte et voit ce qui le concerne selon son rôle : direction, enseignant, élève ou parent. Le cahier des charges est dans [SPEC.md](SPEC.md).

Le site est fait uniquement en **HTML, CSS et JavaScript**, sans framework et sans rien à installer.

## Lancer le site

Double-cliquez sur **index.html** : il s'ouvre dans votre navigateur. C'est tout.

Au premier lancement, le site crée tout seul les données de démonstration.

## Identifiants de test

Tous les comptes de test ont le même mot de passe : **`jardin2026`**

| Rôle | Email | Détail |
|---|---|---|
| Direction (niveau 2) | direction@newgarden.test | Accès complet, gestion des comptes |
| Enseignant | p.martin@newgarden.test | Classe 6e A |
| Enseignant | a.diallo@newgarden.test | Classe 5e B |
| Élève | lea.nkounkou@newgarden.test | 6e A |
| Élève | hugo.bernard@newgarden.test | 6e A |
| Élève | sami.nkounkou@newgarden.test | 5e B |
| Élève | ines.petit@newgarden.test | 5e B |
| Parent | marc.nkounkou@newgarden.test | 2 enfants : Léa et Sami |
| Parent | julie.bernard@newgarden.test | Hugo |
| Parent | karim.petit@newgarden.test | Inès |

La direction peut tout remettre à zéro avec le bouton « Réinitialiser les données de démonstration », en bas de la section Comptes.

## Qui peut faire quoi

| | Direction | Enseignant | Élève | Parent |
|---|---|---|---|---|
| Lire les annonces | ✔ | ✔ | ✔ | ✔ |
| Publier / modifier une annonce | ✔ | | | |
| Voir les notes et absences | toutes | ses classes | les siennes | ses enfants |
| Saisir / modifier notes et absences | | ✔ | | |
| Lire et télécharger les documents | ✔ | ✔ | ✔ | ✔ |
| Ajouter / renommer un document | ✔ | | | |
| Supprimer (annonce, document) | niveau 2 | | | |
| Créer / supprimer des comptes | niveau 2 | | | |
| Lien Email (Gmail) | ✔ | | ✔ | |
| Lien Edunet | ✔ | ✔ | ✔ | |

## Réglages

En haut de [js/app.js](js/app.js), dans `REGLAGES` :
- `EDUNET_URL` : **l'adresse Edunet de l'école, à renseigner.** Sans elle, le raccourci affiche « Lien Edunet à configurer ».
- `GMAIL_URL` : le lien de la messagerie.

## Organisation

```
index.html            écran 1 : Connexion
accueil.html          écran 2 : Accueil / tableau de bord
documents.html        écran 3 : Documents
etablissement.html    écran 4 : L'établissement
css/style.css         styles (responsive)
js/app.js             données, connexion, droits, menu, données de démonstration
js/accueil.js         logique de l'accueil
js/documents.js       logique des documents
js/etablissement.js   affichage de la page L'établissement
data/contenu.js       textes de la page L'établissement (à modifier)
images/etablissement/ photos de la page L'établissement
```

## Modifier la page « L'établissement »

La page est réservée aux utilisateurs connectés. On l'ouvre avec l'onglet « L'établissement » du menu. Sur téléphone, le menu est caché derrière le bouton ☰.

### Les textes

Tous les textes sont dans **[data/contenu.js](data/contenu.js)**. Ouvrez ce fichier avec un éditeur de texte (VS Code par exemple), modifiez-le, enregistrez, puis rechargez la page dans le navigateur. Le fichier contient des commentaires qui expliquent chaque partie :

| Partie | Ce qu'elle contient |
|---|---|
| `PRESENTATION` | Le nom de l'école et la phrase du bandeau |
| `GALERIE` | Les 6 photos : nom du fichier, légende et description (`alt`) |
| `INFOS_DU_JOUR` | Une info par bloc, avec sa date (`AAAA-MM-JJ`) et son type : `cantine`, `evenement` ou `emploi-du-temps` |
| `PROGRAMME` | Les niveaux, avec les matières et les heures par semaine |
| `FORMATIONS` | Une carte par formation : titre, description, durée, diplôme |
| `COORDONNEES` | Adresse, téléphone, email, horaires d'ouverture |

Pour **ajouter une info du jour**, copiez un bloc `{ ... },` de `INFOS_DU_JOUR`, collez-le à la fin de la liste et changez la date et les textes. La page n'affiche que les infos dont la date est celle du jour. S'il n'y en a aucune, elle affiche « Aucune information particulière aujourd'hui ».

Le détail des emplois du temps reste sur Edunet : une info de type `emploi-du-temps` signale le changement et renvoie vers Edunet.

Si la page reste vide après une modification, il manque sans doute une virgule, un guillemet ou une accolade dans `data/contenu.js`.

### Les photos

Déposez les photos dans **images/etablissement/** avec exactement ces noms : `facade.jpg`, `cour.jpg`, `classe.jpg`, `cdi.jpg`, `cantine.jpg` et `gymnase.jpg`. `facade.jpg` sert aussi de fond au bandeau. Pour changer une photo, remplacez le fichier en gardant le même nom. Tant qu'une photo manque, un cadre gris « Image à venir » s'affiche à sa place.

On peut aussi ouvrir le site avec l'extension **Live Server** de VS Code : clic droit sur `index.html`, puis « Open with Live Server ».

## Limites importantes

Sans serveur, **les données restent dans le navigateur de chaque ordinateur.** Elles sont dans le stockage local, et les PDF dans IndexedDB.
- Une note saisie sur l'ordinateur d'un enseignant **n'apparaît pas** sur le téléphone d'un parent.
- Effacer les données du navigateur efface tout.
- La connexion et les droits protègent contre les erreurs, pas contre une personne qui sait ouvrir les outils de développement du navigateur.

Ce site est donc une **démonstration complète**, pas encore un outil à utiliser pour de vrai par toute l'école. Pour partager les données entre tous, il faudra brancher un service en ligne de stockage, comme Firebase ou Supabase. La lecture et la sauvegarde des données se font dans [js/app.js](js/app.js) : c'est surtout ce fichier qu'il faudra adapter.
