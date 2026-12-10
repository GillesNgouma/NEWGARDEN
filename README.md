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
index.html        écran 1 : Connexion
accueil.html      écran 2 : Accueil / tableau de bord
documents.html    écran 3 : Documents
css/style.css     styles (responsive)
js/app.js         données, connexion, droits, données de démonstration
js/accueil.js     logique de l'accueil
js/documents.js   logique des documents
```

## Limites importantes

Sans serveur, **les données restent dans le navigateur de chaque ordinateur.** Elles sont dans le stockage local, et les PDF dans IndexedDB.
- Une note saisie sur l'ordinateur d'un enseignant **n'apparaît pas** sur le téléphone d'un parent.
- Effacer les données du navigateur efface tout.
- La connexion et les droits protègent contre les erreurs, pas contre une personne qui sait ouvrir les outils de développement du navigateur.

Ce site est donc une **démonstration complète**, pas encore un outil à utiliser pour de vrai par toute l'école. Pour partager les données entre tous, il faudra brancher un service en ligne de stockage, comme Firebase ou Supabase. La lecture et la sauvegarde des données se font dans [js/app.js](js/app.js) : c'est surtout ce fichier qu'il faudra adapter.
