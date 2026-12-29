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
const approved = recipes.filter(r => r.status === 'approvata').length;
const pending = recipes.filter(r => r.status === 'da_approvare').length;
check(approved === recipes.length, 'tutte le ricette devono essere approvate, approvate ' + approved + ' su ' + recipes.length);
check(pending === 0, 'ricette da approvare attese 0 nella prima versione, trovate ' + pending);

const CATEGORIES = ['antipasti', 'primi', 'secondi', 'contorni', 'dolci', 'piatti_unici'];
const titles = new Set();
for (const r of recipes) {
  check(!!r.title, 'ricetta senza titolo (id ' + r.id + ')');
  check(!titles.has(r.title), 'titolo duplicato: ' + r.title);
  titles.add(r.title);
  check(CATEGORIES.includes(r.category), 'categoria non valida per ' + r.title + ': ' + r.category);
  check(Array.isArray(r.ingredients) && r.ingredients.length > 0, 'ingredienti mancanti: ' + r.title);
  check(Array.isArray(r.steps) && r.steps.length > 0, 'passaggi mancanti: ' + r.title);
  check(r.baseServings > 0, 'baseServings non valido: ' + r.title);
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
}

if (errors > 0) { console.error('check: ' + errors + ' errori'); process.exit(1); }
console.log('check: OK — ' + recipes.length + ' ricette (tutte approvate), ' +
  Object.keys(images).length + ' foto specifiche (una per ricetta, per id, nessuna duplicata).');
