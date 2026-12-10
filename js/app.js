/*
 * The New Garden — cœur de l'application (aucune dépendance).
 * Données : localStorage (JSON). Fichiers PDF : IndexedDB. Connexion : sessionStorage.
 * Tout est exposé dans l'objet global NG, utilisé par les scripts de chaque page.
 */
(function () {
  'use strict';

  // ---------- Réglages ----------
  const REGLAGES = {
    GMAIL_URL: 'https://mail.google.com/',
    EDUNET_URL: '', // ← mettre ici l'adresse Edunet de l'école
    TAILLE_MAX_DOCUMENT: 10 * 1024 * 1024, // 10 Mo
    PERIODES: ['Trimestre 1', 'Trimestre 2', 'Trimestre 3'],
  };
  const ROLES = { direction: 'Direction', enseignant: 'Enseignant', eleve: 'Élève', parent: 'Parent' };
  const CLE_DONNEES = 'newgarden-donnees-v1';
  const CLE_SESSION = 'newgarden-session';
  const MOT_DE_PASSE_TEST = 'jardin2026';

  // ---------- Outils ----------
  const ech = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const deux = (n) => String(n).padStart(2, '0');
  function maintenant() {
    const d = new Date();
    return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())} ${deux(d.getHours())}:${deux(d.getMinutes())}:${deux(d.getSeconds())}`;
  }
  const aujourdhui = () => maintenant().slice(0, 10);

  function formatDate(v) {
    if (!v) return '';
    const [a, m, j] = String(v).split(' ')[0].split('-');
    return j ? `${j}/${m}/${a}` : v;
  }
  const formatNote = (n) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 2 });

  // Validation
  function texte(v, max = 200) {
    const s = typeof v === 'string' ? v.trim() : '';
    return s.length > 0 && s.length <= max ? s : null;
  }
  function dateValide(v) {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v ? v : null;
  }
  function noteValide(v) {
    if (typeof v !== 'string' || v.trim() === '') return null;
    const n = Number(v.replace(',', '.'));
    return Number.isFinite(n) && n >= 0 && n <= 20 ? Math.round(n * 100) / 100 : null;
  }
  const entier = (v) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : null);
  const emailValide = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '');

  // ---------- Mots de passe (PBKDF2) ----------
  const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  function selAleatoire() {
    const a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return hex(a.buffer);
  }
  async function hacher(motDePasse, sel) {
    const enc = new TextEncoder();
    const cle = await crypto.subtle.importKey('raw', enc.encode(motDePasse), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: enc.encode(sel), iterations: 100000, hash: 'SHA-256' },
      cle,
      256
    );
    return hex(bits);
  }

  // ---------- Fichiers PDF (IndexedDB) ----------
  function ouvrirBase() {
    return new Promise((ok, ko) => {
      const r = indexedDB.open('newgarden-fichiers', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('pdf');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ko(r.error);
    });
  }
  async function stockage(mode, action) {
    const base = await ouvrirBase();
    return new Promise((ok, ko) => {
      const tx = base.transaction('pdf', mode);
      const req = action(tx.objectStore('pdf'));
      tx.oncomplete = () => { base.close(); ok(req.result); };
      tx.onerror = tx.onabort = () => { base.close(); ko(tx.error); };
    });
  }
  const fichiers = {
    enregistrer: (cle, blob) => stockage('readwrite', (s) => s.put(blob, cle)),
    lire: (cle) => stockage('readonly', (s) => s.get(cle)),
    supprimer: (cle) => stockage('readwrite', (s) => s.delete(cle)),
    toutEffacer: () => stockage('readwrite', (s) => s.clear()),
  };

  // ---------- Données (localStorage) ----------
  let cache = null;
  function donnees() {
    if (!cache) cache = JSON.parse(localStorage.getItem(CLE_DONNEES));
    return cache;
  }
  function sauvegarder() {
    localStorage.setItem(CLE_DONNEES, JSON.stringify(cache));
  }
  function nouvelId(table) {
    return donnees()[table].reduce((max, x) => Math.max(max, x.id || 0), 0) + 1;
  }

  // Petit PDF d'une page, pour les documents de démonstration.
  function creerPdf(titre, lignes) {
    const ascii = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7e]/g, '?');
    const esc = (s) => ascii(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    let y = 780;
    let contenu = `BT /F1 20 Tf 60 ${y} Td (${esc(titre)}) Tj ET\n`;
    for (const l of lignes) { y -= 26; contenu += `BT /F1 12 Tf 60 ${y} Td (${esc(l)}) Tj ET\n`; }
    const objets = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
      `<< /Length ${contenu.length} >>\nstream\n${contenu}endstream`,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    ];
    let pdf = '%PDF-1.4\n';
    const pos = [];
    objets.forEach((o, i) => { pos.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = pdf.length;
    pdf += `xref\n0 ${objets.length + 1}\n0000000000 65535 f \n`;
    pdf += pos.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('');
    pdf += `trailer\n<< /Size ${objets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return new Blob([pdf], { type: 'application/pdf' });
  }

  // Jeu de données de test : 1 direction, 2 enseignants, 4 élèves (2 classes), 3 parents.
  async function creerDonneesDeTest() {
    const d = { users: [], eleves: [], parent_eleve: [], enseignant_classe: [], notes: [], absences: [], annonces: [], documents: [] };
    const sel = selAleatoire();
    const hash = await hacher(MOT_DE_PASSE_TEST, sel);
    const user = (nom, email, role, niveau_acces = 1) => {
      const id = d.users.length + 1;
      d.users.push({ id, nom, email, mot_de_passe_hash: hash, sel, role, niveau_acces });
      return id;
    };
    const eleve = (nom, email, classe) => {
      const id = d.eleves.length + 1;
      d.eleves.push({ id, nom, classe, user_id: user(nom, email, 'eleve') });
      return id;
    };

    const directrice = user('Claire Mbemba', 'direction@newgarden.test', 'direction', 2);
    const profA = user('Paul Martin', 'p.martin@newgarden.test', 'enseignant');
    const profB = user('Awa Diallo', 'a.diallo@newgarden.test', 'enseignant');
    d.enseignant_classe.push({ enseignant_id: profA, classe: '6e A' }, { enseignant_id: profB, classe: '5e B' });

    const lea = eleve('Léa Nkounkou', 'lea.nkounkou@newgarden.test', '6e A');
    const hugo = eleve('Hugo Bernard', 'hugo.bernard@newgarden.test', '6e A');
    const sami = eleve('Sami Nkounkou', 'sami.nkounkou@newgarden.test', '5e B');
    const ines = eleve('Inès Petit', 'ines.petit@newgarden.test', '5e B');

    const p1 = user('Marc Nkounkou', 'marc.nkounkou@newgarden.test', 'parent');
    const p2 = user('Julie Bernard', 'julie.bernard@newgarden.test', 'parent');
    const p3 = user('Karim Petit', 'karim.petit@newgarden.test', 'parent');
    d.parent_eleve.push(
      { parent_id: p1, eleve_id: lea }, { parent_id: p1, eleve_id: sami },
      { parent_id: p2, eleve_id: hugo }, { parent_id: p3, eleve_id: ines }
    );

    [
      [lea, 'Mathématiques', 15.5, '2026-10-06'], [lea, 'Français', 13, '2026-10-14'], [lea, 'Anglais', 17, '2026-11-03'],
      [hugo, 'Mathématiques', 11, '2026-10-06'], [hugo, 'Français', 14.5, '2026-10-14'], [hugo, 'Anglais', 9.5, '2026-11-03'],
      [sami, 'Mathématiques', 12, '2026-10-08'], [sami, 'Histoire-Géo', 16, '2026-10-20'], [sami, 'Sciences', 14, '2026-11-12'],
      [ines, 'Mathématiques', 18, '2026-10-08'], [ines, 'Histoire-Géo', 13.5, '2026-10-20'], [ines, 'Sciences', 10, '2026-11-12'],
    ].forEach(([eleve_id, matiere, note, date], i) =>
      d.notes.push({ id: i + 1, eleve_id, matiere, note, date, periode: 'Trimestre 1' })
    );

    [[hugo, '2026-10-21', true], [hugo, '2026-11-18', false], [sami, '2026-11-05', true], [ines, '2026-12-02', false]]
      .forEach(([eleve_id, date, justifiee], i) => d.absences.push({ id: i + 1, eleve_id, date, justifiee }));

    d.annonces.push(
      { id: 1, titre: 'Bienvenue sur l’espace en ligne', auteur_id: directrice, date: '2026-11-02 08:30:00',
        texte: 'Retrouvez ici les annonces de l’école, les notes, les absences et les documents.\nLes cours et emplois du temps restent sur Edunet.' },
      { id: 2, titre: 'Réunion parents-enseignants', auteur_id: directrice, date: '2026-12-01 10:00:00',
        texte: 'La réunion du premier trimestre aura lieu le jeudi 18 décembre à 17 h 30, dans la salle polyvalente.' },
      { id: 3, titre: 'Vacances de fin d’année', auteur_id: directrice, date: '2026-12-08 09:15:00',
        texte: 'L’école sera fermée du 20 décembre au 4 janvier inclus. Bonnes fêtes à toutes et à tous !' }
    );

    await fichiers.toutEffacer();
    const docs = [
      ['Règlement intérieur', 'reglement-interieur.pdf', ['Ecole The New Garden', 'Document de demonstration.', 'Horaires, tenue, respect de chacun.']],
      ['Calendrier du 1er trimestre', 'calendrier-trimestre-1.pdf', ['Rentree : 1er septembre', 'Conseils de classe : mi-decembre', 'Vacances : 20 decembre - 4 janvier']],
      ['Liste des fournitures 6e', 'fournitures-6e.pdf', ['Cahiers grand format', 'Trousse complete', 'Calculatrice college']],
    ];
    for (const [i, [titre, nom_original, lignes]] of docs.entries()) {
      const id = i + 1;
      await fichiers.enregistrer(`doc-${id}`, creerPdf(titre, lignes));
      d.documents.push({ id, titre, fichier: `doc-${id}`, nom_original, date: '2026-11-15 14:00:00', auteur_id: directrice });
    }

    cache = d;
    sauvegarder();
  }

  // À appeler au chargement de chaque page.
  async function pret() {
    if (!window.crypto || !crypto.subtle || !window.indexedDB) {
      throw new Error('Ce navigateur ne permet pas de faire fonctionner le site. Utilisez une version récente de Chrome, Edge, Firefox ou Safari.');
    }
    if (!localStorage.getItem(CLE_DONNEES)) await creerDonneesDeTest();
  }

  async function reinitialiser() {
    localStorage.removeItem(CLE_DONNEES);
    cache = null;
    await creerDonneesDeTest();
  }

  // ---------- Connexion ----------
  async function connecter(email, motDePasse) {
    const e = String(email || '').trim().toLowerCase();
    const u = donnees().users.find((x) => x.email.toLowerCase() === e);
    const h = await hacher(motDePasse, u ? u.sel : 'sel-factice');
    if (!u || h !== u.mot_de_passe_hash) return null;
    sessionStorage.setItem(CLE_SESSION, String(u.id));
    return u;
  }
  function utilisateur() {
    const id = Number(sessionStorage.getItem(CLE_SESSION));
    return donnees().users.find((u) => u.id === id) || null;
  }
  function deconnecter() {
    sessionStorage.removeItem(CLE_SESSION);
    location.href = 'index.html';
  }
  // Renvoie l'utilisateur connecté, sinon renvoie vers la page de connexion.
  function exigerConnexion() {
    const u = utilisateur();
    if (!u) location.replace('index.html');
    return u;
  }

  // ---------- Droits (voir SPEC.md) ----------
  const droits = {
    publier: (u) => u.role === 'direction',
    supprimer: (u) => u.role === 'direction' && u.niveau_acces >= 2,
    gererComptes: (u) => u.role === 'direction' && u.niveau_acces >= 2,
    saisirNotes: (u) => u.role === 'enseignant',
    email: (u) => u.role === 'direction' || u.role === 'eleve',
    edunet: (u) => u.role !== 'parent',
  };

  // Élèves qu'un utilisateur peut consulter.
  function elevesVisibles(u) {
    const d = donnees();
    if (u.role === 'eleve') return d.eleves.filter((e) => e.user_id === u.id);
    if (u.role === 'parent') {
      const ids = d.parent_eleve.filter((l) => l.parent_id === u.id).map((l) => l.eleve_id);
      return d.eleves.filter((e) => ids.includes(e.id));
    }
    if (u.role === 'enseignant') {
      const cl = classesDe(u);
      return d.eleves.filter((e) => cl.includes(e.classe));
    }
    return d.eleves.slice();
  }
  function classesDe(u) {
    const d = donnees();
    const liste = u.role === 'enseignant'
      ? d.enseignant_classe.filter((l) => l.enseignant_id === u.id).map((l) => l.classe)
      : d.eleves.map((e) => e.classe);
    return [...new Set(liste)].sort((a, b) => a.localeCompare(b, 'fr'));
  }
  const nomDe = (id) => (donnees().users.find((u) => u.id === id) || {}).nom || '';

  // ---------- Interface commune ----------
  function afficherEnTete(page) {
    const u = utilisateur();
    const el = document.getElementById('entete');
    if (!el) return;
    el.innerHTML = `
      <div class="wrap header-inner">
        <a class="brand" href="${u ? 'accueil.html' : 'index.html'}">
          <img src="favicon.svg" alt="" width="28" height="28"><span>The New Garden</span>
        </a>
        ${u ? `
        <button type="button" class="hamburger" id="btn-menu" aria-expanded="false" aria-controls="menu-principal">
          <span class="hamburger-barres" aria-hidden="true"></span>
          <span class="sr-only">Menu</span>
        </button>
        <nav class="nav" id="menu-principal" aria-label="Navigation principale">
          ${lien('accueil.html', 'Accueil', page === 'accueil')}
          ${lien('etablissement.html', 'L’établissement', page === 'etablissement')}
          ${lien('documents.html', 'Documents', page === 'documents')}
          <button type="button" class="nav-btn" id="btn-deconnexion">Déconnexion</button>
        </nav>` : ''}
      </div>`;
    const b = document.getElementById('btn-deconnexion');
    if (b) b.addEventListener('click', deconnecter);

    // Bouton « hamburger » (visible seulement sur téléphone) : ouvre ou ferme le menu.
    const menu = document.getElementById('btn-menu');
    if (menu) {
      menu.addEventListener('click', () => {
        const ouvert = el.classList.toggle('menu-ouvert');
        menu.setAttribute('aria-expanded', String(ouvert));
      });
    }
  }
  // Un lien du menu ; celui de la page en cours est mis en évidence.
  function lien(href, texteLien, actif) {
    return `<a href="${href}"${actif ? ' class="active" aria-current="page"' : ''}>${texteLien}</a>`;
  }

  function message(type, texteMessage) {
    const el = document.getElementById('message');
    if (!el) return;
    el.innerHTML = texteMessage ? `<div class="flash flash-${type}" role="status">${ech(texteMessage)}</div>` : '';
    if (texteMessage) el.scrollIntoView({ block: 'nearest' });
  }

  function erreurFatale(err) {
    const main = document.querySelector('main');
    if (main) main.innerHTML = `<section class="card center"><h1>Erreur</h1><p>${ech(err.message || err)}</p></section>`;
    console.error(err);
  }

  window.NG = {
    REGLAGES, ROLES, ech, maintenant, aujourdhui, formatDate, formatNote,
    texte, dateValide, noteValide, entier, emailValide, hacher, selAleatoire,
    fichiers, donnees, sauvegarder, nouvelId, pret, reinitialiser,
    connecter, utilisateur, deconnecter, exigerConnexion,
    droits, elevesVisibles, classesDe, nomDe,
    afficherEnTete, message, erreurFatale,
  };
})();
