/*
 * Écran « L'établissement » : affiche le contenu de data/contenu.js.
 * Ce fichier n'a pas besoin d'être modifié pour changer les textes :
 * tout se trouve dans data/contenu.js.
 */
(function () {
  'use strict';

  // ech() protège les textes : un caractère comme < s'affiche tel quel au lieu de casser la page.
  const { ech, REGLAGES, droits } = NG;
  const DOSSIER_PHOTOS = 'images/etablissement/';
  let user;

  // Écrit un nombre d'heures à la française : 4.5 → « 4,5 h »
  const heures = (n) => `${Number(n).toLocaleString('fr-FR')} h`;

  // ---------- 1. Bandeau d'accueil ----------
  function afficherBandeau() {
    document.getElementById('hero-titre').textContent = PRESENTATION.nom;
    document.getElementById('hero-phrase').textContent = PRESENTATION.phrase;
  }

  // ---------- 2. Galerie photos ----------
  function afficherGalerie() {
    const galerie = document.getElementById('galerie');

    GALERIE.forEach((photo) => {
      // Chaque photo est un bouton : on peut cliquer dessus, ou l'ouvrir au clavier.
      const figure = document.createElement('figure');
      figure.className = 'galerie-item';
      figure.innerHTML = `
        <button type="button" class="galerie-bouton">
          <img src="${DOSSIER_PHOTOS}${ech(photo.fichier)}" alt="${ech(photo.alt)}" loading="lazy">
        </button>
        <figcaption>${ech(photo.legende)}</figcaption>`;

      const img = figure.querySelector('img');
      const bouton = figure.querySelector('button');

      // Si l'image est introuvable : on la remplace par un cadre gris « Image à venir ».
      img.addEventListener('error', () => {
        bouton.outerHTML = `<div class="galerie-vide" role="img" aria-label="${ech(photo.alt)} (image à venir)">Image à venir</div>`;
      });

      // Un clic agrandit la photo.
      bouton.addEventListener('click', () => ouvrirLightbox(img.src, photo.alt, photo.legende));

      galerie.appendChild(figure);
    });
  }

  // ---------- Lightbox (photo agrandie) ----------
  const lightbox = document.getElementById('lightbox');

  function ouvrirLightbox(src, alt, legende) {
    document.getElementById('lightbox-image').src = src;
    document.getElementById('lightbox-image').alt = alt;
    document.getElementById('lightbox-legende').textContent = legende;
    lightbox.showModal(); // la touche Échap ferme aussi la fenêtre
  }

  function preparerLightbox() {
    document.getElementById('lightbox-fermer').addEventListener('click', () => lightbox.close());
    // Un clic en dehors de la photo (sur le fond sombre) ferme aussi la lightbox.
    lightbox.addEventListener('click', (ev) => {
      if (ev.target === lightbox) lightbox.close();
    });
  }

  // ---------- 3. Infos du jour ----------
  // Petite étiquette colorée selon le type d'info.
  const TYPES = {
    cantine: 'Cantine',
    evenement: 'Événement',
    'emploi-du-temps': 'Emploi du temps',
  };

  function afficherInfosDuJour() {
    // Date du jour en toutes lettres, par exemple « jeudi 10 décembre 2026 ».
    const dateLongue = new Date().toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
    document.getElementById('date-du-jour').textContent = dateLongue;

    // On garde seulement les infos prévues pour aujourd'hui (format AAAA-MM-JJ).
    const aujourdhui = NG.aujourdhui();
    const infos = INFOS_DU_JOUR.filter((info) => info.date === aujourdhui);
    const zone = document.getElementById('infos-du-jour');

    if (infos.length === 0) {
      zone.innerHTML = '<p class="muted">Aucune information particulière aujourd’hui.</p>';
      return;
    }

    zone.innerHTML = infos.map((info) => `
      <article class="info">
        <span class="tag tag-ok">${ech(TYPES[info.type] || 'Info')}</span>
        <h3>${ech(info.titre)}</h3>
        <p>${ech(info.texte)}</p>
        ${info.type === 'emploi-du-temps' ? lienEdunet() : ''}
      </article>`).join('');
  }

  // L'emploi du temps reste sur Edunet (voir SPEC.md) : on renvoie vers lui.
  function lienEdunet() {
    if (droits.edunet(user) && REGLAGES.EDUNET_URL) {
      return `<p><a href="${ech(REGLAGES.EDUNET_URL)}" target="_blank" rel="noopener">Voir le détail sur Edunet</a></p>`;
    }
    return '<p class="muted small">Le détail est disponible sur Edunet.</p>';
  }

  // ---------- 4. Programme scolaire ----------
  function afficherProgramme() {
    document.getElementById('programme').innerHTML = PROGRAMME.map((niveau) => {
      // Total des heures du niveau, calculé automatiquement.
      const total = niveau.matieres.reduce((somme, m) => somme + Number(m.heures), 0);
      const lignes = niveau.matieres
        .map((m) => `<tr><td>${ech(m.nom)}</td><td class="nombre">${heures(m.heures)}</td></tr>`)
        .join('');

      // <details> est une section dépliable : le navigateur gère l'ouverture tout seul.
      return `
        <details class="niveau">
          <summary>${ech(niveau.niveau)} <span class="muted small">${heures(total)} par semaine</span></summary>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Matière</th><th class="nombre">Heures / semaine</th></tr></thead>
              <tbody>${lignes}</tbody>
              <tfoot><tr><th>Total</th><th class="nombre">${heures(total)}</th></tr></tfoot>
            </table>
          </div>
        </details>`;
    }).join('');
  }

  // ---------- 5. Types de formation ----------
  function afficherFormations() {
    document.getElementById('formations').innerHTML = FORMATIONS.map((f) => `
      <article class="card formation">
        <h3>${ech(f.titre)}</h3>
        <p>${ech(f.description)}</p>
        <dl>
          <dt>Durée</dt><dd>${ech(f.duree)}</dd>
          <dt>Diplôme préparé</dt><dd>${ech(f.diplome)}</dd>
        </dl>
      </article>`).join('');
  }

  // ---------- 6. Pied de page ----------
  function afficherCoordonnees() {
    const c = COORDONNEES;
    document.getElementById('coordonnees').innerHTML = `
      <div class="coordonnees">
        <div>
          <h3>${ech(PRESENTATION.nom)}</h3>
          <p>${ech(c.adresse)}</p>
        </div>
        <div>
          <h3>Contact</h3>
          <p>Tél. : <a href="tel:${ech(c.telephone.replace(/\s/g, ''))}">${ech(c.telephone)}</a><br>
          Email : <a href="mailto:${ech(c.email)}">${ech(c.email)}</a></p>
        </div>
        <div>
          <h3>Horaires d’ouverture</h3>
          <p>${c.horaires.map(ech).join('<br>')}</p>
        </div>
      </div>`;
  }

  // ---------- Démarrage ----------
  NG.pret()
    .then(() => {
      // Page réservée aux utilisateurs connectés (pas d'espace public, voir SPEC.md).
      user = NG.exigerConnexion();
      if (!user) return;
      NG.afficherEnTete('etablissement');
      afficherBandeau();
      afficherGalerie();
      preparerLightbox();
      afficherInfosDuJour();
      afficherProgramme();
      afficherFormations();
      afficherCoordonnees();
    })
    .catch(NG.erreurFatale);
})();
