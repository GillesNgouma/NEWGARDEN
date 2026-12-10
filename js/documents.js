/*
 * Écran « Documents » : lecture et téléchargement pour tous, ajout et renommage par la direction,
 * suppression par la direction de niveau 2. PDF uniquement, 10 Mo maximum.
 */
(function () {
  'use strict';
  const { ech, formatDate, droits, REGLAGES } = NG;
  let user;
  let urlOuverte = null;

  function afficher() {
    user = NG.exigerConnexion();
    if (!user) return;
    const docs = NG.donnees().documents.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    const peutPublier = droits.publier(user);
    const peutSupprimer = droits.supprimer(user);

    const formAjout = peutPublier ? `
      <details class="add">
        <summary class="btn btn-primary">+ Ajouter un document</summary>
        <form data-action="ajouter" class="form">
          <label>Titre <input name="titre" maxlength="150" required></label>
          <label>Fichier PDF (10 Mo maximum)
            <input type="file" name="fichier" accept="application/pdf,.pdf" required>
          </label>
          <button class="btn btn-primary">Envoyer</button>
        </form>
      </details>` : '';

    const liste = docs.map((doc) => `
      <li class="doc">
        <div class="doc-icon" aria-hidden="true">PDF</div>
        <div class="doc-body">
          <strong>${ech(doc.titre)}</strong>
          <span class="meta">${formatDate(doc.date)}${NG.nomDe(doc.auteur_id) ? ` · ${ech(NG.nomDe(doc.auteur_id))}` : ''}</span>
          ${peutPublier ? `
            <details class="doc-edit">
              <summary class="link-btn">Renommer</summary>
              <form data-action="renommer" data-id="${doc.id}" class="inline-form">
                <input name="titre" value="${ech(doc.titre)}" maxlength="150" required aria-label="Nouveau titre">
                <button class="btn btn-small btn-primary">Enregistrer</button>
              </form>
            </details>` : ''}
        </div>
        <div class="actions">
          <button type="button" class="btn btn-small" data-lire="${doc.id}">Lire</button>
          <button type="button" class="btn btn-small btn-primary" data-telecharger="${doc.id}">Télécharger</button>
          ${peutSupprimer ? `
            <form data-action="supprimer" data-id="${doc.id}" data-confirm="Supprimer ce document ?">
              <button class="btn btn-small btn-danger">Supprimer</button>
            </form>` : ''}
        </div>
      </li>`).join('');

    document.getElementById('contenu').innerHTML = `
      <section class="card">
        <div class="card-head"><h1>Documents</h1></div>
        ${formAjout}
        ${docs.length === 0 ? '<p class="muted">Aucun document pour le moment.</p>' : `<ul class="docs">${liste}</ul>`}
      </section>`;
  }

  const ok = (m) => { NG.sauvegarder(); afficher(); NG.message('succes', m); };
  const refus = (m) => NG.message('erreur', m);

  // Vérifie la signature du fichier (« %PDF »), pas seulement son extension.
  async function estUnPdf(fichier) {
    const debut = await fichier.slice(0, 4).text();
    return debut === '%PDF';
  }

  const actions = {
    async ajouter(f) {
      if (!droits.publier(user)) return refus('Action non autorisée.');
      const titre = NG.texte(f.get('titre'), 150);
      const fichier = f.get('fichier');
      if (!titre || !fichier || !fichier.size) return refus('Le titre et le fichier PDF sont obligatoires.');
      if (!/\.pdf$/i.test(fichier.name) || (fichier.type && fichier.type !== 'application/pdf')) {
        return refus('Seuls les fichiers PDF sont acceptés.');
      }
      if (fichier.size > REGLAGES.TAILLE_MAX_DOCUMENT) return refus('Fichier trop lourd : 10 Mo maximum.');
      if (!(await estUnPdf(fichier))) return refus("Ce fichier n'est pas un PDF valide.");

      const id = NG.nouvelId('documents');
      const cle = `doc-${id}`;
      await NG.fichiers.enregistrer(cle, new Blob([fichier], { type: 'application/pdf' }));
      NG.donnees().documents.push({
        id, titre, fichier: cle,
        nom_original: fichier.name.replace(/[\\/:*?"<>|]/g, '_').slice(0, 150),
        date: NG.maintenant(), auteur_id: user.id,
      });
      ok('Document ajouté.');
    },
    renommer(f, id) {
      if (!droits.publier(user)) return refus('Action non autorisée.');
      const titre = NG.texte(f.get('titre'), 150);
      const doc = NG.donnees().documents.find((x) => x.id === id);
      if (!doc) return refus('Document introuvable.');
      if (!titre) return refus('Le titre est obligatoire.');
      doc.titre = titre;
      ok('Document renommé.');
    },
    async supprimer(f, id) {
      if (!droits.supprimer(user)) return refus('Action non autorisée.');
      const data = NG.donnees();
      const doc = data.documents.find((x) => x.id === id);
      if (!doc) return refus('Document introuvable.');
      data.documents = data.documents.filter((x) => x.id !== id);
      await NG.fichiers.supprimer(doc.fichier);
      ok('Document supprimé.');
    },
  };

  async function fichierDe(id) {
    const doc = NG.donnees().documents.find((x) => x.id === id);
    const blob = doc && (await NG.fichiers.lire(doc.fichier));
    if (!blob) refus('Fichier introuvable dans ce navigateur.');
    return blob ? { doc, blob } : null;
  }

  // Lire : ouvre le PDF dans une fenêtre de la page.
  async function lire(id) {
    const r = await fichierDe(id);
    if (!r) return;
    if (urlOuverte) URL.revokeObjectURL(urlOuverte);
    urlOuverte = URL.createObjectURL(r.blob);
    document.getElementById('lecteur-titre').textContent = r.doc.titre;
    document.getElementById('lecteur-cadre').src = urlOuverte;
    document.getElementById('lecteur').showModal();
  }

  async function telecharger(id) {
    const r = await fichierDe(id);
    if (!r) return;
    const url = URL.createObjectURL(r.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = r.doc.nom_original || 'document.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  document.addEventListener('submit', async (ev) => {
    const form = ev.target;
    const action = actions[form.dataset.action];
    if (!action) return;
    ev.preventDefault();
    if (form.dataset.confirm && !confirm(form.dataset.confirm)) return;
    user = NG.exigerConnexion();
    if (!user) return;
    try {
      await action(new FormData(form), NG.entier(form.dataset.id));
    } catch (err) {
      console.error(err);
      refus(err && err.name === 'QuotaExceededError'
        ? 'Espace de stockage du navigateur plein : supprimez des documents.'
        : 'Une erreur est survenue.');
    }
  });

  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-lire], [data-telecharger]');
    if (!b) return;
    if (!NG.exigerConnexion()) return;
    if (b.dataset.lire) lire(NG.entier(b.dataset.lire)).catch(NG.erreurFatale);
    else telecharger(NG.entier(b.dataset.telecharger)).catch(NG.erreurFatale);
  });

  document.getElementById('lecteur-fermer').addEventListener('click', () => document.getElementById('lecteur').close());
  document.getElementById('lecteur').addEventListener('close', () => {
    document.getElementById('lecteur-cadre').removeAttribute('src');
    if (urlOuverte) URL.revokeObjectURL(urlOuverte);
    urlOuverte = null;
  });

  NG.pret().then(() => { NG.afficherEnTete('documents'); afficher(); }).catch(NG.erreurFatale);
})();
