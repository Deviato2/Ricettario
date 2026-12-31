# Chef in Tasca

App Android personale, **offline**, con **300 ricette** italiane, **kcal e proteine per porzione** su ogni scheda,
**menù settimanale con lista della spesa aggregata**, **«Che cucino stasera?»**,
**filtro vegetariano**, **sostituzioni ingredienti**, **modalità mani libere**
e la funzione **Svuota-frigo**: inserisci gli ingredienti che hai in frigo (anche quelli in
scadenza) e l'app ti propone le ricette che puoi fare, ordinate da quelle
fattibili subito a quelle a cui manca poco.

Nata dallo Spazio Muse "Il nostro ricettario": le ricette sono le stesse,
incorporate nell'app, nessun server.

## Funzioni

- **Home con foto** appetitose su ogni card, ricerca per nome o ingrediente
- **Categorie**: antipasti, primi, secondi, contorni, piatti unici, colazioni,
  dolci, basi, analcolici; ordinamento per proteine, kcal, rapporto
  proteine/kcal o tempo
- **Filtri rapidi combinabili** (AND tra loro, con ricerca e categoria):
  più di 30 g di proteine, meno di 500 kcal, meno di 20 minuti, pentola a
  pressione, vegetariane; conteggio risultati, **Azzera filtri** e stato
  salvato sul telefono
- **Di stagione**: badge sulle card e filtro per mese (corrente o scelto)
  con gli ingredienti principali freschi del periodo in Italia — zucca,
  funghi e radicchio in autunno/inverno, pomodori, zucchine e melanzane in
  estate; passata, surgelati e dispensa non contano, le ricette neutre non
  hanno badge. Per la pizza contano i condimenti delle varianti
- **Scheda ricetta** con foto grande, **dosi scalabili** cambiando il numero
  di persone, checklist ingredienti, **lista della spesa copiabile** e
  **Condividi / Copia ricetta / Stampa-PDF**: scheda pulita con ingredienti
  scalati per le persone scelte (variante pizza inclusa) e procedimento,
  via condivisione di sistema quando disponibile
- **Pizza in teglia** in una sola scheda con selettore di condimento
  (**35 condimenti**, dalla Margherita alla Carbonara in teglia, con
  cottura in due tempi: base prima nella parte bassa del forno, mozzarella
  e condimenti delicati solo negli ultimi 5 minuti nella parte alta):
  impasto unico, cambiano solo gli ingredienti del
  condimento, anche in checklist e lista della spesa. Impasto no-knead
  senza olio (farina forte 500 g, acqua 375 ml, lievito secco 3 g oppure
  fresco 7 g, sale 10 g; circa 888 g per 1 teglia grande) con
  **calcolatore staglio**: lato × lato ÷ 2 = grammi di impasto per teglia
  (+50-100 g per farla più alta), con ingredienti proporzionati per teglia
- **Kcal e proteine per porzione** (stime dagli ingredienti) su card e scheda;
  **sostituzioni** sensate per gli ingredienti chiave in ogni scheda
- **Menù settimanale**: ricette per giorno o lista libera, porzioni regolabili,
  **lista della spesa unica** con ingredienti sommati, raggruppati per reparto
  e copiabile; salvato sul telefono
- **Che cucino stasera?**: proposta casuale filtrata per tempo massimo,
  proteine minime, kcal massime, vegetariana o ingredienti in scadenza
- **Modalità mani libere** passo-passo: tocchi grandi sulle metà dello schermo,
  swipe, testo grande, schermo sempre acceso, timer; comandi vocali solo se il
  dispositivo li offre (in WebView Android spesso mancano: tocchi e swipe
  funzionano sempre, anche offline)
- **Note personali** e pulsante **"L'ho fatta!"** (registro personale delle
  volte che hai cucinato una ricetta), salvati sul telefono
- **Backup dei tuoi dati** in fondo alla home: esporta un file JSON
  (scaricabile o condivisibile) con note personali, «L'ho fatta», checklist,
  porzioni salvate, menù settimanale, svuota-frigo, variante pizza e
  impostazioni; l'import da file valida il backup, mostra un riepilogo e
  chiede conferma, con scelta **Unisci** (non perde niente) o
  **Sostituisci**
- **Svuota-frigo**: chip ingredienti con suggerimenti, marcatura "in
  scadenza", lista salvata, risultati ordinati per copertura con cosa manca;
  matching in italiano con sinonimi (pollo → cosce/pollo a pezzi, pomodoro →
  passata/pomodorini, formaggio grattugiato → parmigiano) e dispensa base
  (sale, pepe, olio, farina, spezie…) sempre disponibile

## Installare l'APK

1. Apri la sezione **Releases** di questo repository dal telefono.
2. Nella release **apk-latest** scarica **Ricettario.apk**.
3. Installalo (Android potrebbe chiedere di consentire l'installazione da
   questa fonte).
4. Le versioni successive si installano sopra la precedente: note,
   conteggi e lista svuota-frigo restano sul telefono.

Ogni push su `main` compila automaticamente un nuovo APK con GitHub Actions
e aggiorna la release `apk-latest`.

### Aggiornamenti dentro l'app

L'app controlla da sola, all'avvio e con il pulsante **Controlla
aggiornamenti** in fondo alla home, se nella release `apk-latest` c'è una
build più nuova di quella installata. Se sì, compare un avviso in home:
**Aggiorna ora** scarica `Ricettario.apk` e apre l'installer di Android
(la prima volta Android chiede di consentire a Chef in Tasca di installare
app: è un permesso da dare una volta sola). Senza connessione il controllo
resta in silenzio e l'app funziona offline come sempre.

## Note tecniche

- App **Capacitor** (come Outfit Creator): interfaccia web in `www/`
  (`index.html` + `recipes.js` con le 300 ricette + `images.js` e le parti
  `images-1.js`…`images-8.js` con le foto incorporate in base64, così
  funziona tutto offline; le foto sono divise in più file perché un unico
  file era troppo grande da pubblicare sul repository).
- **Novità nel banner di aggiornamento**: oltre al numero di build, l'app
  mostra i punti elenco in parole semplici dalle note della release o,
  in mancanza, dalla prima sezione di `CHANGELOG.md` nel repo (letto via
  raw GitHub); offline o senza changelog il banner resta quello classico.
  A ogni nuova build va aggiornata la prima sezione di `CHANGELOG.md`.
- Il progetto Android viene generato in CI con `npx cap add android` e
  personalizzato da `scripts/patch-android.js` (icona, splash, firma,
  versione). `scripts/check.js` verifica prima della build che le ricette
  siano tutte presenti e che ogni scheda abbia una foto.
- **Firma**: la chiave di firma è la stessa fin dalla prima versione, così
  gli aggiornamenti si installano sopra senza disinstallare e senza perdere
  i dati. Non sta nel repository: in CI il workflow la ricostruisce dai
  GitHub Secrets `SIGNING_KEYSTORE_B64` e `SIGNING_KEYSTORE_PASSWORD`
  (la password la legge Gradle dall'ambiente, non viene mai scritta in un
  file). Per buildare in locale servono `keystore/ricettario.p12` e la
  variabile d'ambiente `SIGNING_KEYSTORE_PASSWORD`.
- **Aggiornamenti in-app**: la parte web (`www/index.html`) interroga l'API
  pubblica GitHub della release `apk-latest`, legge la build dal titolo
  ("build N") e la confronta con quella installata; il plugin nativo
  `Update` (generato da `scripts/patch-android.js`) gestisce permesso di
  installazione, download con DownloadManager e apertura dell'installer.
- Le foto sono **specifiche per ciascuna ricetta** (una per scheda, 300 in
  tutto, mappate per id ricetta in `www/images-1.js`…`www/images-8.js`
  (con crediti e `imageForRecipe` in `www/images.js`), incorporate in base64
  720×480 così l'app resta offline). La pizza (id 118, "Pizza in teglia")
  ha una foto di pizza rettangolare in teglia. Crediti/fonti in fondo.

## Crediti foto

Una foto per ciascuna delle 300 ricette, scelta per rappresentare quel
piatto specifico. Pagina di provenienza di ciascuna foto:

- 1. Risotto zucca e funghi in pentola a pressione — https://www.ricetteperbimby.it/ricette/risotto-zucca-e-funghi-porcini-bimby
- 2. Spezzatino di vitello in pentola a pressione — https://www.finedininglovers.it/esplora/articoli/la-ricetta-dello-spezzatino-di-vitello?amp
- 3. Gulasch in pentola a pressione — https://www.ricettaidea.it/ricette-dal-mondo/ungherese/gulasch-di-manzo.htm
- 6. Lasagna alla zucca — https://fugassaecaffe.com/lasagne-alla-zucca/
- 7. Pollo con patate in pentola a pressione — https://www.soniaperonaci.it/pollo-al-forno-con-patate/
- 8. Chili di manzo e fagioli in pentola a pressione — https://www.parliamodicucina.com/chili-carne-fagioli/
- 9. Ragù di manzo in pentola a pressione — https://www.ketchup.it/ragu-alla-bolognese-ricetta-tradizionale/
- 10. Pasta e fagioli — https://www.lacuisinedufarfadet.fr/carnet-du-farfadet/pasta-e-fagioli-comment-cuisiner-pates-et-haricots-dans-un-seul-faitout/
- 11. Polpette al sugo con piselli — https://www.cookist.com/meatballs-and-peas/
- 12. Seppie in umido con piselli — https://nonnatrucchi.com/seppie-in-umido-con-piselli/
- 13. Brasato al vino rosso in pentola a pressione — https://bimbyricettario.it/brasato-al-vino-rosso-tenerissimo-bimby/
- 14. Pasta al forno con ragù e besciamella — https://unarosaincucina.it/blog/pasta-al-forno-preparata-in-anticipo-morbida/
- 15. Vitello tonnato — https://www.ipermondo.it/food/la-buona-cucina/vitello-tonnato/
- 16. Minestrone di verdure in pentola a pressione — https://www.buttalapasta.it/ricette/ricetta-minestrone/23312/
- 17. Risotto salsiccia e radicchio in pentola a pressione — https://www.ricetteinallegria.com/home/risotto-radicchio-e-salsiccia/
- 18. Polpo in umido in pentola a pressione con patate — https://memoriediangelina.com/2024/01/23/polpo-in-umido-con-le-patate-octopus-and-potato-in-tomato-sauce/
- 19. Bunet — https://www.ricettemiele.it/le-nostre-ricette/bonet
- 20. Ossobuco in padella con cipolle e vino — https://www.agrodolce.it/ricette/ossobuco-in-padella
- 21. Gnocchi di patate al ragù — https://mogavero61399.blogspot.com/2021/06/figo-30-elenchi-di-gnocchi-condimento.html
- 22. Pollo alla cacciatora — https://www.ricetteincucina.it/sk/ricetta/pollo-alla-cacciatora/
- 23. Zuppa di farro, ceci e verdure — https://www.nutrizionistagabrovec.it/ricette/zuppa-farro-cavolo-ceci
- 24. Spezzatino di maiale con patate e peperoni in pentola a pressione — https://fitia.app/calories-nutritional-information/stir-fried-pork-with-bell-pepper-and-potato-1206109/
- 25. Baccalà in umido con patate e olive — https://www.ilclubdellericette.it/ricetta/baccala-in-umido-con-olive-nere-e-patate
- 26. Parmigiana di melanzane — https://www.nonna.it/parmigiana.html
- 27. Uova in purgatorio — https://www.ricetteregionali.net/ricette-regionali-abruzzesi-abruzzo.html
- 28. Tiramisù classico — https://trattoria.norqva.com.br/kit/OFF-000010
- 29. Pasta alla Norma — https://lovelybelly.eu/2026/03/06/linsen-bolognese/
- 30. Saltimbocca alla romana — https://www.ricettacucina.com/saltimbocca-alla-romana/
- 31. Risotto alla milanese — https://juli-blogs.de/risotto-alla-milanese/
- 32. Cotoletta alla milanese — https://soulsisterstravel.com/1205/17-things-to-eat-drink-do-in-milan/
- 33. Orata al cartoccio con patate e limone — https://www.buttalapasta.it/ricette/ricetta-orata-al-cartoccio/27639/
- 34. Torta salata zucchine e scamorza — https://www.nunziabellomo.it/tag/quiche/
- 35. Cous cous con verdure e ceci — https://www.quellalucinanellacucina.it/cous-cous-di-verdure-2/
- 36. Panzanella — https://honestcooking.com/panzanella-tuscan-bread-salad/
- 37. Pancakes con yogurt greco e mirtilli — https://www.etsy.com/it/r/similar/4442291083
- 38. Torta di mele — https://en.recipesaround.com/ricetta/dolci/dolci-da-forno/torta-di-mele/
- 39. Pasta con zucchine e gamberetti — https://staticfanpage.akamaized.net/wp-content/uploads/sites/21/2022/05/pasta-zucchine-e-gamberetti-still-life-1-1024x575.jpg
- 40. Orecchiette con cime di rapa — https://cucinadivina.it/es/2026/12/grelos-cime-di-rapa-el-tesoro-verde-del-invierno-de-apulia/
- 41. Pasta con ragù di salsiccia — https://www.madeobbq.com/prodotto/impasto-di-salsiccia-dolce-di-suino-nero-di-calabria/?add-to-cart=226917
- 42. Gnocchi alla sorrentina — https://saboraitaliamx.com/recetas/gnocchi-alla-sorrentina/
- 43. Risotto con piselli e prosciutto cotto — https://www.confoodential.it/risotto-con-piselli/
- 44. Vellutata di porri e patate — https://www.artofit.org/ideas/ricette-zuppe-creme-vellutate
- 45. Ribollita toscana — https://www.ipermondo.it/food/la-buona-cucina/ribollita-toscana/
- 46. Pollo arrosto con patate al forno — https://www.soniaperonaci.it/pollo-arrosto/
- 47. Scaloppine ai funghi — https://www.soniaperonaci.it/scaloppine-ai-funghi/
- 48. Costine di maiale al forno con salsa barbecue — https://www.cuocogoloso.it/costine-di-maiale-bbq-al-forno-con-salsa-barbecue/
- 49. Polpettone di manzo in forno — https://getafiyet.com/it/ricette/polpettone
- 50. Tonno scottato con sesamo e insalata — https://ggwp.id/media/tekno/gadget
- 51. Frittura di calamari e gamberi — https://www.fiordigrano.com/gastronomia/secondi-piatti/
- 52. Insalata di polpo con patate e sedano — https://quomi.it/ricetta/insalata-di-polpo-con-patate-olive-e-sedano
- 53. Verdure in agrodolce — http://menuchat-v2-carta-staging.vercel.app/locanda-del-bagnoro
- 54. Cavolfiore gratinato — https://www.ricettasprint.it/cavolfiore-gratinato-al-forno-contorno/
- 55. Risotto ai carciofi — https://risoerane.it/category/ricette/
- 56. Pasta con pesto di basilico e fagiolini — https://agluten.it/blog-senza-glutine/pasta-fredda-senza-glutine/
- 57. Zuppa di pesce in umido — https://www.societaitalianaalimenti.it/./ricette/
- 58. Spaghetti alla puttanesca — https://lenabackt.de/spaghetti-puttanesca/
- 59. Omelette al formaggio e prosciutto cotto — https://www.comeuno-chef.com/ricette/omelette-al-prosciutto-e-formaggio
- 60. Insalata greca con feta e olive — https://www.ilclubdellericette.it/migliori-ricette/20-ricette-per-piatti-freddi-estivi/5
- 61. Curry di ceci e spinaci con riso — https://easycookdiary.com/golden-chickpea-curry-with-spinach/
- 62. Riso saltato con verdure e uova — https://yumnia.com/recipe/riso-saltato-con-uova-e-verdure
- 63. Fagiolini in padella con pomodorini — https://www.ricettasprint.it/fagiolini-saltati-in-padella-con-pomodorini/
- 64. Melanzane grigliate con menta e yogurt — http://www.foodandcuisine.com/recipes/bajra-bhakri-recipe
- 65. Purè di patate — https://www.parmalat.it/chef/ricette/pure-di-patate
- 66. Cheesecake ai frutti di bosco senza cottura — https://panedolci.it/cheesecake-ai-frutti-di-bosco-2/
- 67. Brownies al cioccolato e noci — https://www.atavolaregaz.it/elenco-ricette/ingrediente/cioccolato-fondente/
- 68. Crostata con marmellata di albicocche — https://dulcisinfundoblog.it/crostata-con-marmellata-di-albicocche/
- 69. Mousse al cioccolato — https://www.cucinafacile.eu/ricette/mousse-al-cioccolato/?doing_wp_cron=1797256667.0773749351501464843750
- 70. Ciambellone allo yogurt e limone — https://www.ketchup.it/?query-da90b624=6
- 71. Salsiccia e friarielli in padella — https://www.ketchup.it/tag/piatto-tipico/page/2/
- 72. Amatriciana — https://thezyntranews.com/article/spaghetti-amatriciana
- 73. Carbonara — https://www.labureka.com/recipes/
- 74. Spaghetti aglio, olio e peperoncino — https://ricettalab.com/spaghetti-aglio-olio-peperoncino/
- 75. Zuppa di cipolle gratinata — https://www.giallidaassaporare.it/
- 76. Insalata di riso estiva — https://paneemortadella.it/insalata-di-riso-tutti-gli-ingredienti-perfetti-per-renderla-un-capolavoro/
- 77. Frittata di patate e cipolle — https://rec.trucosabuela.com/gnocchi-ricotta-burro-salvia-pronto-e-buono/
- 78. Carne alla pizzaiola — https://www.ricetteregionali.net/ricette-regionali-campane-campania-secondi-carne-alla-pizzaiola.html
- 79. Panna cotta — https://bloghealthyrecipes.com/light-dessert-ideas/
- 80. Patate al forno al rosmarino — https://www.ricetteincucina.it/fa/ricetta/patate-al-forno/
- 81. Pasta e ceci — https://ricetteperognigiorno.com/ricetta/pasta-e-ceci-bimby/
- 82. Pasta al pomodoro e basilico — https://getafiyet.com/it/ricette/pasta-al-pomodoro
- 83. Bruschette al pomodoro e basilico — https://www.ricettacucina.com/topic/ricette-veloci/page/3/
- 84. Pollo al limone in padella — https://cucinaepoesia.altervista.org/pollo-al-limone-in-padella/
- 85. Risotto ai funghi porcini — https://en.recipesaround.com/ricetta/primi-piatti/riso/risotto-ai-porcini/
- 86. Verdure grigliate marinate — https://www.immaginiegustiatavola.it/category/ricette/insalate-contorni/contorni/page/2/
- 87. Spaghetti alle vongole — https://bonviveur.com/es/recetas/lista/espaguetis/
- 88. Cannelloni di carne al sugo — https://www.buttalapasta.it/ricette/ricetta-cannelloni-di-carne/150138/
- 89. Lasagna classica al ragù — https://lasagnaalforno.com/
- 90. Pasta al tonno, olive e capperi — https://www.barilla.com/en-au/products/pasta/classic-blue-box/fusilli
- 91. Spezzatino di agnello con patate — https://eifukumovgjp.pro/one-pot-cucinare-in-una-sola-pentola-la-tendenza-che-arriva-dagli-usa-e-nata-in-italia/
- 92. Coniglio in umido con olive — https://www.innovazioneinpentola.it/ricetta-coniglio-umido-olive-gaeta/
- 93. Risotto con asparagi e limone — https://yummydiary.com/vegetarian-dinners-for-2/
- 94. Crema di zucca con crostini e semi — https://horecanews.it/zucca-in-cucina-scegliere-la-varieta-giusta-puo-cambiare-resa-e-food-cost
- 95. Tagliata di manzo con rucola e grana — https://www.ohdog.it/tagliata-manzo-rucola-grana/
- 96. Branzino al forno con finocchi — https://www.moovot.app/
- 97. Gamberi all'aglio e limone in padella — https://it-casa-venetia.web.app/ricette-di-cucina-facili.html
- 98. Hamburger di manzo fatti in casa — https://www.lacucinaimperfetta.com/ricette/secondi-piatti/carni-rosse/?lci_tag%5B%5D=ricette-veloci
- 99. Caprese con mozzarella e pomodori — https://centro-italia.de/gazzetta/tag/caprese-bruschetta/
- 100. Frittata di zucchine e menta — https://www.alcappero.it/it/guida-capperi-cucunci-ricette/frittata-di-zucchine-pate-di-capperi-e-menta/
- 101. Hummus di ceci con verdure croccanti — https://www.lavascappa.com/salse-per-natale/
- 102. Insalata di farro con verdure e feta — https://www.mulinovaldorcia.it/insalata-estiva-di-farro-perlato-con-zucchine-pomodorini-e-feta/
- 103. Carpaccio di manzo con rucola e grana — https://www.deabyday.tv/cucina-e-ricette/antipasti/article/6266/6-modi-per-fare-il-carpaccio.html
- 104. Uova ripiene al tonno — https://www.ricettacucina.com/topic/ricette-con-uova/page/2/
- 105. Involtini di melanzane con mozzarella e pomodoro — https://it.rapunzel.de/ricette.html
- 106. Broccoli saltati aglio e peperoncino — https://dev.cacook.net/id/recipe/tumis-brokoli-bawang-putih-dan-cabai-broccoli-saltati-aglio-e-peperoncino-98615
- 107. Spinaci saltati con aglio e limone — https://www.ilsaperedelgusto.it/ricette/spinaci-in-padella-con-aglio-e-limone/
- 108. Zucca al forno con rosmarino e paprika — https://www.ipermondo.it/food/la-buona-cucina/zucca-al-forno-rosmarino/
- 109. Insalata di finocchi, arance e olive — https://cookingexplore.com/fr/recette/insalata-di-arance-e-finocchi-salade-sicilienne-d-oranges-et-de-fenouil/
- 110. Patate schiacciate croccanti al forno — https://www.ketchup.it/?query-da90b624=9
- 111. Spaghetti cacio e pepe — https://teoskitchen.ro/2022/06/spaghetti-cacio-e-pepe.html
- 112. Risotto ai frutti di mare — https://demo.tagdiv.com/newspaper_cassio_lovo_pro/tdcpt_menu/risotto-ai-frutti-di-mare/
- 113. Tagliatelle ai funghi — https://primochef.it/come-cucinare-i-funghi/ricette/
- 114. Pasta fredda con tonno, pomodorini e olive — https://ricettalab.com/insalata-di-pasta-al-tonno/
- 115. Peperoni ripieni di carne e riso — https://www.sfizioso.it/peperoni-ripieni-di-carne-forno/
- 116. Bistecca alla griglia con burro alle erbe — https://worldsanimal.com/i-15-tipi-piu-importanti-di-tagli-di-bistecca-da-conoscere-e-come-servirli/
- 117. Merluzzo in padella con pomodorini e olive — https://ricettesquisite.com/merluzzo-pomodorini-siciliana/
- 118. Pizza margherita fatta in casa — https://www.atuttorisparmio.it/quanto-costa-pizza-fatta-in-casa-quattro-persone/
- 119. Torta al cioccolato fondente — https://theworldnewsreference.blogspot.com/2020/06/come-fare-torta-al-cioccolato.html
- 120. Focaccia genovese classica — https://gustoitalianojourney.com/focaccia-genovese/
- 121. Overnight oats con yogurt e frutti di bosco — https://www.ricettecongusto.it/dolci-e-dessert/tag/mirtilli.html
- 122. Porridge banana e cannella — https://www.cucinafacile.eu/ricette/porridge-cremoso-alla-banana/?doing_wp_cron=1784155501.5585598945617675781250
- 123. Biscotti con gocce di cioccolato — https://www.agrodolce.it/ricette/biscotti-con-gocce-di-cioccolato
- 124. Pesto di basilico — https://www.fooditalian.nl/en/prodotto/green-pesto/
- 125. Besciamella classica — https://www.ricetteincucina.it/bn/categorie/preparazioni-di-base/
- 126. Maionese fatta in casa — https://www.ricettacucina.com/come-fare-la-maionese-fatta-in-casa/
- 127. Straccetti di pollo alla paprika affumicata con patate dolci e salsa yogurt — https://korowod.com/high-protein-lunch-ideas-for-meal-prep/
- 128. Insalata tiepida di tacchino, quinoa, avocado e lime — https://www.penes.ro/reset-de-vara/
- 129. Tacchino alla senape e miele con broccoli e patate al forno — https://iamstarved.com/taco-pie/
- 130. Curry leggero di pollo e spinaci con riso basmati — https://juicymeatrecipes.com/savor-korean-bbq-meatballs/
- 131. Filetti di trota in padella con mandorle e fagiolini — https://downshiftology.com/recipes/rainbow-trout-almondine/
- 132. Sgombro al forno con pomodorini, olive e patate — https://www.dishella.com/easy-mediterranean-baked-mackerel/
- 133. Insalata di ceci, tonno, uova sode e cetrioli — https://ballesworld.blog/rezepte/rezepte-fuer-jeden-tag/abendessen/
- 134. Frittata proteica di albumi, ricotta e spinaci — 
- 135. Uova strapazzate cremose con cottage cheese e salmone affumicato — https://ketodishcraft.com/high-protein-dinner-ideas/
- 136. Lenticchie rosse in umido con uova in camicia e yogurt alle erbe — http://nonguiltypleasures.com/red-lentil-soup-harissa/?fbclid=IwAR1msY-Mz5KSxlyiBfS6tUks960hMyUy_5FEvHxLaxxhwjQiz2huG8Iw-zM
- 137. Bowl di tofu croccante, edamame e riso con salsa yogurt e arachidi — https://happydelicacy.com/nightmare-before-christmas-baby-shower-food-ideas/
- 138. Tempeh glassato alla soia e miele con broccoli e riso — https://foodrevolution.org/blog/what-is-tempeh
- 139. Chili di fagioli neri e mais con riso, yogurt e formaggio — https://quickyummyrecipes.com/recipes/southwest-spice-green-chile-bowl
- 140. Manzo magro saltato con peperoni, zenzero e riso — https://dishyden.com/recipes/48
- 141. Involtini di manzo e verdure con patate al rosmarino — https://bakeitwithlove.com/what-to-serve-with-crab-legs/
- 142. Bowl di skyr con frutti di bosco, granola proteica e semi di chia — https://nur-vegetarisch.de/Rezepte/beeren-skyr-bowl/
- 143. Frullato proteico banana, yogurt greco e cacao — https://son-sunny.com/vi/recipes/dish/uni-chocolate-banana-smoothie-with-greek-yogurt
- 144. Insalata di gamberi, mango, avocado e lime — https://www.fromachefskitchen.com/butter-lettuce-salad/
- 145. Merluzzo in crosta di erbe con purè di cavolfiore — https://mail.bro.com/recipes
- 146. Pasta di lenticchie con ricotta, pomodorini e basilico — https://flavoryn.com/healthy-cooking/easy-healthy-pasta-salad-recipes-high-protein-meal-prep/
- 147. Piadina integrale con tonno, mozzarella e rucola — https://food.bolt.eu/en/324-valletta/p/182968-sabatino-pizzeria/
- 148. Uova strapazzate con ricotta, spinaci e pane tostato — https://mjrecipe.com/creamy-ricotta-spinach-scramble-with-toasted-sourdough-recipe/
- 149. Pasta integrale con lenticchie rosse e pomodorini — https://mealsbynora.com/nutritious-lentil-pasta-dish/
- 150. Gnocchi con ragù veloce di tacchino e piselli — 
- 151. Straccetti di pollo al curry leggero con riso basmati — 
- 152. Platessa al limone e capperi con zucchine — https://www.womensweeklyfood.com.au/tag/quick-easy/page/26/?show=all
- 153. Insalata tiepida di ceci, tonno e feta — https://thetastevoyage.com/wprm_print/mediterranean-chickpea-tuna-salad-no-mayo-high-protein
- 154. Frittata proteica con fiocchi di latte, patate e peperoni — https://www.lafourchetteverte.fr/
- 155. Couscous con gamberi, zucchine e limone — https://www.fernandarecipe.com/couscous-with-zucchini-and-shrimp/
- 156. Polpette di tacchino e ricotta in sugo rapido — https://www.epicuricloud.com/recipe/our-favorite-turkey-ricotta-meatballs/
- 157. Tofu croccante alla soia e sesamo con broccoli e riso — https://skyfoody.com/tag/plantbased/
- 158. Salmone in padella con salsa yogurt alle erbe e patate — https://wehealth123.com/?s=%E5%8B%9E%E5%AE%AE%E7%A9%B4&type=All
- 159. Shakshuka con cannellini, peperoni e feta — https://lekkercookies.com/weise-bohnen-shakshuka-mit-feta/
- 160. Insalata di quinoa con ceci, feta e pomodorini — https://cookingwithfabian.com/olive-oil-cake/
- 161. Skyr bowl con frutti di bosco, avena e burro di arachidi — http://mallorythedietitian.com/skyr-bowl/
- 162. Curry di pollo al latte di cocco in pentola a pressione — https://bettesdiner.com/coconut-curry-chicken-with-jasmine-rice/
- 163. Pulled pork in pentola a pressione — https://prestigevacationrentals.com/blog/category/blog/page/3/
- 164. Fagioli borlotti secchi in pentola a pressione — https://www.riverford.co.uk/recipes/view/recipe/cooking-perfect-borlotti-beans
- 165. Brodo di pollo in pentola a pressione — https://recipes.scoolinary.com/fondo-claro-de-ave
- 166. Zuppa di lenticchie rosse e carote in pentola a pressione — https://womanandlifestyle.com/soup-recipes-under-200-calories/
- 167. Stinco di maiale alla birra in pentola a pressione — https://lefood.menu/recipes/rulka-v-pive-v-afganskom-kazane/
- 168. Orzotto ai funghi in pentola a pressione — https://www.ahjhome.com/recipes
- 169. Vellutata di carote e zenzero in pentola a pressione — https://thebusybaker.ca/category/holiday-recipes/
- 170. Guance di manzo al vino rosso in pentola a pressione — https://www.justgreatsteaks.com/beef-cheeks-recipe/
- 171. Crème caramel in pentola a pressione — https://blog.yemekbul.com/krem-karamel-tarifi/
- 172. Tempeh alle arachidi e lime con riso e broccoli — https://littlebitrecipes.com/30-minute-light-dinners/
- 173. Burger di lenticchie e noci con insalata croccante — https://ahealthguide.com/healthy-burger-recipes/
- 174. Shakshuka verde con spinaci, piselli e feta — https://smaker.pl/przepisy-sniadania/przepis-zielona-szakszuka-ze-szpinakiem-groszkiem-i-serem-feta,1913370,ola1984.html
- 175. Tofu strapazzato alla curcuma con verdure e pane tostato — https://rxnutritionlab.com/pcos-breakfast-ideas/
- 176. Bowl di quinoa, edamame, avocado e tahina al limone — https://www.vegparadise.com/easy-high-protein-vegan-meal-ideas/
- 177. Melanzane ripiene di ceci speziati e yogurt — https://re-cipe.com/recipe/21330f67-5477-4627-bba5-4d1ed52e206d-baked-stuffed-eggplant
- 178. Frittata al forno con ricotta, zucchine e menta — https://cantinamag.gr/recipe-type/tigani/page/30/
- 179. Seitan saltato con peperoni e salsa agrodolce — https://jamesstrange.com/stir-fry/
- 180. Polpette di ricotta e spinaci al sugo leggero — https://recipeseasys.com/spinach-and-ricotta-meatballs-the-best-comfort-food-twist/
- 181. Insalata tiepida di orzo, feta, pomodorini e olive — https://jackpotrecipes.co/mastering-the-mediterranean-orzo-salad/
- 182. Curry di batata, ceci e spinaci con riso basmati — https://modestoven.com/recipes/red-lentil-coconut-curry.html
- 183. Piadina integrale con hummus, falafel al forno e verdure — https://www.spar.at/mahlzeit/rezepte/beliebte-rezepte/vegetarisch/falafel
- 184. Ramen casalingo con maiale, uovo marinato e verdure — https://flux3-1.com/
- 185. Tacos di manzo speziato con salsa yogurt-lime e verdure croccanti — https://natashaskitchen.com/best-taco-recipes/
- 186. Burrito bowl con riso, fagioli neri, mais e guacamole leggero — https://miaeasycooking.com/focaccia/
- 187. Shakshuka con ceci, peperoni e feta — https://creamyplates.com/feta-chickpea-shakshuka/
- 188. Dahl di lenticchie rosse e latte di cocco con riso basmati — https://www.petitchef.es/articulos/5-recetas-para-planificar-la-semana-y-comer-bien-sin-caer-en-lo-de-siempre-aid-25117
- 189. Poke bowl con salmone crudo, riso sushi ed edamame — https://2jsushi.fr/notre-carte-2027/
- 190. Gyoza di maiale e cavolo con salsa soia-aceto — https://printablepro.net/dress-to-impress-top-valentines-day-outfit-ideas-for-2024-lace-top/
- 191. Pad thai con gamberi, tofu e arachidi — https://metromode.se/mat-och-dryck/pasta/
- 192. Bowl di yogurt greco con fragole, granola e semi — https://www.purnatur.eu/en/recipes-with-pur-natur/recipes-for-every-day/1307-yoghurt-bowl-strawberries
- 193. Uova strapazzate con fiocchi di latte, spinaci e pane integrale — https://www.solin.stream/recipes/519100/egg-white-and-spinach-scramble-with-cottage-cheese-and-tomatoes
- 194. Toast con ricotta, salmone affumicato e avocado — https://cookingwithfabian.com/smoked-salmon-avocado-toast/
- 195. Frullato proteico banana, yogurt e burro d'arachidi — https://theplantbasedschool.com/peanut-butter-banana-smoothie/
- 196. Egg muffins con spinaci, feta e pomodorini — https://thefoodishealthy.com/spinach-feta-egg-muffins/
- 197. Chia pudding proteico con yogurt greco e mango — https://www.yummymummykitchen.com/2024/04/mango-chia-pudding.html
- 198. Wrap da colazione con uova, fesa di tacchino e formaggio — https://piorliving.com/high-protein-low-calorie-breakfasts-youll-love/
- 199. French toast proteico alla cannella con frutti di bosco — https://www.hearttracker.app/recipes/cinnamon-french-toast
- 200. Involtini di fesa di tacchino con ricotta alle erbe e verdure — https://corporate.lundsandbyerlys.com/turkey-veggie-roll-ups/
- 201. Budino di ricotta e cacao con lamponi e nocciole — https://recepti.solutionpress.hr/recepti/cokoladni-mousse-s-grckim-jogurtom
- 202. Pane no-knead croccante in pentola — https://www.modernfarmhouseeats.com/easy-no-knead-crusty-bread/
- 203. Pasta fresca: tagliatelle, gnocchi e ravioli base — https://myloview.com/poster-pasta-grezza-fatta-in-casa-no-11090BD3
- 204. Tzatziki: salsa yogurt greco e cetriolo — https://justcookeasy.com/en/homemade-tzatziki-a-refreshing-greek-yogurt-sauce
- 205. Salsa tahina al limone — https://www.ambic.pl/sklep/
- 206. Chimichurri — https://nashdosug.blogspot.com/2015/05/chimichurri-sauce.html
- 207. Brodo di verdure di casa — https://mitonner.fr/recettes/bouillon-legumes-maison/
- 208. Brodo di pollo di casa — https://www.tastingtable.com/1398553/reason-save-roasted-chicken-stock/
- 209. Cipolle caramellate lente — https://recipeshub24.com/caramelized-onions/
- 210. Crocchette di patate e scamorza con maionese al limone — https://diethood.com/potato-croquettes/
- 211. Mini quiche ai porri e feta — https://honestcooking.com/winter-citrus-bundt-cake/
- 212. Polpettine di manzo speziate con yogurt alla menta — 
- 213. Gamberi croccanti in panko con salsa agrodolce piccante — 
- 214. Spiedini di pollo al limone e paprika con salsa allo yogurt — https://petitepanini.com/recipe/honey-mustard-grilled-chicken-breast/
- 215. Falafel alle erbe con tahina al limone — https://honestcooking.com/favorite-oreo-creations/
- 216. Hugo analcolico a sambuco, lime e menta — https://greensheep.at/
- 217. Spritz analcolico al chinotto, arancia e rosmarino — https://www.kochleicht.de/alkoholfreier-spritz/
- 218. Limonata allo zenzero e basilico — https://dishpulse.com/ginger-thyme-sparkling-lemonade-recipe/
- 219. Punch analcolico al melograno, arancia e spezie — https://freshcoasteats.com/blog/page/9/
- 220. Spaghetti alla Nerano con zucchine e provolone — https://www.ricetteregionali.net/ricette-regionali-campane-campania-primi-spaghetti-alla-nerano.html
- 221. Trofie al pesto di rucola e noci — https://bunnyswarmoven.net/walnut-arugula-pesto/comment-page-1/
- 222. Risotto pere e gorgonzola — https://www.ilclubdellericette.it/ricette/con/pere
- 223. Pasta e patate alla napoletana con provola — https://passportplate.com/fr/recipes/riz-gras/
- 224. Mezze maniche alla gricia — https://www.ricetteincucina.it/sr/ricetta/carbonara/
- 225. Linguine al limone e ricotta salata — https://delicemeal.com/lemon-ricotta-pasta/
- 226. Risotto barbabietola e caprino — https://theculinarycanvas.com/pages/beetroot-goat-cheese-risotto
- 227. Orecchiette broccoli, acciughe e pangrattato — https://www.zerozucchero.it/recipes/view/28
- 228. Gnocchi di ricotta con burro e salvia — https://recipe-deck.com/recipe/lemony-ricotta-gnocchi-with-brown-butter-sage
- 229. Risotto al nero di seppia — https://57hours.com/adventure/croatia-running-tour/
- 230. Pasta con crema di peperoni arrostiti e feta — https://thermokoch.de/en/pasta-with-roasted-red-pepper-feta-sauce/
- 231. Pasta al forno melanzane e scamorza affumicata — https://www.lespatesfraichesdephanie.com/gratin-de-pates-aubergine-et-scamorza-fumee-delicieuse-recette
- 232. Cosce di pollo al forno con limone e olive — https://colorful.eu.org/4444307965562772395/snl-season-1-cast-where-are-they-now.html
- 233. Involtini di pollo con speck e fontina — https://www.buonissimo.it/lericette/involtino-allo-speck-268118/amp/
- 234. Polpette di pollo e zucchine al limone — https://recipebyamelia.com/tag/meal-prep/
- 235. Scaloppine di tacchino al marsala e funghi — https://www.canadianliving.com/food/baking-and-desserts/article/mocha-chocolate-crackles-downloadable-labels
- 236. Braciole di manzo al sugo con pecorino — https://www.savoryexperiments.com/italian-beef-braciole-recipe/comment-page-3/
- 237. Spezzatino di tacchino con funghi e piselli — https://urbankitchenfinds.com/turkey-a-la-king-recipe/
- 238. Costolette di maiale alla senape e miele in padella — https://foxeslovelemons.com/honey-mustard-pork-chops/comment-page-1/
- 239. Filetto di maiale alle mele e cipolle rosse — 
- 240. Salsiccia al forno con patate e peperoni — https://eatpot.com/recipes/sheet-pan-sausage-peppers-and-potatoes/
- 241. Pollo alla birra in padella con cipolle — https://recetagallega.es/recomendacion/carne-guisada
- 242. Salmone in padella al miso e sesamo con riso — 
- 243. Tartare di salmone, avocado e lime — https://pichcik.pl/przepisy/tatar-z-lososia-z-awokado
- 244. Insalata tiepida di patate, salmone affumicato e yogurt all'aneto — https://www.chefit.app/recipes/potato-salad-with-hot-smoked-salmon
- 245. Orata in padella con pomodorini, capperi e olive — https://cookery-store.ca/blogs/newsletter/food-is-our-love
- 246. Branzino al sale con erbe e limone — https://theonionstate.com/recipes/branzino-in-salt-crust
- 247. Triglie alla livornese — https://cookingwithewa.com/en/recipe/baccala-alla-livornese
- 248. Polpo alla griglia con patate e paprika affumicata — https://www.elportdelaselva.cat/ca/turisme/on-menjar/restaurants/restaurant-del-monestir-sant-pere-de-rodes/
- 249. Calamari ripieni al sugo di pomodoro — https://trueitaliantable.co.uk/sarde-a-beccafico-sicilian-stuffed-sardines/
- 250. Cozze alla marinara con crostini — https://constantinospastabowls.com/menu
- 251. Pesce spada alla siciliana con pomodorini e olive — https://www.gzrecipes.com/nl/cucinoperpassione/zwaardvis-met-kersentomaten/
- 252. Zuppa di ceci e rosmarino con crostini all'aglio — https://www.giallozafferano.com/recipes/chickpea-soup.html
- 253. Fagioli all'uccelletto con polenta morbida — https://citigrove.com/mobile/meals/italian/breakfast
- 254. Insalata di lenticchie, feta, cetriolo e menta — https://gratefulgrazer.kit.com/posts/your-favorite-recipes-of-2025
- 255. Polpette di lenticchie al sugo di pomodoro — https://www.drveganrecipes.net/vegan-meatballs/
- 256. Torta salata ricotta e spinaci con pinoli — https://receptenpret.nl/spinazie-ricottataart-met-pijnboompitten/
- 257. Parmigiana di zucchine con mozzarella e basilico — https://gourli.com/zucchini-parmesan-97081/
- 258. Uova al curry con piselli e riso basmati — https://www.americastestkitchen.com/recipes/17089-egg-curry-with-tomato-coconut-milk-and-peas
- 259. Cavolfiore intero speziato con yogurt e tahina — https://www.biznad.org/roasted-cauliflower/
- 260. Farinata di ceci con cipolle e rosmarino — https://vkusnaya-kuhnya.com/italyanskaya-farinata-s-krasnym-lukom-i-rozmarinom/
- 261. Minestra di orzo, borlotti e cavolo nero — https://apertureoncourt.com/italian-barley-vegetable-soup-recipe-for-winter/
- 262. Manzo alla birra con cipolle in pentola a pressione — https://www.maisonvictor.fr/blogs/magazine/boeuf-braise-a-la-biere-brune-recette
- 263. Pollo al vino bianco e olive in pentola a pressione — https://justrecipes.net/de/rezepte/pollo-alla-cacciatora-bianco/
- 264. Lenticchie in umido con salsiccia in pentola a pressione — https://www.cucinabyelena.com/web-stories/italian-sausage-soup/
- 265. Zuppa di farro e borlotti in pentola a pressione — https://cookingismylife.com/tuscan-farro-soup/
- 266. Risotto salsiccia e zafferano in pentola a pressione — https://www.loghinobelfiore.it/risotto-con-porri-salamella-mantovana-e-zafferano/
- 267. Stufato di agnello con ceci e spezie in pentola a pressione — https://zazarecipes.com/category/lamb-recipes/
- 268. Vellutata di cavolfiore e porri in pentola a pressione — https://abeautifulmess.com/creamy-cauliflower-and-leek-soup/?ref=popsugar.com&=___psv__p_42859237__t_w_
- 269. Polenta cremosa con funghi e taleggio in pentola a pressione — https://yummybric.com/creamy-garlic-polenta-with-mushrooms/
- 270. Insalata di sgombro, cannellini e pomodorini post-turno — https://soulplates.app/
- 271. Pollo saltato al limone con zucchine e couscous post-turno — https://russleemerch.com/products/recipe-lemon-herb-chicken-couscous-skillet
- 272. Frittata di albumi con fesa di tacchino e formaggio spalmabile — https://soulspirehome.com/blog/diet-lunch-dash/
- 273. Gamberi saltati aglio e paprika con riso veloce post-turno — https://pinrezepte.de/einfaches-one-pan-garlic-shrimp-and-rice-rezept/
- 274. Insalata di pollo, avocado e yogurt alle erbe post-turno — https://slowcookersrecipes.com/avocado-chicken-salad/
- 275. Pasta di ceci con tonno, pomodorini e olive post-turno — https://www.srbija.one/pasta-salata-savrsen-letnji-recept/
- 276. Wrap di tacchino saltato, peperoni e salsa yogurt post-turno — https://primespatula.com/recipes/healthy-turkey-taco-wraps
- 277. Insalata di uova sode, tonno e skyr con cetrioli post-turno — https://savoro.do/dietas/deficit-calorico
- 278. Tofu saltato teriyaki con edamame post-turno — https://grilldrip.com/teriyaki-tofu-buddha-bowl-recipe/
- 279. Ricotta montata con pomodorini, basilico e pane tostato post-turno — https://shelfmoment.com/toast-topping-ideas/
- 280. Porridge salato con uovo in camicia e parmigiano — https://shebokusiyo.com/low-calorie-lunch-ideas/
- 281. Yogurt greco con pere, noci e miele — https://enmicocina.com/recetas/bowl-de-yogur-con-pera-y-nuez
- 282. Toast integrale con burro di arachidi, banana e cannella — https://cooksbloom.com/10-pre-gym-snack-ideas/
- 283. Smoothie verde mango, spinaci e yogurt greco — https://www.cookaifood.com/recipe/mango-spinach-smoothie
- 284. Uova alla coque con pane tostato e avocado — https://www.egginfo.co.uk/recipes/tom-daleys-boiled-egg-and-avocado-soldiers
- 285. Barrette avena, datteri e arachidi senza cottura — https://smishapp.com/en/recipes?tag=under-500&colectie=fara-zahar
- 286. Torta di carote e mandorle — https://www.sauton.it/category/ricette/colazione/page/2/
- 287. Crumble di mele e cannella — https://www.gotzeplus.com/blogs/news/apple-cinnamon-crumble
- 288. Salame di cioccolato con biscotti e nocciole — https://www.jvflex.com.br/?j=187105215
- 289. Torta di ricotta e limone senza base — https://drsambailey.com/members-area/recipes/lemon-ricotta-cake/
- 290. Pere cotte al vino rosso e spezie — https://coindessaveurs.com/poires-au-vin-rouge-epices/
- 291. Gelato alla banana e burro di arachidi — https://www.gutfriendlyswaps.com/
- 292. Biscotti avena e uvetta — https://humblerecipe.com/funfetti-cookies-recipe/
- 293. Bibimbap di manzo, verdure e uovo — https://realmefoods.com/bibimbap-recipe/
- 294. Pho di manzo veloce con erbe fresche — https://www.thebreslin.com/what-does-pho-taste-like/
- 295. Tom kha gai: zuppa di pollo, cocco e lime — https://foodsadventures.com/wprm_print/thai-tom-kha-gai-coconut-chicken-soup
- 296. Enchiladas di pollo e fagioli neri — https://www.oldelpaso.co.uk/recipes/easy-chicken-and-black-bean-enchiladas/d473b808-1116-4aba-8ec5-5a56bc74d7a9
- 297. Okonomiyaki cavolo e gamberi — https://arise-app.com/dish/Okonomiyaki-with-Shrimp-and-Potato-Salad
- 298. Katsudon: maiale impanato, uovo e riso — https://www.eatkoreanstyle.com/
- 299. Paella di pesce e verdure per amici — https://staging-test.surlatable.com/cooking-class/online-global-cuisine-paella-eastern-time/CFA-7618929
- 300. Polenta concia con funghi e salsiccia per amici — https://apertureoncourt.com/category/alpine/
- 301. Grigliata mista con chimichurri e patate per amici — https://www.privatechefinlisbon.com/
- 302. Fonduta valdostana con crostini e verdure per amici — https://seeat.ai/es/guide/cuisine/austrian-swiss/fondue
