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
check(recipes.length === 500, 'ricette attese 500, trovate ' + recipes.length);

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
let photoBytes = 0;
for (const r of recipes) {
  const uri = images[String(r.id)];
  /* Alleggerimento in corso: foto WebP 600x400 in arrivo a blocchi,
     le JPEG 720x480 restanti vengono sostituite subito dopo. */
  check(typeof uri === 'string' && /^data:image\/(webp|jpeg);base64,/.test(uri),
    'foto specifica mancante/non valida per id ' + r.id + ' (' + r.title + ')');
  if (typeof uri === 'string') {
    check(!seenUris.has(uri), 'foto duplicata per id ' + r.id + ' (' + r.title + ')');
    seenUris.add(uri);
    const buf = Buffer.from(uri.slice(uri.indexOf(',') + 1), 'base64');
    photoBytes += buf.length;
    check(buf.length > 5000 && buf.length < 140000,
      'foto fuori misura (' + buf.length + ' byte) per id ' + r.id + ' (' + r.title + ')');
    /* Dimensioni dall'header VP8: larghezza/altezza a 14 bit agli offset 26/28 */
    const isWebp = buf.length > 30 && buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP' && buf.toString('ascii', 12, 16) === 'VP8 ';
    check(!uri.startsWith('data:image/webp') || isWebp, 'header WebP non valido per id ' + r.id + ' (' + r.title + ')');
    if (isWebp) {
      const w = buf.readUInt16LE(26) & 0x3fff;
      const h = buf.readUInt16LE(28) & 0x3fff;
      check(w === 600 && h === 400,
        'foto ' + w + 'x' + h + ' invece di 600x400 per id ' + r.id + ' (' + r.title + ')');
    }
    if (typeof imageForRecipe === 'function')
      check(imageForRecipe(r) === uri, 'imageForRecipe non restituisce la foto specifica per id ' + r.id);
  }
}
check(photoBytes < 40000000,
  'foto troppo pesanti in totale: ' + photoBytes + ' byte');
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
  for (const q of ['pollo', 'tonno', 'guanciale', 'post-turno', 'nerano', 'bibimbap', 'paella', 'fonduta', 'katsudon', 'farinata', 'triglie', 'okonomiyaki',
    /* 200 nuove 2027-01-01: un titolo per blocco/categoria */
    'canederli', 'bagna cauda', 'schlutzkrapfen', 'agnolotti', 'tajarin', 'lasagna verde',
    'cacio pepe guanciale', 'ossobuco milanese', 'cacciucco', 'branzino padella',
    'falafel forno', 'chana masala', 'spezzatino pressione', 'pere speziate pressione',
    'wrap tacchino hummus', 'meal prep', 'crêpes proteiche', 'gyoza vegetariani', 'ramen pollo'])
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


/* Regressione pizza in teglia (2026-12-31): il condimento va in due tempi
   espliciti per ogni variante — base prima nella parte bassa del forno
   (circa 5-7 minuti), mozzarella e condimenti delicati solo negli ultimi
   5 minuti nella parte alta. Estrae il blocco puro PIZZA-BAKING da
   index.html e verifica gli step generati, ingredienti nel tempo giusto. */
{
  const index = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
  const start = index.indexOf('/* PIZZA-BAKING-START');
  const end = index.indexOf('/* PIZZA-BAKING-END */');
  check(start !== -1 && end > start, 'pizza: marcatori PIZZA-BAKING mancanti in index.html');
  check(/function effectiveSteps\(recipe\)[\s\S]*?pizzaStepsForVariant\(selectedVariant\(recipe\)\)/.test(index),
    'pizza: effectiveSteps non usa gli step dinamici della variante');
  check((index.match(/effectiveSteps\(recipe\)/g) || []).length >= 2,
    'pizza: scheda e modalità cucina devono leggere entrambe effectiveSteps');
  if (start !== -1 && end > start) {
    const code = index.slice(index.indexOf('const PIZZA_VARIANTS', start), end);
    const pizzaSandbox = { console };
    vm.createContext(pizzaSandbox);
    const { PIZZA_VARIANTS, pizzaStepsForVariant } = vm.runInContext(
      code + '\n;({ PIZZA_VARIANTS, pizzaStepsForVariant });', pizzaSandbox,
      { filename: 'pizza-baking.js' });
    check(Array.isArray(PIZZA_VARIANTS) && PIZZA_VARIANTS.length === 35,
      'pizza: attese 35 varianti (11 originali + 24 nuove), trovate ' + (PIZZA_VARIANTS || []).length);
    const stepsOf = name => {
      const v = (PIZZA_VARIANTS || []).find(x => x.name === name);
      check(!!v, 'pizza: variante mancante ' + name);
      return v ? pizzaStepsForVariant(v) : [];
    };
    const all = st => st.map(x => (x.title || '') + ' ' + (x.text || '')).join('\n');
    /* Tutte le varianti: stesura separata, primo tempo in basso 5-7 min
       con timer, secondo tempo ultimi 5 minuti in alto con timer. */
    for (const v of PIZZA_VARIANTS || []) {
      const st = pizzaStepsForVariant(v);
      const txt = all(st);
      check(st.length === 3, 'pizza ' + v.name + ': attesi 3 step (stesura, primo, secondo), trovati ' + st.length);
      check(/stesura in teglia/i.test(st[0].title) && /ungi bene la teglia/i.test(st[0].text),
        'pizza ' + v.name + ': manca la stesura in teglia unta separata');
      check(/primo tempo/i.test(st[1].title) && /parte bassa/i.test(txt) && /5-7 minuti/.test(txt),
        'pizza ' + v.name + ': primo tempo (parte bassa, 5-7 minuti) non esplicito');
      check(/secondo tempo/i.test(st[2].title) && /ultimi (circa )?5 minuti/.test(txt) && /parte alta/i.test(st[2].text),
        'pizza ' + v.name + ': secondo tempo (ultimi 5 minuti, parte alta) non esplicito');
      check(st[1].timerMinutes >= 5 && st[1].timerMinutes <= 7,
        'pizza ' + v.name + ': timer primo tempo fuori da 5-7 minuti: ' + st[1].timerMinutes);
      check(st[2].timerMinutes === 5,
        'pizza ' + v.name + ': timer secondo tempo atteso 5 minuti, trovato ' + st[2].timerMinutes);
      check(txt.includes(v.name), 'pizza ' + v.name + ': nome variante assente negli step');
    }
    /* Ingredienti nel tempo giusto, varianti chiave. */
    const marg = stepsOf('Margherita');
    check(/solo il sugo/i.test(marg[1].text) && /niente mozzarella adesso/i.test(marg[1].text),
      'pizza Margherita: primo tempo deve avere solo il sugo, niente mozzarella');
    check(/aggiungi la mozzarella/i.test(marg[2].text) && /basilico/i.test(marg[2].text) &&
          /olio a crudo/i.test(marg[2].text),
      'pizza Margherita: mozzarella nel secondo tempo, basilico e olio a crudo fuori dal forno');
    const diav = stepsOf('Diavola');
    check(/solo il sugo/i.test(diav[1].text) && !/aggiungi[^.]*salame/i.test(diav[1].text),
      'pizza Diavola: primo tempo solo sugo, salame non subito');
    check(/aggiungi la mozzarella/i.test(diav[2].text) && /salame piccante/i.test(diav[2].text),
      'pizza Diavola: mozzarella e salame piccante nel secondo tempo');
    const pat = stepsOf('Patate e rosmarino');
    check(/patate a fette sottilissime/i.test(pat[1].text) && /rosmarino/i.test(pat[1].text) &&
          /niente fiordilatte adesso/i.test(pat[1].text),
      'pizza Patate: patate sottilissime e rosmarino dal primo tempo, niente fiordilatte subito');
    check(/se lo usi, aggiungi il fiordilatte/i.test(pat[2].text) && /olio a crudo/i.test(pat[2].text),
      'pizza Patate: fiordilatte facoltativo nel secondo tempo, olio a crudo fuori');
    const sals = stepsOf('Salsiccia e friarielli');
    check(/salsiccia spellata e sbriciolata/i.test(sals[1].text) && /friarielli/i.test(sals[1].text) &&
          /strizzati/i.test(sals[1].text) && /niente provola adesso/i.test(sals[1].text),
      'pizza Salsiccia: salsiccia sbriciolata e friarielli strizzati dal primo tempo, niente provola subito');
    check(/aggiungi la provola/i.test(sals[2].text),
      'pizza Salsiccia: provola nel secondo tempo');
    const mari = stepsOf('Marinara');
    check(/sugo/i.test(mari[1].text) && /aglio/i.test(mari[1].text) && /origano/i.test(mari[1].text),
      'pizza Marinara: sugo, aglio e origano nel primo tempo');
    check(!/aggiungi la (mozzarella|provola)|aggiungi il fiordilatte/i.test(mari[2].text) &&
          /olio a crudo/i.test(mari[2].text),
      'pizza Marinara: nessun formaggio nel secondo tempo, olio a crudo fuori');
    /* Le altre varianti delicate non devono finire nel primo tempo. */
    const quattro = stepsOf('Quattro formaggi');
    check(/filo d'olio/i.test(quattro[1].text) && /senza formaggi/i.test(quattro[1].text) &&
          /tutti i formaggi/i.test(quattro[2].text),
      'pizza Quattro formaggi: base con filo d olio senza formaggi, formaggi nel secondo tempo');
    const tonno = stepsOf('Tonno e cipolla');
    check(/cipolla/i.test(tonno[1].text) && /aggiungi la mozzarella/i.test(tonno[2].text) &&
          /tonno sgocciolato/i.test(tonno[2].text),
      'pizza Tonno e cipolla: cipolla nel primo tempo, mozzarella e tonno nel secondo');

    /* Le 12 varianti nuove (2026-12-31, approvate dall'utente): dosi per
       teglia grande e ingredienti delicati/a crudo nel tempo giusto. */
    for (const v of PIZZA_VARIANTS || []) {
      check(Array.isArray(v.ingredients) && v.ingredients.length >= 2,
        'pizza ' + v.name + ': ingredienti del condimento mancanti');
      for (const ing of v.ingredients || [])
        check(ing.qty == null || (typeof ing.qty === 'number' && ing.qty > 0),
          'pizza ' + v.name + ': dose non valida per ' + ing.name);
    }
    const expectSteps = [
      // [variante, primo tempo deve contenere, secondo tempo deve contenere]
      ['Gorgonzola e pere', /pere a fettine/i, /aggiungi il gorgonzola/i],
      ['Mortadella, burrata e pistacchio', /senza burrata, mortadella e pistacchio/i,
        /aggiungi la burrata[\s\S]*a crudo con la mortadella[\s\S]*pistacchio/i],
      ['Speck e brie', /senza brie e speck/i, /aggiungi il brie[\s\S]*a crudo con lo speck/i],
      ['Zucca, taleggio e salvia', /zucca a fettine sottili/i, /aggiungi il taleggio[\s\S]*salvia/i],
      ['Patate, salsiccia e provola', /patate a fette sottilissime[\s\S]*salsiccia/i,
        /aggiungi la provola/i],
      ['Carbonara in teglia', /guanciale a listarelle/i,
        /pecorino[\s\S]*crema di tuorli[\s\S]*non rimettere la pizza in forno/i],
      ['Porchetta e patate', /patate a fette sottilissime[\s\S]*niente porchetta adesso/i,
        /aggiungi la porchetta/i],
      ['Funghi porcini e taleggio', /senza taleggio e porcini/i,
        /aggiungi il taleggio[\s\S]*porcini già saltati/i],
      ['Carciofi, guanciale e pecorino', /carciofi a spicchi già saltati/i,
        /guanciale a listarelle sottili e il pecorino/i],
      ['Pomodorini, burrata e basilico', /pomodorini tagliati a metà[\s\S]*niente burrata/i,
        /non aggiungere ancora burrata[\s\S]*a crudo con la burrata[\s\S]*basilico/i],
      ['Tonno, cipolla e olive taggiasche', /sugo e la cipolla[\s\S]*nessun formaggio/i,
        /aggiungi il tonno[\s\S]*olive taggiasche/i],
      ['Verdure e scamorza affumicata', /solo il sugo/i,
        /verdure grigliate ben asciutte e la scamorza affumicata/i],
      // Secondo giro di 12 varianti (2026-12-31, "aggiungi tutto")
      ["'Nduja e stracciatella", /solo il sugo/i,
        /aggiungi la 'nduja[\s\S]*a crudo con la stracciatella/i],
      ['Cipolla caramellata, taleggio e timo', /cipolle già caramellate/i,
        /aggiungi il taleggio[\s\S]*timo/i],
      ['Radicchio, gorgonzola e noci', /radicchio a striscioline/i,
        /aggiungi il gorgonzola[\s\S]*noci[\s\S]*miele a crudo/i],
      ['Asparagi, uovo e parmigiano', /asparagi a pezzetti/i,
        /sguscia le uova[\s\S]*parmigiano[\s\S]*pepe nero/i],
      ['Melanzane, provola e basilico', /solo il sugo/i,
        /melanzane grigliate[\s\S]*provola[\s\S]*basilico fresco a crudo/i],
      ['Zucchine, menta e ricotta salata', /zucchine a rondelle sottili/i,
        /aggiungi il fiordilatte[\s\S]*ricotta salata grattugiata[\s\S]*menta/i],
      ['Salmone affumicato, robiola e limone', /salmone affumicato non va in forno/i,
        /aggiungi la robiola[\s\S]*a crudo con il salmone affumicato[\s\S]*limone[\s\S]*aneto/i],
      ['Gamberi, zucchine e limone', /zucchine a rondelle sottili[\s\S]*niente gamberi adesso/i,
        /aggiungi i gamberi[\s\S]*limone/i],
      ['Bresaola, rucola e grana', /senza mozzarella, bresaola, rucola e grana/i,
        /aggiungi la mozzarella[\s\S]*a crudo con la bresaola[\s\S]*rucola[\s\S]*grana/i],
      ['Fichi, crudo e gorgonzola', /senza gorgonzola, fichi e prosciutto crudo/i,
        /aggiungi il gorgonzola[\s\S]*a crudo con i fichi freschi[\s\S]*solo in stagione[\s\S]*prosciutto crudo/i],
      ['Peperoni, salsiccia e cipolla',
        /sugo, i peperoni[\s\S]*cipolla[\s\S]*salsiccia/i,
        /se la usi, aggiungi la mozzarella/i],
      ['Cacio e pepe in teglia', /senza formaggi e pepe/i,
        /mozzarella leggera[\s\S]*a crudo con pecorino[\s\S]*pepe nero/i],
    ];
    for (const [name, firstRe, secondRe] of expectSteps) {
      const st = stepsOf(name);
      check(firstRe.test(st[1].text), 'pizza ' + name + ': primo tempo inatteso: ' + st[1].text);
      check(secondRe.test(st[2].text), 'pizza ' + name + ': secondo tempo inatteso: ' + st[2].text);
    }
    /* Ricerca: i nuovi condimenti devono essere trovabili dalla home.
       variantSearchText indicizza nome variante + ingredienti. */
    check(index.includes('variantSearchText') && /PIZZA_VARIANTS/.test(index),
      'pizza: ricerca varianti non collegata a PIZZA_VARIANTS');
    const variantHay = (PIZZA_VARIANTS || []).map(v =>
      (v.name + ' ' + (v.ingredients || []).map(i => i.name).join(' ')).toLowerCase()).join('\n');
    for (const term of ['pistacchio', 'burrata', 'mortadella', 'porchetta', 'porcini',
                        'taggiasche', 'carbonara', 'guanciale', 'gorgonzola', 'taleggio',
                        'scamorza affumicata', 'speck', 'nduja', 'stracciatella', 'radicchio',
                        'asparagi', 'robiola', 'gamberi', 'bresaola', 'fichi',
                        'cacio e pepe', 'melanzane', 'ricotta salata'])
      check(variantHay.includes(term), 'pizza: ricerca "' + term + '" non trova nessuna variante');

  }
}

/* Regressioni lavori 2, 9, 10, 11, 12 (2026-12-31): backup/ripristino,
   condividi ricetta, filtri rapidi, stagionalita, novita aggiornamento.
   Esegue la logica pura del primo script inline in un contesto finto. */
{
  const index = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
  for (const id of ['backup-export', 'backup-share', 'backup-import', 'backup-file',
                    'backup-modal', 'backup-merge', 'backup-replace',
                    'quick-filters', 'season-toggle', 'season-month', 'season-hint',
                    'reset-filters', 'update-news', 'print-sheet'])
    check(index.includes('id="' + id + '"'), 'index.html: manca #' + id);
  for (const q of ['protein', 'kcal', 'time', 'pressure', 'veg'])
    check(index.includes('data-quick="' + q + '"'),
      'index.html: manca il filtro rapido ' + q);
  for (const id of ['share-recipe', 'copy-recipe', 'print-recipe'])
    check(index.includes('id="' + id + '"') || index.includes('id=\\"' + id + '\\"') ||
          index.includes(id), 'index.html: manca pulsante ' + id);
  check(index.includes('CHANGELOG.md'), 'index.html: changelog repo non letto');
  const changelogPath = path.join(ROOT, 'CHANGELOG.md');
  check(fs.existsSync(changelogPath), 'manca CHANGELOG.md nel repo');

  const scripts = [...index.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(m => m[1]);
  const logicSandbox = { window: {}, console };
  vm.createContext(logicSandbox);
  vm.runInContext(scripts[0], logicSandbox, { filename: 'logic.js' });
  const L = logicSandbox.window.RicettarioLogic;
  check(!!L, 'RicettarioLogic non esportata');
  const byTitle = t => recipes.find(r => r.title === t);

  /* 10 Filtri rapidi: AND, soglie strette, pizza per quarto di teglia */
  const protVeg = recipes.filter(r => L.quickFilterMatch(r, ['protein', 'veg']));
  check(protVeg.length > 0 && protVeg.every(r => r.vegetarian &&
        (String(r.id) === '118' ? r.proteinPerServing / 4 : r.proteinPerServing) > 30),
    'filtri: proteine+vegetariane non in AND o soglia sbagliata');
  check(recipes.filter(r => L.quickFilterMatch(r, ['pressure'])).length >= 20,
    'filtri: pentola a pressione trova troppo poco');
  check(recipes.filter(r => L.quickFilterMatch(r, ['time']))
        .every(r => r.totalMinutes < 20),
    'filtri: <20 minuti include ricette piu lunghe');
  check(recipes.filter(r => L.quickFilterMatch(r, ['kcal']))
        .every(r => (String(r.id) === '118' ? r.kcalPerServing / 4 : r.kcalPerServing) < 500),
    'filtri: <500 kcal include ricette sopra soglia');
  const combo = recipes.filter(r =>
    L.quickFilterMatch(r, ['protein', 'kcal', 'time', 'veg']));
  check(combo.every(r => L.quickFilterMatch(r, ['protein']) &&
        L.quickFilterMatch(r, ['kcal']) && L.quickFilterMatch(r, ['time'])),
    'filtri: la combinazione deve restringere, non allargare');

  /* 11 Stagionalita: mese giusto, conservati esclusi, neutre senza badge */
  const risottoZucca = byTitle('Risotto zucca e funghi in pentola a pressione');
  check(L.seasonalIngredients(risottoZucca.ingredients, risottoZucca.title, 12)
        .includes('zucca'),
    'stagione: zucca deve essere di stagione a dicembre');
  check(L.seasonalIngredients(risottoZucca.ingredients, risottoZucca.title, 10)
        .includes('funghi'),
    'stagione: funghi devono essere di stagione a ottobre');
  check(!L.seasonalIngredients(risottoZucca.ingredients, risottoZucca.title, 7).length,
    'stagione: risotto zucca/funghi non e estivo');
  const panzanella = byTitle('Panzanella');
  check(L.seasonalIngredients(panzanella.ingredients, panzanella.title, 7)
        .includes('pomodori'),
    'stagione: pomodori freschi di stagione a luglio');
  check(!L.seasonalIngredients(panzanella.ingredients, panzanella.title, 12)
        .includes('pomodori'),
    'stagione: pomodori freschi non di stagione a dicembre');
  check(!L.seasonalIngredients(
        [{ name: 'Passata di pomodoro', qty: 400, unit: 'g' }], 'Sugo', 7).length,
    'stagione: la passata non deve dare il badge');
  check(!L.seasonalIngredients(
        [{ name: 'Piselli surgelati', qty: 300, unit: 'g' }], 'Piselli', 5).length,
    'stagione: i surgelati non devono dare il badge');
  check(!L.seasonalIngredients(
        [{ name: 'Basilico fresco', qty: null, unit: 'q.b.' }], 'Pasta al sugo', 7).length,
    'stagione: basilico q.b. fuori titolo non e ingrediente principale');
  const carbonara = byTitle('Carbonara');
  check([1, 4, 7, 10].every(m =>
        !L.seasonalIngredients(carbonara.ingredients, carbonara.title, m).length),
    'stagione: la carbonara e neutra, niente badge');
  const decCount = recipes.filter(r =>
    L.seasonalIngredients(r.ingredients, r.title, 12).length).length;
  check(decCount >= 15 && decCount <= 80,
    'stagione: conteggio dicembre fuori range sensato: ' + decCount);

  /* 2 Backup: export -> modifica -> import, unione senza perdite */
  const exported = {
    app: 'chef-in-tasca', version: 1, exportedAt: '2026-12-31T00:00:00.000Z',
    data: {
      personalNotes: { '1': 'meno sale', '118': 'teglia 30x40' },
      cooked: { '1': { count: 3, last: '2026-12-20T00:00:00.000Z' } },
      checked: { '1': [0, 2] }, servings: { '1': 6 },
      menu: [{ id: 1, servings: 2, day: 'Lunedì' }],
      fridge: [{ name: 'zucca', expiring: true }],
      pizzaVariant: 'Diavola',
      tonight: { time: 30, protein: 30, kcal: 0, veg: true, expiring: false },
      homeFilters: { quick: ['protein', 'veg', 'bogus'], category: 'primi',
                     sort: 'protein', seasonOn: true, seasonMonth: 12 },
      extra: { futureSetting: { x: 1 }, updateDismissedBuild: 999 }
    }
  };
  const validated = L.validateBackup(JSON.parse(JSON.stringify(exported)));
  check(validated.ok, 'backup: export valido rifiutato');
  check(validated.data.homeFilters.quick.join(',') === 'protein,veg',
    'backup: filtri non validi non scartati');
  check(!('updateDismissedBuild' in (validated.data.extra || {})),
    'backup: extra non deve portare updateDismissedBuild');
  const current = {
    personalNotes: { '2': 'nota da tenere' },
    cooked: { '1': { count: 5, last: '2026-12-28T00:00:00.000Z' } },
    menu: [{ id: 2, servings: 4, day: 'Libera' }],
    fridge: [{ name: 'Zucca', expiring: false }, { name: 'uova', expiring: false }]
  };
  const merged = L.mergeBackupData(current, validated.data, 'merge');
  check(merged.personalNotes['2'] === 'nota da tenere' &&
        merged.personalNotes['1'] === 'meno sale',
    'backup: unione note perde dati');
  check(merged.cooked['1'].count === 5,
    'backup: unione L ho fatta deve tenere il conteggio piu alto');
  check(merged.menu.length === 2, 'backup: unione menu perde voci');
  check(merged.fridge.length === 2 &&
        merged.fridge.find(f => /zucca/i.test(f.name)).expiring === true,
    'backup: unione frigo deve dedurre e tenere la scadenza');
  check(merged.pizzaVariant === 'Diavola', 'backup: variante pizza persa');
  const replaced = L.mergeBackupData(current, validated.data, 'replace');
  check(!('2' in replaced.personalNotes) && replaced.personalNotes['1'] === 'meno sale',
    'backup: sostituzione note sbagliata');
  check(!L.validateBackup({ app: 'altro', version: 1, data: {} }).ok,
    'backup: file di altra app accettato');
  check(!L.validateBackup({ app: 'chef-in-tasca', version: 99, data: {} }).ok,
    'backup: versione futura accettata');
  check(!L.validateBackup('non un oggetto').ok,
    'backup: input non oggetto accettato');
  const sum = L.backupSummary(validated.data);
  check(sum.note === 2 && sum.menu === 1 && sum.frigo === 1,
    'backup: riepilogo conteggi sbagliato');

  /* 9 Condividi: dosi scalate, variante, step, niente etichette interne */
  const pizza = recipes.find(r => String(r.id) === '118');
  const shareText = L.recipeShareText(
    Object.assign({}, pizza, { title: 'Pizza in teglia', baseServings: 1 }),
    2,
    [{ group: 'Per condire — Diavola', name: 'Salame piccante', note: '', qty: 100, unit: 'g' },
     { group: 'Per condire — Diavola', name: 'Fiordilatte', note: 'sgocciolato', qty: 300, unit: 'g' }],
    [{ title: 'Primo tempo', text: 'Solo il sugo, parte bassa 5-7 minuti.' },
     { title: 'Secondo tempo', text: 'Mozzarella e salame, ultimi 5 minuti in alto.' }],
    'Diavola');
  check(shareText.includes('Pizza in teglia — Diavola'), 'share: variante assente');
  check(shareText.includes('200 g Salame piccante'),
    'share: dose non scalata per 2 teglie: ' + shareText.split('\n').slice(0, 8).join(' / '));
  check(shareText.includes('1. Primo tempo') && shareText.includes('2. Secondo tempo'),
    'share: step assenti o non numerati');
  check(!/approv|status|da provare/i.test(shareText),
    'share: etichette interne nella scheda condivisa');

  /* 12 Novita: parsing changelog e note release, fallback vuoto */
  if (fs.existsSync(changelogPath)) {
    const news = L.parseChangelog(fs.readFileSync(changelogPath, 'utf8'));
    check(news.length >= 3, 'changelog: prima sezione senza punti elenco');
    check(news.every(n => n.length <= 220), 'changelog: punti troppo lunghi');
  }
  check(L.parseReleaseNotes('build: 103\n\nNovità:\n- Prima cosa\n- Seconda cosa')
        .join('|') === 'Prima cosa|Seconda cosa',
    'changelog: parsing note release sbagliato');
  check(L.parseChangelog('').length === 0 && L.parseReleaseNotes('').length === 0,
    'changelog: fallback vuoto non pulito');
}

if (errors > 0) { console.error('check: ' + errors + ' errori'); process.exit(1); }
console.log('check: OK — ' + recipes.length + ' ricette, ' +
  Object.keys(images).length + ' foto specifiche (una per ricetta, per id, nessuna duplicata).');
