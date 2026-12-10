/*
 * =====================================================================
 *  CONTENU DE LA PAGE « L'ÉTABLISSEMENT »
 * =====================================================================
 *
 *  C'est le SEUL fichier à modifier pour changer les textes de la page.
 *  Pas besoin de toucher au HTML ni au JavaScript.
 *
 *  Règles à respecter pour ne rien casser :
 *   - Les textes sont entre guillemets simples : 'Mon texte'.
 *     Pour mettre une apostrophe dans un texte, utilisez ’ (apostrophe
 *     typographique) ou écrivez \' (antislash + apostrophe).
 *   - Chaque élément d'une liste est entre accolades { ... } et suivi
 *     d'une virgule.
 *   - Les dates s'écrivent AAAA-MM-JJ, par exemple '2026-12-10'.
 *
 *  Après avoir enregistré ce fichier, rechargez la page dans le
 *  navigateur (touche F5, ou Cmd + R sur Mac).
 *  Si la page reste vide, il manque sans doute une virgule, un
 *  guillemet ou une accolade.
 * =====================================================================
 */

/* ---------------------------------------------------------------------
 * 1. PRÉSENTATION (bandeau en haut de la page)
 * ------------------------------------------------------------------- */
const PRESENTATION = {
  nom: 'The New Garden',
  phrase: 'Un collège à taille humaine où chaque élève grandit, apprend et s’épanouit.',
};

/* ---------------------------------------------------------------------
 * 2. GALERIE PHOTOS (6 emplacements)
 *
 * Les photos se trouvent dans le dossier images/etablissement/.
 * Pour changer une photo : remplacez le fichier en gardant EXACTEMENT
 * le même nom (par exemple facade.jpg).
 * Si une photo manque, un cadre gris « Image à venir » s'affiche.
 *
 *   fichier : nom du fichier dans images/etablissement/
 *   legende : texte affiché sous la photo
 *   alt     : description de la photo pour les personnes malvoyantes
 * ------------------------------------------------------------------- */
const GALERIE = [
  { fichier: 'facade.jpg',  legende: 'La façade',    alt: 'Façade principale du collège The New Garden' },
  { fichier: 'cour.jpg',    legende: 'La cour',      alt: 'Cour de récréation avec ses arbres' },
  { fichier: 'classe.jpg',  legende: 'Une salle de classe', alt: 'Salle de classe avec tables et tableau' },
  { fichier: 'cdi.jpg',     legende: 'Le CDI',       alt: 'Centre de documentation et d’information, étagères de livres' },
  { fichier: 'cantine.jpg', legende: 'La cantine',   alt: 'Salle de restauration scolaire' },
  { fichier: 'gymnase.jpg', legende: 'Le gymnase',   alt: 'Gymnase de l’école avec terrain de sport' },
];

/* ---------------------------------------------------------------------
 * 3. INFOS DU JOUR
 *
 * La page n'affiche que les infos dont la date est celle d'aujourd'hui.
 * Pour ajouter une info, copiez un bloc { ... }, collez-le à la fin de
 * la liste et changez les valeurs.
 *
 *   date  : le jour où l'info doit s'afficher, au format 'AAAA-MM-JJ'
 *   type  : 'cantine'        → menu de la cantine
 *           'evenement'      → sortie, réunion, spectacle…
 *           'emploi-du-temps'→ changement d'emploi du temps
 *                              (le détail reste sur Edunet : un lien
 *                              vers Edunet est ajouté automatiquement)
 *   titre : titre court
 *   texte : le détail
 * ------------------------------------------------------------------- */
const INFOS_DU_JOUR = [
  {
    date: '2026-12-10',
    type: 'cantine',
    titre: 'Menu de la cantine',
    texte: 'Salade de carottes · Poulet rôti et riz · Yaourt · Ananas',
  },
  {
    date: '2026-12-11',
    type: 'evenement',
    titre: 'Spectacle de Noël',
    texte: 'Les élèves de 6e présentent leur spectacle à 15 h dans la salle polyvalente.',
  },
  {
    date: '2026-12-15',
    type: 'emploi-du-temps',
    titre: 'Changement d’emploi du temps des 4e',
    texte: 'Les cours de l’après-midi sont déplacés à cause du conseil de classe.',
  },
];

/* ---------------------------------------------------------------------
 * 4. PROGRAMME SCOLAIRE
 *
 * Une section dépliable par niveau.
 *   niveau   : nom du niveau (ex. '6e')
 *   matieres : liste des matières, chacune avec son nom et son
 *              nombre d'heures par semaine (nombre, sans guillemets ;
 *              1.5 pour une heure et demie)
 * Le total des heures est calculé automatiquement.
 * ------------------------------------------------------------------- */
const PROGRAMME = [
  {
    niveau: '6e',
    matieres: [
      { nom: 'Français', heures: 4.5 },
      { nom: 'Mathématiques', heures: 4.5 },
      { nom: 'Langue vivante 1 (anglais)', heures: 4 },
      { nom: 'Histoire-géographie et EMC', heures: 3 },
      { nom: 'Sciences et technologie', heures: 4 },
      { nom: 'Arts plastiques', heures: 1 },
      { nom: 'Éducation musicale', heures: 1 },
      { nom: 'Éducation physique et sportive', heures: 4 },
    ],
  },
  {
    niveau: '5e',
    matieres: [
      { nom: 'Français', heures: 4.5 },
      { nom: 'Mathématiques', heures: 3.5 },
      { nom: 'Langue vivante 1 (anglais)', heures: 3 },
      { nom: 'Langue vivante 2 (espagnol)', heures: 2.5 },
      { nom: 'Histoire-géographie et EMC', heures: 3 },
      { nom: 'Sciences de la vie et de la Terre', heures: 1.5 },
      { nom: 'Physique-chimie', heures: 1.5 },
      { nom: 'Technologie', heures: 1.5 },
      { nom: 'Arts plastiques', heures: 1 },
      { nom: 'Éducation musicale', heures: 1 },
      { nom: 'Éducation physique et sportive', heures: 3 },
    ],
  },
  {
    niveau: '4e',
    matieres: [
      { nom: 'Français', heures: 4.5 },
      { nom: 'Mathématiques', heures: 3.5 },
      { nom: 'Langue vivante 1 (anglais)', heures: 3 },
      { nom: 'Langue vivante 2 (espagnol)', heures: 2.5 },
      { nom: 'Histoire-géographie et EMC', heures: 3 },
      { nom: 'Sciences de la vie et de la Terre', heures: 1.5 },
      { nom: 'Physique-chimie', heures: 1.5 },
      { nom: 'Technologie', heures: 1.5 },
      { nom: 'Arts plastiques', heures: 1 },
      { nom: 'Éducation musicale', heures: 1 },
      { nom: 'Éducation physique et sportive', heures: 3 },
    ],
  },
  {
    niveau: '3e',
    matieres: [
      { nom: 'Français', heures: 4 },
      { nom: 'Mathématiques', heures: 3.5 },
      { nom: 'Langue vivante 1 (anglais)', heures: 3 },
      { nom: 'Langue vivante 2 (espagnol)', heures: 2.5 },
      { nom: 'Histoire-géographie et EMC', heures: 3.5 },
      { nom: 'Sciences de la vie et de la Terre', heures: 1.5 },
      { nom: 'Physique-chimie', heures: 1.5 },
      { nom: 'Technologie', heures: 1.5 },
      { nom: 'Arts plastiques', heures: 1 },
      { nom: 'Éducation musicale', heures: 1 },
      { nom: 'Éducation physique et sportive', heures: 3 },
    ],
  },
];

/* ---------------------------------------------------------------------
 * 5. TYPES DE FORMATION
 *
 * Une carte par formation.
 *   titre       : nom de la formation
 *   description : quelques phrases de présentation
 *   duree       : durée de la formation
 *   diplome     : diplôme préparé
 * ------------------------------------------------------------------- */
const FORMATIONS = [
  {
    titre: 'Cursus général du collège',
    description: 'Les quatre années du collège, de la 6e à la 3e, avec l’ensemble des matières du programme national.',
    duree: '4 ans',
    diplome: 'Diplôme national du brevet (DNB)',
  },
  {
    titre: 'Section sportive football',
    description: 'Trois heures d’entraînement supplémentaires par semaine, encadrées par un éducateur diplômé, et des compétitions entre établissements.',
    duree: '4 ans (de la 6e à la 3e)',
    diplome: 'Brevet, avec mention de la section sur le bulletin',
  },
  {
    titre: 'Section bilingue anglais',
    description: 'Deux heures d’anglais en plus et une partie de l’histoire-géographie enseignée en anglais.',
    duree: '4 ans (de la 6e à la 3e)',
    diplome: 'Brevet, avec possibilité de certification en anglais',
  },
  {
    titre: 'Option latin',
    description: 'Découverte de la langue et de la culture de l’Antiquité, une à deux heures par semaine.',
    duree: '3 ans (de la 5e à la 3e)',
    diplome: 'Points bonus au brevet',
  },
];

/* ---------------------------------------------------------------------
 * 6. COORDONNÉES (pied de page)
 *
 *   horaires : une ligne par période d'ouverture
 * ------------------------------------------------------------------- */
const COORDONNEES = {
  adresse: '12 avenue des Jardins, 75000 Paris',
  telephone: '01 23 45 67 89',
  email: 'contact@newgarden.test',
  horaires: [
    'Lundi, mardi, jeudi, vendredi : 7 h 45 – 17 h 30',
    'Mercredi : 7 h 45 – 12 h 30',
    'Fermé le week-end et pendant les vacances scolaires',
  ],
};
