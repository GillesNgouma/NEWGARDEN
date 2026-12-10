# SPEC — The New Garden

Espace en ligne de l'école The New Garden : chacun se connecte et voit ce qui le concerne selon son rôle.

## Utilisateurs et droits

| Rôle | Peut faire |
|---|---|
| Direction | Tout voir. Créer les comptes. Publier, modifier et supprimer les annonces et les documents, selon son niveau d'accès. Email de l'école. |
| Enseignant | Saisir et modifier les notes et les absences de ses élèves. Lire les annonces et les documents. |
| Élève | Consulter ses notes et absences. Lire et télécharger les documents. Lire les annonces. Email de l'école. |
| Parent | Lire les annonces et les documents. Consulter les notes et absences de ses propres enfants. |

Les droits sont vérifiés à chaque action, pas seulement en masquant les boutons.

## Fonctionnalité principale

Un point d'entrée unique pour l'école : annonces, notes, absences et documents, avec des liens vers les outils déjà en place :
- **Gmail** : messagerie de l'école (adresses existantes), lien seulement
- **Edunet** : cours et emplois du temps (plateforme externe), lien seulement

## Écrans (4)

1. **Connexion** : email et mot de passe, puis redirection selon le rôle. Déconnexion depuis tous les écrans.
2. **Accueil / tableau de bord** : annonces récentes, notes et absences filtrées selon le rôle (saisie pour les enseignants, publication des annonces pour la direction), liens vers Gmail et Edunet.
3. **Documents** : liste, lecture et téléchargement. La direction peut ajouter, modifier et supprimer.
4. **L'établissement** : présentation de l'école, réservée aux utilisateurs connectés (tous les rôles). Bandeau, galerie de 6 photos, infos du jour (cantine, événements, changements d'emploi du temps signalés avec un renvoi vers Edunet pour le détail), programme horaire par niveau, formations, coordonnées. Le contenu est modifié à la main dans `data/contenu.js` et les photos dans `images/etablissement/`, pas depuis le site.

## Données à stocker

- **users** : id, nom, email (unique), mot_de_passe_hash, rôle, niveau_acces
- **eleves** : id, nom, classe, user_id
- **parent_eleve** : parent_id, eleve_id (plusieurs enfants par parent, plusieurs parents par élève)
- **enseignant_classe** : enseignant_id, classe (détermine « ses élèves »)
- **notes** : id, eleve_id, matiere, note (0 à 20), date, periode
- **absences** : id, eleve_id, date, justifiee
- **annonces** : id, titre, texte, date, auteur_id
- **documents** : id, titre, fichier (PDF, 10 Mo max), date, auteur_id

## Ce qu'on ne fera pas

- Inscriptions des nouveaux élèves
- Création de compte libre : la direction crée les comptes
- Messagerie interne : on utilise Gmail
- Cours et emplois du temps : on utilise Edunet
- Pas d'intégration technique avec Gmail ou Edunet, seulement des liens
- Pas d'espace public pour les visiteurs dans cette version
