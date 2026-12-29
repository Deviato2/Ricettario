# Chef in Tasca

App Android personale, **offline**, con **124 ricette** italiane e la funzione
**Svuota-frigo**: inserisci gli ingredienti che hai in frigo (anche quelli in
scadenza) e l'app ti propone le ricette che puoi fare, ordinate da quelle
fattibili subito a quelle a cui manca poco.

Nata dallo Spazio Muse "Il nostro ricettario": le ricette sono le stesse
(tutte approvate dall'utente), incorporate nell'app, nessun server.

## Funzioni

- **Home con foto** appetitose su ogni card, ricerca per nome o ingrediente
- **Categorie**: antipasti, primi, secondi, contorni, dolci, piatti unici
- **Filtro** approvate / da approvare
- **Scheda ricetta** con foto grande, **dosi scalabili** cambiando il numero
  di persone, checklist ingredienti, **lista della spesa copiabile**
- **Pizza in teglia** in una sola scheda con selettore di condimento
  (Margherita, Marinara, Napoli, Tonno e cipolla, Diavola, Capricciosa,
  Quattro formaggi, Ortolana, Prosciutto e funghi, Salsiccia e friarielli,
  Patate e rosmarino): impasto unico, cambiano solo gli ingredienti del
  condimento, anche in checklist e lista della spesa. Impasto no-knead
  senza olio (farina forte 500 g, acqua 375 ml, lievito secco 3 g oppure
  fresco 7 g, sale 10 g; circa 888 g per 1 teglia grande) con
  **calcolatore staglio**: lato × lato ÷ 2 = grammi di impasto per teglia
  (+50-100 g per farla più alta), con ingredienti proporzionati per teglia
- **Modalità cucina** passo-passo con timer per i passi che lo prevedono
- **Note personali**, pulsante **"L'ho fatta!"** e **approvazione** delle
  ricette, salvati sul telefono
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
   approvazioni, conteggi e lista svuota-frigo restano sul telefono.

Ogni push su `main` compila automaticamente un nuovo APK con GitHub Actions
e aggiorna la release `apk-latest`.

## Note tecniche

- App **Capacitor** (come Outfit Creator): interfaccia web in `www/`
  (`index.html` + `recipes.js` con le 124 ricette + `images.js` e le parti
  `images-1.js`…`images-4.js` con le foto incorporate in base64, così
  funziona tutto offline; le foto sono divise in più file perché un unico
  file da ~12 MB era troppo grande da pubblicare sul repository).
- Il progetto Android viene generato in CI con `npx cap add android` e
  personalizzato da `scripts/patch-android.js` (icona, splash, firma,
  versione). `scripts/check.js` verifica prima della build che le ricette
  siano tutte presenti e che ogni scheda abbia una foto.
- **Firma provvisoria**: la prima versione è firmata con una chiave
  provvisoria stabile tra le build (`keystore/ricettario.p12.b64`), così gli
  aggiornamenti si installano sopra senza disinstallare. Quando si decide la
  chiave definitiva, va spostata nei GitHub Secrets e rimossa dal repository.
- Le foto sono **specifiche per ciascuna ricetta** (una per scheda, 124 in
  tutto, mappate per id ricetta in `www/images-1.js`…`www/images-4.js`
  (con crediti e `imageForRecipe` in `www/images.js`), incorporate in base64
  720×480 così l'app resta offline). La pizza (id 118, "Pizza in teglia")
  ha una foto di pizza rettangolare in teglia. Crediti/fonti in fondo.

## Crediti foto

Una foto per ciascuna delle 124 ricette, scelta per rappresentare quel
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
