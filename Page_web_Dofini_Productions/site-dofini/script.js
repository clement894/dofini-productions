const $ = s => document.querySelector(s);
const an = $('#current-year'); if (an) an.textContent = new Date().getFullYear();

const bouton = $('#menu-toggle'), menu = $('#nav-links');
bouton.addEventListener('click', () => bouton.setAttribute('aria-expanded', menu.classList.toggle('active')));
menu.addEventListener('click', e => { if (e.target.closest('a')) menu.classList.remove('active'); });

const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mot = $('#mot');
if (mot && !calme) {
  const mots = ['événements', 'vidéos', 'photos', 'logos', 't-shirts']; let i = 0;
  setInterval(() => {
    mot.classList.add('sort');
    setTimeout(() => { mot.textContent = mots[++i % mots.length]; mot.classList.remove('sort'); }, 350);
  }, 2400);
}

if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('vu'); obs.unobserve(e.target); }
  }), { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

// Onglets des tarifs
const onglets = document.querySelectorAll('.onglets button');
if (onglets.length) {
  const montrer = k => {
    document.querySelectorAll('.pan').forEach(p => p.hidden = p.id !== 'pan-' + k);
    onglets.forEach(b => b.setAttribute('aria-pressed', b.dataset.pan === k));
  };
  onglets.forEach(b => b.addEventListener('click', () => montrer(b.dataset.pan)));
  document.documentElement.classList.add('onglets-actifs');
  montrer('mariage');
}

// Réservation
const form = $('#reservation');
if (form) {
  const offres = JSON.parse($('#offres').textContent), ev = $('#evenement'), formule = $('#formule');
  const remplir = () => {
    formule.length = 0;
    (offres[ev.value] || []).forEach((t, i) => formule.add(new Option((i + 1) + '. ' + t)));
    formule.add(new Option('À discuter'));
  };
  // Formation : la date et le lieu sont facultatifs
  const adapter = () => {
    const f = ev.value === 'formation';
    $('#date').required = !f; form.elements.lieu.required = !f;
    $('#lib-date').textContent = f ? 'Date souhaitée' : 'Date de l’événement *';
    $('#lib-lieu').textContent = f ? 'Lieu souhaité' : 'Lieu *';
  };
  ev.addEventListener('change', () => { remplir(); adapter(); });
  const p = new URLSearchParams(location.search);
  if (offres[p.get('type')]) {
    ev.value = p.get('type'); remplir(); adapter();
    const n = Number(p.get('option')); if (n >= 1 && n <= 3) formule.selectedIndex = n - 1;
  }
  const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  $('#date').min = d.toISOString().slice(0, 10);
  $('#par-wa').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    const f = new FormData(form);
    const texte = ['Bonjour DOFINI Productions, je souhaite réserver.',
      'Nom : ' + f.get('nom'), 'Téléphone : ' + f.get('telephone'),
      'Événement : ' + ev.options[ev.selectedIndex].text, 'Formule : ' + f.get('formule'),
      f.get('date') && 'Date : ' + f.get('date').split('-').reverse().join('/'), f.get('lieu') && 'Lieu : ' + f.get('lieu'),
      f.get('message')].filter(Boolean).join('\n');
    location.href = 'https://wa.me/22678600550?text=' + encodeURIComponent(texte);
  });
}

// Avis publiés
const liste = $('#liste-avis');
if (liste && window.AVIS && AVIS.length) {
  AVIS.forEach(a => {
    const q = document.createElement('blockquote');
    for (const t of ['★'.repeat(a.note) + '☆'.repeat(5 - a.note), a.texte, a.nom + ' · ' + a.prestation]) {
      const l = document.createElement('p'); l.textContent = t; q.append(l);
    }
    liste.append(q);
  });
  liste.hidden = false;
}
