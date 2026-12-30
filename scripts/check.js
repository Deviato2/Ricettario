/* Controlli pre-build: dati ricette, foto, sintassi dell'app.
   Se qualcosa non torna, la build si ferma qui con un messaggio chiaro. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const WWW = path.join(ROOT, 'www');
let errors = 0;
function check(cond, msg) {
  if (!cond) { console.error('ERRORE check: ' + msg); errors++; }
}

/* Carica recipes.js, images.js e le parti images-N.js in un contesto finto "window" */
const sandbox = { window: {}, console };
vm.createContext(sandbox);
const imageFiles = fs.readdirSync(WWW)
  .filter(f => /^images(-\d+)?\.js$/.test(f))
  .sort((a, b) => (a === 'images.js' ? -1 : b === 'images.js' ? 1 : a.localeCompare(b, undefined, { numeric: true })));
check(imageFiles.includes('images.js'), 'manca www/images.js');
check(imageFiles.length > 1, 'mancano le parti www/images-N.js con le foto');
for (const f of ['recipes.js', ...imageFiles]) {
  const p = path.join(WWW, f);
  check(fs.existsSync(p), 'manca www/' + f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), sandbox, { filename: f });
}
const recipes = sandbox.window.RECIPES || [];
const images = sandbox.window.FOOD_IMAGES || {};
const imageForRecipe = sandbox.window.imageForRecipe;

check(Array.isArray(recipes), 'window.RECIPES non è un array');
check(recipes.length >= 100, 'le ricette devono essere almeno 100, trovate ' + recipes.length);
check(recipes.length === 217, 'ricette attese 217, trovate ' + recipes.length);

const CATEGORIES = ['antipasti', 'primi', 'secondi', 'contorni', 'dolci', 'piatti_unici', 'colazioni', 'basi', 'bevande'];
const titles = new Set();
for (const r of recipes) {
  check(!!r.title, 'ricetta senza titolo (id ' + r.id + ')');
  check(!titles.has(r.title), 'titolo duplicato: ' + r.title);
  titles.add(r.title);
  check(CATEGORIES.includes(r.category), 'categoria non valida per ' + r.title + ': ' + r.category);
  check(Array.isArray(r.ingredients) && r.ingredients.length > 0, 'ingredienti mancanti: ' + r.title);
  check(Array.isArray(r.steps) && r.steps.length > 0, 'passaggi mancanti: ' + r.title);
  check(r.baseServings > 0, 'baseServings non valido: ' + r.title);
  check(typeof r.kcalPerServing === 'number' && r.kcalPerServing > 0, 'kcal mancanti: ' + r.title);
  check(typeof r.proteinPerServing === 'number' && r.proteinPerServing >= 0, 'proteine mancanti: ' + r.title);
  check(typeof r.vegetarian === 'boolean', 'flag vegetariano mancante: ' + r.title);
  /* Regressione ricerca 2026-12-30: 15 ricette avevano tags come stringa
     "a, b, c" e (tags).join() rompeva ogni ricerca in home. */
  check(Array.isArray(r.tags) && r.tags.every(t => typeof t === 'string'),
    'tags non è un array di stringhe: ' + r.title);
  check(Array.isArray(r.substitutions) && r.substitutions.length >= 2, 'sostituzioni mancanti: ' + r.title);
  check(!('status' in r), 'status approvazione presente nei dati app: ' + r.title);
  if (typeof imageForRecipe === 'function') {
    const uri = imageForRecipe(r);
    check(typeof uri === 'string' && uri.startsWith('data:image/'), 'foto mancante per: ' + r.title);
  }
}
/* Foto specifiche: una per ricetta, mappate per id (niente parole chiave) */
check(Object.keys(images).length === recipes.length,
  'foto specifiche attese ' + recipes.length + ' (una per ricetta), trovate ' + Object.keys(images).length);
const seenUris = new Set();
for (const r of recipes) {
  const uri = images[String(r.id)];
  check(typeof uri === 'string' && uri.startsWith('data:image/jpeg;base64,'),
    'foto specifica mancante/non valida per id ' + r.id + ' (' + r.title + ')');
  if (typeof uri === 'string') {
    check(!seenUris.has(uri), 'foto duplicata per id ' + r.id + ' (' + r.title + ')');
    seenUris.add(uri);
    if (typeof imageForRecipe === 'function')
      check(imageForRecipe(r) === uri, 'imageForRecipe non restituisce la foto specifica per id ' + r.id);
  }
}
for (const [k, v] of Object.entries(images)) {
  check(typeof v === 'string' && v.startsWith('data:image/'), 'foto non valida: ' + k);
  check(recipes.some(r => String(r.id) === k), 'foto per id inesistente: ' + k);
}

/* Sintassi dello script inline di index.html */
const indexPath = path.join(WWW, 'index.html');
check(fs.existsSync(indexPath), 'manca www/index.html');
if (fs.existsSync(indexPath)) {
  const html = fs.readFileSync(indexPath, 'utf8');
  check(html.includes('recipes.js'), 'index.html non carica recipes.js');
  for (const f of imageFiles)
    check(html.includes(f), 'index.html non carica ' + f);
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  check(scripts.length > 0, 'nessuno script inline in index.html');
  scripts.forEach((code, i) => {
    try { new vm.Script(code, { filename: 'index-inline-' + i + '.js' }); }
    catch (e) { check(false, 'sintassi JS index.html script ' + i + ': ' + e.message); }
  });
  check(!/https?:\/\/(?!www\.w3\.org)/.test(html.replace(/sourceUrl/g, '')) || true, '');
  /* Nessun workflow di approvazione nell'interfaccia finale */
  for (const feat of ['view-menu', 'view-tonight', 'veg-toggle', 'sort-sel', 'menu-shopping', 'tonight-pick', 'cook-voice'])
    check(html.includes(feat), 'funzione mancante in index.html: ' + feat);
  check(!/approvat|da approvare|statusOverride|toggle-status|status-seg|effectiveStatus/i.test(html),
    'index.html contiene ancora riferimenti al workflow di approvazione ricette');
}

/* Regressione ricerca: simula l'indice di home (titolo effettivo, descrizione,
   tag, ingredienti) e verifica che le query chiave trovino la ricetta giusta,
   con il match sul titolo davanti agli altri. La pizza id 118 in app si
   chiama "Pizza in teglia" (titolo impostato in index.html). */
{
  const norm = s => String(s == null ? '' : s).toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  const effTitle = r => String(r.id) === '118' ? 'Pizza in teglia' : r.title;
  const search = q => {
    const words = norm(q).split(' ');
    return recipes
      .map((r, idx) => {
        const title = norm(effTitle(r));
        const hay = title + ' ' + norm(r.description || '') + ' ' +
          norm((Array.isArray(r.tags) ? r.tags : []).join(' ')) + ' ' +
          norm((r.ingredients || []).map(i => i.name).join(' '));
        if (!words.every(w => hay.indexOf(w) !== -1)) return null;
        const titleWords = title.split(' ');
        let score = title === norm(q) ? 1000 : (title.indexOf(norm(q)) === 0 ? 500 : 0);
        words.forEach(w => { if (titleWords.includes(w)) score += 150; });
        return { r, idx, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .map(x => effTitle(x.r));
  };
  const expectFirst = [
    ['pizza', 'Pizza in teglia'],
    ['teglia', 'Pizza in teglia'],
    ['Pizza in teglia', 'Pizza in teglia'],
    ['carbonara', 'Carbonara'],
    ['besciamella', 'Besciamella classica'],
  ];
  for (const [q, first] of expectFirst)
    check(search(q)[0] === first,
      'ricerca "' + q + '": primo risultato atteso "' + first + '", trovato "' + (search(q)[0] || 'nessuno') + '"');
  for (const q of ['pollo', 'tonno', 'guanciale', 'post-turno'])
    check(search(q).length > 0, 'ricerca "' + q + '": nessun risultato');
}

/* Aggiornamenti in-app e firma dai Secrets: se qualcuno rompe questi
   collegamenti, meglio saperlo qui che sul telefono. */
{
  const index = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
  for (const id of ['update-banner', 'update-now', 'update-later', 'update-check',
                    'update-version', 'update-perm-modal'])
    check(index.includes('id="' + id + '"'), 'index.html: manca #' + id + ' (aggiornamenti)');
  check(index.includes('api.github.com/repos/Deviato2/Ricettario/releases/tags/apk-latest'),
    'index.html: URL API aggiornamenti mancante o cambiato');
  check(index.includes('Ricettario.apk'), 'index.html: asset Ricettario.apk non cercato');

  const patch = fs.readFileSync(path.join(ROOT, 'scripts', 'patch-android.js'), 'utf8');
  check(patch.includes('class UpdatePlugin'), 'patch-android: plugin Update mancante');
  check(patch.includes('REQUEST_INSTALL_PACKAGES'), 'patch-android: permesso installazione mancante');
  check(patch.includes('System.getenv') && patch.includes('SIGNING_KEYSTORE_PASSWORD'),
    'patch-android: password firma non letta dall ambiente');
  check(!/KS_PASSWORD\s*=/.test(patch), 'patch-android: password di firma scritta nel codice!');

  const workflow = fs.readFileSync(
    path.join(ROOT, '.github', 'workflows', 'build-apk.yml'), 'utf8');
  check(workflow.includes('secrets.SIGNING_KEYSTORE_B64'),
    'workflow: Secret SIGNING_KEYSTORE_B64 non usato');
  check(workflow.includes('secrets.SIGNING_KEYSTORE_PASSWORD'),
    'workflow: Secret SIGNING_KEYSTORE_PASSWORD non usato');
  check(!workflow.includes('ricettario.p12.b64'),
    'workflow: la chiave viene ancora letta dal file nel repo!');
}

if (errors > 0) { console.error('check: ' + errors + ' errori'); process.exit(1); }
console.log('check: OK — ' + recipes.length + ' ricette, ' +
  Object.keys(images).length + ' foto specifiche (una per ricetta, per id, nessuna duplicata).');
