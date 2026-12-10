/*
 * Écran « Accueil / tableau de bord » : annonces, notes et absences selon le rôle,
 * liens Gmail et Edunet, gestion des comptes (direction niveau 2).
 */
(function () {
  'use strict';
  const { ech, formatDate, formatNote, ROLES, REGLAGES, droits } = NG;
  let user;

  // ---------- Petits gabarits ----------
  const optionsPeriodes = (choisie) =>
    REGLAGES.PERIODES.map((p) => `<option ${p === choisie ? 'selected' : ''}>${ech(p)}</option>`).join('');
  const etiquetteAbsence = (a) =>
    `<span class="tag ${a.justifiee ? 'tag-ok' : 'tag-warn'}">${a.justifiee ? 'Justifiée' : 'Non justifiée'}</span>`;
  const boutonSupprimer = (action, id, question) => `
    <form data-action="${action}" data-id="${id}" data-confirm="${ech(question)}">
      <button class="btn btn-small btn-danger">Supprimer</button>
    </form>`;
  const moyenne = (notes) =>
    notes.length ? Math.round((notes.reduce((s, n) => s + n.note, 0) / notes.length) * 100) / 100 : null;

  // ---------- Sections ----------
  function sectionBienvenue() {
    return `
      <section class="welcome">
        <h1>Bonjour, ${ech(user.nom)}</h1>
        <p class="muted">
          <span class="badge">${ROLES[user.role]}</span>
          ${user.role === 'direction' ? `<span class="badge badge-soft">Niveau d'accès ${user.niveau_acces}</span>` : ''}
        </p>
      </section>`;
  }

  function sectionRaccourcis() {
    let html = '';
    if (droits.email(user)) {
      html += `<a class="shortcut" href="${ech(REGLAGES.GMAIL_URL)}" target="_blank" rel="noopener">
        <strong>Email de l'école</strong><span>Ouvrir Gmail ↗</span></a>`;
    }
    if (droits.edunet(user)) {
      html += REGLAGES.EDUNET_URL
        ? `<a class="shortcut" href="${ech(REGLAGES.EDUNET_URL)}" target="_blank" rel="noopener">
             <strong>Cours et emplois du temps</strong><span>Ouvrir Edunet ↗</span></a>`
        : `<div class="shortcut shortcut-off"><strong>Cours et emplois du temps</strong><span>Lien Edunet à configurer</span></div>`;
    }
    html += `<a class="shortcut" href="documents.html"><strong>Documents</strong><span>Lire et télécharger</span></a>`;
    return `<section class="shortcuts" aria-label="Raccourcis">${html}</section>`;
  }

  function sectionAnnonces() {
    const d = NG.donnees();
    const annonces = d.annonces.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 20);
    const peutPublier = droits.publier(user);

    const formAjout = peutPublier ? `
      <details class="add">
        <summary class="btn btn-primary">+ Publier une annonce</summary>
        <form data-action="annonce-ajouter" class="form">
          <label>Titre <input name="titre" maxlength="150" required></label>
          <label>Texte <textarea name="texte" rows="4" maxlength="5000" required></textarea></label>
          <button class="btn btn-primary">Publier</button>
        </form>
      </details>` : '';

    const liste = annonces.length === 0 ? '<p class="muted">Aucune annonce pour le moment.</p>' : annonces.map((a) => `
      <article class="annonce">
        <h3>${ech(a.titre)}</h3>
        <p class="meta">${formatDate(a.date)}${NG.nomDe(a.auteur_id) ? ` · ${ech(NG.nomDe(a.auteur_id))}` : ''}</p>
        <p class="annonce-texte">${ech(a.texte)}</p>
        ${peutPublier ? `
          <div class="actions">
            <details>
              <summary class="btn btn-small">Modifier</summary>
              <form data-action="annonce-modifier" data-id="${a.id}" class="form">
                <label>Titre <input name="titre" value="${ech(a.titre)}" maxlength="150" required></label>
                <label>Texte <textarea name="texte" rows="4" maxlength="5000" required>${ech(a.texte)}</textarea></label>
                <button class="btn btn-primary btn-small">Enregistrer</button>
              </form>
            </details>
            ${droits.supprimer(user) ? boutonSupprimer('annonce-supprimer', a.id, 'Supprimer cette annonce ?') : ''}
          </div>` : ''}
      </article>`).join('');

    return `<section id="annonces" class="card"><div class="card-head"><h2>Annonces</h2></div>${formAjout}${liste}</section>`;
  }

  // Direction et enseignants : vue par classe
  function sectionsClasse() {
    const d = NG.donnees();
    const classes = NG.classesDe(user);
    const demandee = new URLSearchParams(location.search).get('classe');
    const classe = classes.includes(demandee) ? demandee : classes[0] || null;
    const saisie = droits.saisirNotes(user);

    if (!classe) {
      return `<section class="card"><h2>Notes et absences</h2><p class="muted">Aucune classe ne vous est attribuée.</p></section>`;
    }

    const eleves = NG.elevesVisibles(user).filter((e) => e.classe === classe).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
    const ids = eleves.map((e) => e.id);
    const nom = (id) => (eleves.find((e) => e.id === id) || {}).nom || '';
    const notes = d.notes.filter((n) => ids.includes(n.eleve_id)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    const absences = d.absences.filter((a) => ids.includes(a.eleve_id)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    const optionsEleves = eleves.map((e) => `<option value="${e.id}">${ech(e.nom)}</option>`).join('');

    const selecteur = `
      <label for="choix-classe" class="sr-only">Classe</label>
      <select id="choix-classe" class="select-classe">
        ${classes.map((c) => `<option ${c === classe ? 'selected' : ''}>${ech(c)}</option>`).join('')}
      </select>`;

    const resume = eleves.map((e) => {
      const sesNotes = notes.filter((n) => n.eleve_id === e.id);
      const sesAbs = absences.filter((a) => a.eleve_id === e.id);
      const nj = sesAbs.filter((a) => !a.justifiee).length;
      const m = moyenne(sesNotes);
      return `<tr><td>${ech(e.nom)}</td><td><strong>${m === null ? '–' : formatNote(m)}</strong></td>
        <td>${sesNotes.length}</td>
        <td>${sesAbs.length}${nj ? ` <span class="tag tag-warn">${nj} non justifiée${nj > 1 ? 's' : ''}</span>` : ''}</td></tr>`;
    }).join('');

    const formNote = saisie && eleves.length ? `
      <details class="add">
        <summary class="btn btn-primary">+ Ajouter une note</summary>
        <form data-action="note-ajouter" class="form grid">
          <label>Élève <select name="eleve_id" required>${optionsEleves}</select></label>
          <label>Matière <input name="matiere" maxlength="60" required></label>
          <label>Note /20 <input name="note" type="number" min="0" max="20" step="0.25" required></label>
          <label>Date <input name="date" type="date" value="${NG.aujourdhui()}" required></label>
          <label>Période <select name="periode" required>${optionsPeriodes()}</select></label>
          <button class="btn btn-primary">Enregistrer</button>
        </form>
      </details>` : '';

    const lignesNotes = notes.map((n) => `
      <tr>
        <td>${ech(nom(n.eleve_id))}</td><td>${ech(n.matiere)}</td>
        <td><strong>${formatNote(n.note)}</strong>/20</td><td>${ech(n.periode)}</td><td>${formatDate(n.date)}</td>
        ${saisie ? `<td><div class="actions">
          <details>
            <summary class="btn btn-small">Modifier</summary>
            <form data-action="note-modifier" data-id="${n.id}" class="form">
              <label>Matière <input name="matiere" value="${ech(n.matiere)}" maxlength="60" required></label>
              <label>Note /20 <input name="note" type="number" min="0" max="20" step="0.25" value="${n.note}" required></label>
              <label>Date <input name="date" type="date" value="${ech(n.date)}" required></label>
              <label>Période <select name="periode">${optionsPeriodes(n.periode)}</select></label>
              <button class="btn btn-primary btn-small">Enregistrer</button>
            </form>
          </details>
          ${boutonSupprimer('note-supprimer', n.id, 'Supprimer cette note ?')}
        </div></td>` : ''}
      </tr>`).join('');

    const formAbsence = saisie && eleves.length ? `
      <details class="add">
        <summary class="btn btn-primary">+ Signaler une absence</summary>
        <form data-action="absence-ajouter" class="form grid">
          <label>Élève <select name="eleve_id" required>${optionsEleves}</select></label>
          <label>Date <input name="date" type="date" value="${NG.aujourdhui()}" required></label>
          <label class="check"><input type="checkbox" name="justifiee" value="1"> Justifiée</label>
          <button class="btn btn-primary">Enregistrer</button>
        </form>
      </details>` : '';

    const lignesAbsences = absences.map((a) => `
      <tr>
        <td>${ech(nom(a.eleve_id))}</td><td>${formatDate(a.date)}</td><td>${etiquetteAbsence(a)}</td>
        ${saisie ? `<td><div class="actions">
          <form data-action="absence-justifier" data-id="${a.id}">
            <button class="btn btn-small">${a.justifiee ? 'Marquer non justifiée' : 'Marquer justifiée'}</button>
          </form>
          ${boutonSupprimer('absence-supprimer', a.id, 'Supprimer cette absence ?')}
        </div></td>` : ''}
      </tr>`).join('');

    return `
      <section class="card">
        <div class="card-head"><h2>Notes et absences</h2>${selecteur}</div>
        <div class="table-wrap"><table>
          <thead><tr><th>Élève</th><th>Moyenne</th><th>Notes</th><th>Absences</th></tr></thead>
          <tbody>${resume}</tbody>
        </table></div>
      </section>

      <section id="notes" class="card">
        <div class="card-head"><h2>Notes · ${ech(classe)}</h2></div>
        ${formNote}
        ${notes.length === 0 ? '<p class="muted">Aucune note.</p>' : `
          <div class="table-wrap"><table>
            <thead><tr><th>Élève</th><th>Matière</th><th>Note</th><th>Période</th><th>Date</th>${saisie ? '<th>Actions</th>' : ''}</tr></thead>
            <tbody>${lignesNotes}</tbody>
          </table></div>`}
      </section>

      <section id="absences" class="card">
        <div class="card-head"><h2>Absences · ${ech(classe)}</h2></div>
        ${formAbsence}
        ${absences.length === 0 ? '<p class="muted">Aucune absence.</p>' : `
          <div class="table-wrap"><table>
            <thead><tr><th>Élève</th><th>Date</th><th>Statut</th>${saisie ? '<th>Actions</th>' : ''}</tr></thead>
            <tbody>${lignesAbsences}</tbody>
          </table></div>`}
      </section>`;
  }

  // Élève : ses résultats. Parent : ceux de chacun de ses enfants.
  function sectionResultats() {
    const d = NG.donnees();
    const eleves = NG.elevesVisibles(user).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
    const titre = user.role === 'parent' ? 'Résultats de vos enfants' : 'Mes résultats';
    if (eleves.length === 0) {
      return `<h2 class="section-title">${titre}</h2>
        <div class="card"><p class="muted">Aucun élève n'est rattaché à votre compte. Contactez la direction.</p></div>`;
    }
    const cartes = eleves.map((e) => {
      const notes = d.notes.filter((n) => n.eleve_id === e.id).sort((a, b) => b.date.localeCompare(a.date));
      const absences = d.absences.filter((a) => a.eleve_id === e.id).sort((a, b) => b.date.localeCompare(a.date));
      const m = moyenne(notes);
      return `
        <div class="card">
          <div class="card-head">
            <h3>${ech(e.nom)} <span class="muted">· ${ech(e.classe)}</span></h3>
            <div class="moyenne">Moyenne <strong>${m === null ? '–' : formatNote(m)}</strong></div>
          </div>
          <h4>Notes</h4>
          ${notes.length === 0 ? '<p class="muted">Aucune note.</p>' : `
            <div class="table-wrap"><table>
              <thead><tr><th>Matière</th><th>Note</th><th>Période</th><th>Date</th></tr></thead>
              <tbody>${notes.map((n) => `<tr><td>${ech(n.matiere)}</td><td><strong>${formatNote(n.note)}</strong>/20</td>
                <td>${ech(n.periode)}</td><td>${formatDate(n.date)}</td></tr>`).join('')}</tbody>
            </table></div>`}
          <h4>Absences</h4>
          ${absences.length === 0 ? '<p class="muted">Aucune absence.</p>' : `
            <ul class="absences">${absences.map((a) => `<li>${formatDate(a.date)} ${etiquetteAbsence(a)}</li>`).join('')}</ul>`}
        </div>`;
    }).join('');
    return `<section id="notes"><h2 class="section-title">${titre}</h2>${cartes}</section>`;
  }

  function sectionComptes() {
    if (!droits.gererComptes(user)) return '';
    const d = NG.donnees();
    const ordre = { direction: 1, enseignant: 2, eleve: 3, parent: 4 };
    const comptes = d.users.slice().sort((a, b) => ordre[a.role] - ordre[b.role] || a.nom.localeCompare(b.nom, 'fr'));
    const detail = (c) => {
      if (c.role === 'eleve') return (d.eleves.find((e) => e.user_id === c.id) || {}).classe || '';
      if (c.role === 'enseignant') return d.enseignant_classe.filter((l) => l.enseignant_id === c.id).map((l) => l.classe).join(', ');
      if (c.role === 'parent') {
        const ids = d.parent_eleve.filter((l) => l.parent_id === c.id).map((l) => l.eleve_id);
        return d.eleves.filter((e) => ids.includes(e.id)).map((e) => e.nom).join(', ');
      }
      return '';
    };
    const tousEleves = d.eleves.slice().sort((a, b) => a.classe.localeCompare(b.classe) || a.nom.localeCompare(b.nom, 'fr'));

    return `
      <section id="comptes" class="card">
        <div class="card-head"><h2>Comptes</h2></div>
        <details class="add">
          <summary class="btn btn-primary">+ Créer un compte</summary>
          <form data-action="compte-creer" class="form grid">
            <label>Nom complet <input name="nom" maxlength="100" required></label>
            <label>Email <input name="email" type="email" maxlength="150" required></label>
            <label>Mot de passe (8 caractères min.) <input name="mot_de_passe" type="password" minlength="8" required autocomplete="new-password"></label>
            <label>Rôle <select name="role" required>
              ${Object.entries(ROLES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}
            </select></label>
            <label>Niveau d'accès (direction) <select name="niveau_acces">
              <option value="1">1 · publier et modifier</option>
              <option value="2">2 · + supprimer et gérer les comptes</option>
            </select></label>
            <label>Classe (élève) <input name="classe" maxlength="30" placeholder="ex. 6e A"></label>
            <label>Classes (enseignant) <input name="classes" placeholder="ex. 6e A, 5e B"></label>
            <label>Enfants (parent) <select name="enfants" multiple size="4">
              ${tousEleves.map((e) => `<option value="${e.id}">${ech(e.nom)} · ${ech(e.classe)}</option>`).join('')}
            </select></label>
            <button class="btn btn-primary">Créer le compte</button>
          </form>
        </details>
        <div class="table-wrap"><table>
          <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Détail</th><th></th></tr></thead>
          <tbody>${comptes.map((c) => `
            <tr>
              <td>${ech(c.nom)}</td>
              <td class="small">${ech(c.email)}</td>
              <td>${ROLES[c.role]}${c.role === 'direction' ? ` (niv. ${c.niveau_acces})` : ''}</td>
              <td class="small muted">${ech(detail(c))}</td>
              <td>${c.id === user.id ? '' : boutonSupprimer('compte-supprimer', c.id,
                `Supprimer le compte de ${c.nom} ?${c.role === 'eleve' ? ' Ses notes et absences seront aussi supprimées.' : ''}`)}</td>
            </tr>`).join('')}
          </tbody>
        </table></div>
        <form data-action="reinitialiser" class="reset"
              data-confirm="Effacer toutes les données et revenir aux données de démonstration ?">
          <button class="btn btn-small btn-danger">Réinitialiser les données de démonstration</button>
        </form>
      </section>`;
  }

  function afficher() {
    user = NG.exigerConnexion();
    if (!user) return;
    const vueClasse = user.role === 'direction' || user.role === 'enseignant';
    document.getElementById('contenu').innerHTML =
      sectionBienvenue() + sectionRaccourcis() + sectionAnnonces() +
      (vueClasse ? sectionsClasse() : sectionResultats()) + sectionComptes();
  }

  // ---------- Actions ----------
  const d = () => NG.donnees();
  const ok = (texteMessage) => { NG.sauvegarder(); afficher(); NG.message('succes', texteMessage); };
  const refus = (texteMessage) => NG.message('erreur', texteMessage);

  // Élève accessible à l'enseignant connecté (ses classes uniquement).
  const eleveAutorise = (id) => NG.elevesVisibles(user).find((e) => e.id === id);

  function lireNote(f) {
    return {
      matiere: NG.texte(f.get('matiere'), 60),
      note: NG.noteValide(f.get('note')),
      date: NG.dateValide(f.get('date')),
      periode: REGLAGES.PERIODES.includes(f.get('periode')) ? f.get('periode') : null,
    };
  }
  const noteComplete = (n) => n.matiere && n.note !== null && n.date && n.periode;
  const ERREUR_NOTE = 'Note invalide : matière, note entre 0 et 20, date et période sont obligatoires.';

  const actions = {
    'annonce-ajouter'(f) {
      if (!droits.publier(user)) return refus('Action non autorisée.');
      const titre = NG.texte(f.get('titre'), 150);
      const texte = NG.texte(f.get('texte'), 5000);
      if (!titre || !texte) return refus('Le titre (150 caractères max.) et le texte sont obligatoires.');
      d().annonces.push({ id: NG.nouvelId('annonces'), titre, texte, date: NG.maintenant(), auteur_id: user.id });
      ok('Annonce publiée.');
    },
    'annonce-modifier'(f, id) {
      if (!droits.publier(user)) return refus('Action non autorisée.');
      const a = d().annonces.find((x) => x.id === id);
      const titre = NG.texte(f.get('titre'), 150);
      const texte = NG.texte(f.get('texte'), 5000);
      if (!a) return refus('Annonce introuvable.');
      if (!titre || !texte) return refus('Le titre et le texte sont obligatoires.');
      Object.assign(a, { titre, texte });
      ok('Annonce modifiée.');
    },
    'annonce-supprimer'(f, id) {
      if (!droits.supprimer(user)) return refus('Action non autorisée.');
      d().annonces = d().annonces.filter((x) => x.id !== id);
      ok('Annonce supprimée.');
    },

    'note-ajouter'(f) {
      if (!droits.saisirNotes(user)) return refus('Action non autorisée.');
      const eleve = eleveAutorise(NG.entier(f.get('eleve_id')));
      if (!eleve) return refus('Élève introuvable dans vos classes.');
      const n = lireNote(f);
      if (!noteComplete(n)) return refus(ERREUR_NOTE);
      d().notes.push({ id: NG.nouvelId('notes'), eleve_id: eleve.id, ...n });
      ok(`Note ajoutée pour ${eleve.nom}.`);
    },
    'note-modifier'(f, id) {
      const note = d().notes.find((x) => x.id === id);
      if (!droits.saisirNotes(user) || !note || !eleveAutorise(note.eleve_id)) return refus('Note introuvable dans vos classes.');
      const n = lireNote(f);
      if (!noteComplete(n)) return refus(ERREUR_NOTE);
      Object.assign(note, n);
      ok('Note modifiée.');
    },
    'note-supprimer'(f, id) {
      const note = d().notes.find((x) => x.id === id);
      if (!droits.saisirNotes(user) || !note || !eleveAutorise(note.eleve_id)) return refus('Note introuvable dans vos classes.');
      d().notes = d().notes.filter((x) => x.id !== id);
      ok('Note supprimée.');
    },

    'absence-ajouter'(f) {
      if (!droits.saisirNotes(user)) return refus('Action non autorisée.');
      const eleve = eleveAutorise(NG.entier(f.get('eleve_id')));
      if (!eleve) return refus('Élève introuvable dans vos classes.');
      const date = NG.dateValide(f.get('date'));
      if (!date) return refus('La date de l’absence est obligatoire.');
      d().absences.push({ id: NG.nouvelId('absences'), eleve_id: eleve.id, date, justifiee: f.get('justifiee') === '1' });
      ok(`Absence enregistrée pour ${eleve.nom}.`);
    },
    'absence-justifier'(f, id) {
      const a = d().absences.find((x) => x.id === id);
      if (!droits.saisirNotes(user) || !a || !eleveAutorise(a.eleve_id)) return refus('Absence introuvable dans vos classes.');
      a.justifiee = !a.justifiee;
      ok(a.justifiee ? 'Absence marquée justifiée.' : 'Absence marquée non justifiée.');
    },
    'absence-supprimer'(f, id) {
      const a = d().absences.find((x) => x.id === id);
      if (!droits.saisirNotes(user) || !a || !eleveAutorise(a.eleve_id)) return refus('Absence introuvable dans vos classes.');
      d().absences = d().absences.filter((x) => x.id !== id);
      ok('Absence supprimée.');
    },

    async 'compte-creer'(f) {
      if (!droits.gererComptes(user)) return refus('Action non autorisée.');
      const nom = NG.texte(f.get('nom'), 100);
      const email = NG.texte(f.get('email'), 150);
      const motDePasse = f.get('mot_de_passe') || '';
      const role = ROLES[f.get('role')] ? f.get('role') : null;
      const classe = NG.texte(f.get('classe'), 30);
      const classes = String(f.get('classes') || '').split(',').map((c) => c.trim()).filter((c) => c && c.length <= 30);
      const enfants = f.getAll('enfants').map(NG.entier).filter((id) => id && d().eleves.some((e) => e.id === id));

      const erreurs = [];
      if (!nom) erreurs.push('nom obligatoire');
      if (!NG.emailValide(email)) erreurs.push('email valide obligatoire');
      if (motDePasse.length < 8) erreurs.push('mot de passe de 8 caractères minimum');
      if (!role) erreurs.push('rôle obligatoire');
      if (role === 'eleve' && !classe) erreurs.push('classe obligatoire pour un élève');
      if (role === 'enseignant' && !classes.length) erreurs.push('au moins une classe pour un enseignant');
      if (role === 'parent' && !enfants.length) erreurs.push('au moins un enfant pour un parent');
      if (email && d().users.some((u) => u.email.toLowerCase() === email.toLowerCase())) erreurs.push('cet email est déjà utilisé');
      if (erreurs.length) return refus(`Compte non créé : ${erreurs.join(', ')}.`);

      const sel = NG.selAleatoire();
      const id = NG.nouvelId('users');
      d().users.push({
        id, nom, email, sel, role,
        mot_de_passe_hash: await NG.hacher(motDePasse, sel),
        niveau_acces: role === 'direction' && f.get('niveau_acces') === '2' ? 2 : 1,
      });
      if (role === 'eleve') d().eleves.push({ id: NG.nouvelId('eleves'), nom, classe, user_id: id });
      if (role === 'enseignant') [...new Set(classes)].forEach((c) => d().enseignant_classe.push({ enseignant_id: id, classe: c }));
      if (role === 'parent') [...new Set(enfants)].forEach((e) => d().parent_eleve.push({ parent_id: id, eleve_id: e }));
      ok(`Compte créé pour ${nom} (${ROLES[role]}).`);
    },
    'compte-supprimer'(f, id) {
      if (!droits.gererComptes(user)) return refus('Action non autorisée.');
      if (id === user.id) return refus('Vous ne pouvez pas supprimer votre propre compte.');
      const c = d().users.find((u) => u.id === id);
      if (!c) return refus('Compte introuvable.');
      const data = d();
      // Supprimer un élève supprime aussi sa fiche, ses notes, ses absences et ses liens parents.
      const fiches = data.eleves.filter((e) => e.user_id === id).map((e) => e.id);
      data.eleves = data.eleves.filter((e) => !fiches.includes(e.id));
      data.notes = data.notes.filter((n) => !fiches.includes(n.eleve_id));
      data.absences = data.absences.filter((a) => !fiches.includes(a.eleve_id));
      data.parent_eleve = data.parent_eleve.filter((l) => l.parent_id !== id && !fiches.includes(l.eleve_id));
      data.enseignant_classe = data.enseignant_classe.filter((l) => l.enseignant_id !== id);
      data.users = data.users.filter((u) => u.id !== id);
      ok(`Compte de ${c.nom} supprimé.`);
    },
    async reinitialiser() {
      if (!droits.gererComptes(user)) return refus('Action non autorisée.');
      await NG.reinitialiser();
      NG.deconnecter();
    },
  };

  document.addEventListener('submit', async (ev) => {
    const form = ev.target;
    const action = actions[form.dataset.action];
    if (!action) return;
    ev.preventDefault();
    if (form.dataset.confirm && !confirm(form.dataset.confirm)) return;
    user = NG.exigerConnexion(); // relit les droits à chaque action
    if (!user) return;
    try {
      await action(new FormData(form), NG.entier(form.dataset.id));
    } catch (err) {
      console.error(err);
      refus(err && err.name === 'QuotaExceededError'
        ? 'Espace de stockage du navigateur plein.'
        : 'Une erreur est survenue.');
    }
  });

  document.addEventListener('change', (ev) => {
    if (ev.target.id !== 'choix-classe') return;
    history.replaceState(null, '', `?classe=${encodeURIComponent(ev.target.value)}`);
    afficher();
  });

  NG.pret().then(() => { NG.afficherEnTete('accueil'); afficher(); }).catch(NG.erreurFatale);
})();
