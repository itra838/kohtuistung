// Kohtuistungi kaardid ja karistuspaketid.
// id = kaardi number algses pakis, cat: m = möödunud aasta, u = uus aasta, s = südaöö (tänane õhtu ja seltskond),
// y = Ülemkohus (hullusaste 7–10), e = erikaart. heat = hullusaste 1–10.

export const CARDS = [
  { id: 1, cat: 'm', heat: 1, q: 'Kes üllatas möödunud aastal kõiki kõige rohkem?' },
  { id: 2, cat: 'u', heat: 1, q: 'Kes kaotab uuel aastal esimesena oma telefoni?' },
  { id: 3, cat: 's', heat: 5, q: 'Kes on selles ruumis kõige parem suudleja?' },
  { id: 4, cat: 'm', heat: 2, q: 'Kellel oli möödunud aastal kõige jubedam pohmell?' },
  { id: 5, cat: 'm', heat: 4, q: 'Kes peeretas möödunud aastal kõige piinlikumal hetkel valjusti?' },
  { id: 6, cat: 'u', heat: 2, q: 'Kes kihlub uuel aastal esimesena?' },
  { id: 7, cat: 'm', heat: 1, q: 'Kes spämmis möödunud aastal grupivestlust kõige rohkem?' },
  { id: 8, cat: 's', heat: 4, q: 'Kes flirtis möödunud aastal kõige rohkem?' },
  { id: 9, cat: 'u', heat: 3, q: 'Kes visatakse uuel aastal esimesena baarist välja?' },
  { id: 10, cat: 'm', heat: 4, q: 'Kes nuttis möödunud aastal kõige rumalama asja pärast?' },
  { id: 11, cat: 'm', heat: 2, q: 'Kes kukkus möödunud aastal kõige piinlikumalt avalikus kohas pikali?' },
  { id: 12, cat: 'e', heat: 3, kind: 'judge', title: 'Kohtunik otsustab', q: 'Järgmisel kaardil hääletust ei toimu. Erapooletu kohtunik valib süüdlase üksi ja põhjendab oma valikut.' },
  { id: 13, cat: 'u', heat: 3, q: 'Kes saab uuel aastal võõrastelt kõige rohkem DM-e?' },
  { id: 14, cat: 's', heat: 3, q: 'Kes on hetkel kõige purjus?' },
  { id: 15, cat: 'm', heat: 5, q: 'Kes tegi möödunud aastal kõige hullema asja, millest tema vanemad kunagi teada ei saa?' },
  { id: 16, cat: 'y', heat: 8, q: 'Kes oleks kõige parem pornonäitleja?' },
  { id: 17, cat: 's', heat: 1, q: 'Kellel on kõige müstilisem muusikamaitse?' },
  { id: 18, cat: 'm', heat: 3, q: 'Kes tekitas möödunud aastal kõige rohkem draamat?' },
  { id: 19, cat: 'y', heat: 7, q: 'Kes teeniks uuel aastal OnlyFansiga kõige rohkem raha?' },
  { id: 20, cat: 'u', heat: 2, q: 'Kes saadab uuel aastal esimesena kogemata ülemusele sõnumi, mis oli mõeldud kellelegi teisele?' },
  { id: 21, cat: 'y', heat: 7, q: 'Kellel oli möödunud aastal kõige tegusam armuelu?' },
  { id: 22, cat: 'm', heat: 1, q: 'Kes lubas möödunud aastal kõige rohkem trenni teha ja käis seal kõige vähem?' },
  { id: 23, cat: 's', heat: 3, q: 'Kes oleks Las Vegase nädalavahetuseks kõige parem (ja kõige ohtlikum) kaaslane?' },
  { id: 24, cat: 'u', heat: 4, q: 'Kes läheb uuel aastal esimesena oma exiga tagasi kokku?' },
  { id: 25, cat: 'e', heat: 3, kind: 'accomplice', title: 'Kaasosaline', q: 'Järgmise kaardi süüdlane valib endale kaasosalise, kes kannab karistuse koos temaga.' },
  { id: 26, cat: 'm', heat: 3, q: 'Kelle möödunud aastast saaks kõige parema tõsielusaate?' },
  { id: 27, cat: 'm', heat: 2, q: 'Kes kurtis möödunud aastal kõige rohkem kõige üle?' },
  { id: 28, cat: 'u', heat: 1, q: 'Kes kolib uuel aastal esimesena teise linna või välismaale?' },
  { id: 29, cat: 's', heat: 5, q: 'Kellel on kõige metsikum minevik, millest me midagi ei tea?' },
  { id: 30, cat: 'm', heat: 4, q: 'Kes stalkis möödunud aastal kõige rohkem oma exi sotsiaalmeediat?' },
  { id: 31, cat: 'u', heat: 3, q: 'Kes satub uuel aastal esimesena politseiga vestlema?' },
  { id: 32, cat: 'y', heat: 9, q: 'Kes nägi möödunud aastal kõige kuumemat unenägu kellestki, kes on praegu siin ruumis?' },
  { id: 33, cat: 'm', heat: 1, q: 'Kes raiskas möödunud aastal kõige rohkem raha mõttetute asjade peale?' },
  { id: 34, cat: 's', heat: 1, q: 'Kes jääb täna esimesena magama?' },
  { id: 35, cat: 'u', heat: 2, q: 'Kes saab uuel aastal esimesena lapsevanemaks?' },
  { id: 36, cat: 'y', heat: 7, q: 'Kelle pildigalerii vajab kõige rohkem salakausta?' },
  { id: 37, cat: 'm', heat: 4, q: 'Kes käis möödunud aastal kõige kahtlasematel kohtingutel?' },
  { id: 38, cat: 'e', heat: 4, kind: 'cross', title: 'Ristküsitlus', q: 'Eelmise kaardi süüdlane valib ühe mängija ja esitab talle ühe küsimuse. Vastus peab olema aus.' },
  { id: 39, cat: 'u', heat: 4, q: 'Kes jääb uuel aastal esimesena millegi keelatuga vahele?' },
  { id: 40, cat: 's', heat: 6, q: 'Kes jookseks kõige väiksema summa eest alasti ümber maja?' },
  { id: 41, cat: 'm', heat: 2, q: 'Kes vandus möödunud aastal kõige rohkem kordi, et ta enam kunagi ei joo?' },
  { id: 42, cat: 'y', heat: 8, q: 'Kes oleks kõige parem seksiõpetaja?' },
  { id: 43, cat: 'u', heat: 1, q: 'Kes teenib uuel aastal kõige rohkem raha?' },
  { id: 44, cat: 's', heat: 2, q: 'Kes teeb uuel aastal kõige romantilisema žesti?' },
  { id: 45, cat: 'm', heat: 2, q: 'Kellel oli möödunud aastal kõige piinlikum ekraaniaeg?' },
  { id: 46, cat: 'm', heat: 5, q: 'Kes oli möödunud aastal kõige suurem simp ehk kelgunöör?' },
  { id: 47, cat: 'u', heat: 2, q: 'Kes teeb endale uuel aastal kõige halvema tätoveeringu?' },
  { id: 48, cat: 'm', heat: 1, q: 'Kes jäi möödunud aastal kõige rohkem hiljaks?' },
  { id: 49, cat: 's', heat: 2, q: 'Kellest ei tohi mitte mingil juhul saada diktaatorit?' },
  { id: 50, cat: 'm', heat: 6, q: 'Kellel oli möödunud aastal tõenäoliselt kõige hullem kohting, millest ta pole kellelegi rääkinud?' },
  { id: 51, cat: 'u', heat: 3, q: 'Kes kolib uuel aastal kellegagi kokku kõige kiiremini pärast tutvumist?' },
  { id: 52, cat: 'e', heat: 3, kind: 'reverse', title: 'Tagurpidi kohus', q: 'Järgmisel kaardil mõistetakse süüdi see, kes saab kõige vähem hääli.' },
  { id: 53, cat: 's', heat: 1, q: 'Sul on pöörane reisiplaan. Kes tuleb esimese kutse peale ilma detaile küsimata meeleldi kaasa?' },
  { id: 54, cat: 's', heat: 1, q: 'Kellel siit seltskonnast laseksid sa ennast avalikult esindada?' },
  { id: 55, cat: 'm', heat: 3, q: 'Kelle möödunud aasta Spotify kokkuvõte oli kõige piinlikum?' },
  { id: 56, cat: 'u', heat: 1, q: 'Kes vahetab uuel aastal esimesena tööd?' },
  { id: 57, cat: 'm', heat: 3, q: 'Kes tegi möödunud aastal kõige hullema impulsiivse otsuse?' },
  { id: 58, cat: 's', heat: 6, q: 'Kelle brauseri ajalugu vajab kõige kiiremini kustutamist?' },
  { id: 59, cat: 'y', heat: 8, q: 'Kes väärib voodis näitlemise eest Oscarit?' },
  { id: 60, cat: 's', heat: 2, q: 'Kes on selles ruumis kõige salapärasem tegelane?' },
  { id: 61, cat: 'm', heat: 2, q: 'Kellel oli möödunud aastal kõige suurem comeback?' },
  { id: 62, cat: 'y', heat: 7, q: 'Kes elas möödunud aastal kõige pühamat elu?' },
  { id: 63, cat: 'u', heat: 4, q: 'Kes paneb uuel aastal toime kõige hullema tembu?' },
  { id: 64, cat: 's', heat: 1, q: 'Keda siit seltskonnast usaldaksid sa oma eluga?' },
  { id: 65, cat: 'y', heat: 9, q: 'Kes meie seast on salaja (õigetes tingimustes) räigelt freaky?' },
  { id: 66, cat: 'm', heat: 2, q: 'Kes murdis möödunud aastal tõenäoliselt oma uusaastalubaduse kõige kiiremini?' },
  { id: 67, cat: 'e', heat: 6, kind: 'confession', title: 'Ühine tunnistus', q: 'Kõik vastavad anonüümselt väitele „Möödunud aastal suudlesin ma kedagi, kes on praegu siin ruumis.“ Äpp näitab ainult jah-vastuste arvu. Seejärel hääletavad kõik, kes kõige tõenäolisemalt jah vastas.', ask: 'Kes vastas kõige tõenäolisemalt jah?' },
  { id: 68, cat: 'u', heat: 1, q: 'Kes murrab uuel aastal oma uusaastalubaduse esimesena?' },
  { id: 69, cat: 'm', heat: 5, q: 'Kes nägi möödunud aastal punaseid lippe kõige sagedamini rohelistena?' },
  { id: 70, cat: 's', heat: 6, q: 'Kes näeb täna kõige seksikam välja?' },
  { id: 71, cat: 'y', heat: 9, q: 'Kellel on kõige kõrgem libiido?' },
  { id: 72, cat: 'm', heat: 2, q: 'Kes oli möödunud aastal see, ilma kelleta ükski pidu päriselt käima ei läinud?' },
  { id: 73, cat: 'm', heat: 3, q: 'Kes jättis möödunud aastal pidudele kõige rohkem asju maha: telefoni, jope või mälu?' },
  { id: 74, cat: 'm', heat: 2, q: 'Kes lõpetas möödunud aastal kõige rohkem pidusid kebabiputka järjekorras?' },
  { id: 75, cat: 'm', heat: 5, q: 'Kes armus möödunud aastal kõige rohkem kordi „seekord päriselt“?' },
  { id: 76, cat: 'u', heat: 2, q: 'Kes alustab uuel aastal esimesena podcasti, mille ainus kuulaja on tema ema?' },
  { id: 77, cat: 'u', heat: 3, q: 'Kes saab uuel aastal esimesena kirja inkassolt?' },
  { id: 78, cat: 'u', heat: 4, q: 'Kes jookseb uuel aastal esimesena saunast alasti lumme ja jääb naabritele vahele?' },
  { id: 79, cat: 's', heat: 2, q: 'Kes oleks zombiapokalüpsise esimene ohver, sest läks tagasi telefonilaadijat otsima?' },
  { id: 80, cat: 's', heat: 1, q: 'Kes peaks üksi Eesti metsas kõige kauem vastu ilma poe ja WiFita?' },
  { id: 81, cat: 's', heat: 2, q: 'Kellele ei tohiks mitte mingil juhul lapsi hoida anda, isegi mitte üheks tunniks?' },
  { id: 82, cat: 's', heat: 3, q: 'Kes on kõige tõenäolisemalt salaagent, sest keegi ei tea, millega ta tööl päriselt tegeleb?' },
  { id: 83, cat: 's', heat: 5, q: 'Kelle suust tuleb pärast kolmandat jooki kõige rohkem tõtt, mida keegi kuulda ei tahtnud?' },
  { id: 84, cat: 'y', heat: 7, q: 'Kes teeniks strippariõhtul kõige rohkem jootraha?' },
  { id: 85, cat: 'y', heat: 8, q: 'Kellega siit ruumist läheksid sa üksikule saarele, kui tagasipiletit ei antaks?' },
  { id: 86, cat: 'y', heat: 7, q: 'Kes on salaja kõige rohkem kellegi pärast patja nutnud, aga väidab, et tal on kõik hästi?' },
];

export const CAT_NAMES = { m: 'Möödunud aasta', u: 'Uus aasta', s: 'Südaöö', y: 'Ülemkohus', e: 'Erikaart' };

export const INTERROGATION = 'Ülekuulamine: vasta ausalt jah või ei – kas see küsimus käib sinu kohta? Seejärel põhjenda oma vastust vähemalt 30 sekundit. Kohtunik võib esitada ühe lisaküsimuse.';

export const PACKAGES = [
  {
    key: 'drama', name: 'Draamakool', theme: 'Teater, pisarad ja suured žestid.',
    list: [
      'Pea oma süüdimõistmise puhul Oscari tänukõne, mis lõpeb pisaratega.',
      'Loe oma viimane saadetud sõnum ette nagu Shakespeare\'i tragöödia kulminatsiooni.',
      'Kommenteeri järgmise kaardi lõpuni teiste käitumist nagu loodusdokumentaali jutustaja.',
      'Sisene ruumi kolm korda: õudusfilmi, romantilise komöödia ja märulifilmi tegelasena.',
      'Mängi 30 sekundit seebiooperit, kus saad teada, et kohtunik on su ammu kadunud kaksik.',
      'Kujuta pantomiimis, kuidas su möödunud aasta läks. Teised peavad ära arvama, mis juhtus.',
      'Pea 30-sekundiline leinakõne toiduainele, mis su külmkapis halvaks läks.',
      'Loe järgmine kaart ette ooperihäälega.',
      'Mängi 20 sekundit inimest, kes näeb elus esimest korda külmkappi.',
      'Esita pisarsilmil vabandus asja eest, mille teised sinu eest välja mõtlevad.',
    ],
    hard: [
      "Esita 60-sekundiline monoloog kohtusaali toolina, mis on näinud liiga palju.",
      "Ole kuni järgmise kaardi lõpuni seebiooperi kurikael: iga lause lõpeb dramaatilise pausi ja pilguga kaamerasse.",
      "Lavasta 45 sekundiga oma möödunud aasta suurim apsakas. Teised mängijad on sinu näitlejad.",
      "Pea kohtunikule 45-sekundiline kosjakõne, mis sisaldab vähemalt ühte põlvitamist.",
      "Laula oma viimane saadetud sõnum ette ooperiaariana.",
      "Improviseeri igale mängijale ühe rea pikkune luuletus tema kõige kahtlasemast omadusest."
    ],
  },
  {
    key: 'rahvus', name: 'Rahvuslik kohus', theme: 'Ilmateade, murrakud, regilaul ja saun.',
    list: [
      'Anna homse päeva pohmelliilma prognoos nagu teleuudiste ilmateadustaja.',
      'Loe oma kuriteost erakorraline uudis nagu uudisteankur, kes ei suuda naeru tagasi hoida.',
      'Kaitse ennast 30 sekundit saare või lõunaeesti murrakus.',
      'Müü üht ruumis olevat eset nagu telepoe müüja, koos hüüatusega „Aga see pole veel kõik!“',
      'Laula regilaulu oma süüdimõistmisest. Teised kordavad iga rida.',
      'Pea 30-sekundiline uusaastakõne, mis käsitleb ainult sinu möödunud aasta vigu.',
      'Nimeta 30 sekundiga 10 Eesti kohanime nii, et iga järgmine algab eelmise viimase tähega.',
      'Tutvusta oma vasakut naabrit nagu Eesti Laulu finalisti.',
      'Kirjelda sauna kui ülimat luksustoodet 1990. aastate telereklaami stiilis.',
      'Tantsi 20 sekundit oma versiooni rahvatantsust ja anna sellele nimi.',
    ],
    hard: [
      "Laula 30 sekundit regilaulu oma kõige piinlikumast hetkest ja tantsi samal ajal.",
      "Pea 60-sekundiline uusaastakõne, mis koosneb ainult lubadustest, mida sa kunagi ei pea.",
      "Anna murrakus ilmateade, kus iga mängija on üks Eesti piirkond, ja anna igaühele isiklik prognoos.",
      "Müü telepoe stiilis 60 sekundit iseennast, koos kõigi puuduste ja „tasuta kingitusega“.",
      "Kõnni ruumis ringi nagu turist, kes on esimest korda Eestis, ja kommenteeri valjult kõike, mida näed.",
      "Tõlgi kuni järgmise kaardi lõpuni kohtuniku iga lause võimalikult vanamoodsasse eesti keelde."
    ],
  },
  {
    key: 'keha', name: 'Füüsiline kohus', theme: 'Liikumine, poosid ja kehakeel.',
    list: [
      'Kõnni ruum läbi nagu supermodell, kelle kontsad just murdusid.',
      'Ole järgmise kaardi lõpuni ausammas. Kui keegi su naerma ajab, kordub karistus.',
      'Tantsi 20 sekundit robotitantsu ilma muusikata ja täie tõsidusega.',
      'Kirjuta puusadega õhku oma nimi. Teised peavad selle ära lugema.',
      'Seisa järgmise kaardi lõpuni ühel jalal.',
      'Tee 10 kükki ja ütle iga kükiga ühe mängija nimi ning tema kõige kahtlasem omadus.',
      'Näita ilma sõnadeta, kuidas sa möödunud aasta kõige hullemalt peolt koju jõudsid.',
      'Ole järgmise kaardi lõpuni ruumi ainus kelner ja täida teiste soove.',
      'Kõnni aegluubis üle ruumi nagu filmikangelane, kelle selja taga toimub plahvatus.',
      'Kommenteeri järgmise kaardi lõpuni valjult kohtuniku iga liigutust nagu spordikommentaator.',
    ],
    hard: [
      "Ole kahe järgmise kaardi lõpuni ausammas. Kui keegi su naerma ajab, kordub karistus.",
      "Tee 20 kükki ja ütle iga kükiga üks asi, mida sa möödunud aastal kahetsed.",
      "Esita 45-sekundiline tantsusoolo laulule, mille valivad teised.",
      "Kanna kuni järgmise kaardi lõpuni süles patja ja kohtle seda nagu oma vastsündinud last.",
      "Kõnni modellikõnnakus kolm korda üle ruumi, iga kord emotsiooniga, mille ütlevad teised.",
      "Seisa kuni järgmise kaardi lõpuni ühel jalal, käed taeva poole, ja vasta kõigile ainult lauldes."
    ],
  },
  {
    key: 'digi', name: 'Digikohus', theme: 'Telefon, otsinguajalugu ja sõnumid.',
    list: [
      'Loe ette oma telefoni viimane otsing.',
      'Näita kõigile oma ekraanipiltide kausta viimast viit pilti.',
      'Vasak naaber valib emoji, mille saadad inimesele, kellega viimati kirjutasid.',
      'Pane 10 minutiks profiilipildiks pilt, mille teised valivad.',
      'Helista emale või sõbrale ja küsi valjuhääldiga, mis oli tema arvates su möödunud aasta suurim apsakas.',
      'Näita oma Spotify kõige kuulatumat artisti ja põhjenda seda.',
      'Teised valivad tähe. Saada esimesele selle tähega algavale kontaktile sõnum „Mõtlesin just sinu peale 🙂“.',
      'Postita story, mille teksti kirjutab kohtunik. Selle võib 15 minuti pärast kustutada.',
      'Loe ette oma märkmerakenduse viimane märge.',
      'Anna telefon 30 sekundiks paremale naabrile, kes tohib vaadata ainult galeriid.',
    ],
    hard: [
      "Anna telefon 60 sekundiks paremale naabrile, kes tohib vaadata galeriid ja viimaseid otsinguid.",
      "Loe ette oma viimased viis otsingut.",
      "Saada teiste valitud kontaktile häälsõnum, milles laulad 10 sekundit uusaastatervitust.",
      "Postita story teksti ja pildiga, mille valivad teised. Selle võib 30 minuti pärast kustutada.",
      "Pane 30 minutiks profiilipildiks teiste valitud pilt ja olekuks lause, mille kirjutab kohtunik.",
      "Teised valivad ühe sinu vestluse. Loe sealt ette oma viimased kolm saadetud sõnumit."
    ],
  },
  { key: 'sega', name: 'Segakohus', theme: 'Karistused kõigist neljast paketist läbisegi.', list: [], hard: [] },
];

// Pingekõveraga pakk: tõuseb lainetena, kaks 7+ kaarti ei tule kunagi järjest,
// pärast 7+ kaarti tuleb vähemalt kaks kaarti astmega kuni 4, erikaartide vahel vähemalt 8 kaarti.
// Mängu pikkus. Lühem mäng jätab välja kõik hullusastmega 1 kaardid ja viis juhuslikku hullusastmega 2 kaarti.
export const LENGTHS = [
  { key: 'full', name: 'Täismäng', minutes: 1.5 },
  { key: 'short', name: 'Lühem mäng', minutes: 1.5 }
];
export const SHORT_KEEP_2 = 14;
export function deckSize(key) {
  return key === 'short' ? CARDS.filter(c => c.kind || c.heat >= 3).length + SHORT_KEEP_2 : CARDS.length;
}

function shortPool(rand) {
  const twos = CARDS.filter(c => !c.kind && c.heat === 2).map(c => [rand(), c]).sort((a, b) => a[0] - b[0]).slice(0, SHORT_KEEP_2).map(x => x[1]);
  return CARDS.filter(c => c.kind || c.heat >= 3).concat(twos);
}

export function buildDeck(rand = Math.random, length = 'full') {
  for (let attempt = 0; attempt < 400; attempt++) {
    const deck = tryDeck(rand, length === 'short' ? shortPool(rand) : CARDS.slice());
    if (deck) return deck;
  }
  return CARDS.map(c => c.id); // varuvariant, ei tohiks kunagi juhtuda (testis 0 korda)
}

function tryDeck(rand, pool) {
  const N = pool.length;
  const out = [];
  let lastHigh = -9, lastSpecial = -9;
  for (let i = 0; i < N; i++) {
    const remaining = N - i;
    const highLeft = pool.filter(c => c.heat >= 7).length;
    const specLeft = pool.filter(c => c.kind).length;
    const lowLeft = pool.filter(c => !c.kind && c.heat <= 4).length;
    const afterHigh = i - lastHigh < 3;
    const ok = c => {
      if (i < 15 && c.heat > 5) return false;
      if (c.heat >= 7 && i - lastHigh < 3) return false;
      if (c.heat > 4 && i - lastHigh < 3) return false;
      if (c.kind && i - lastSpecial < 8) return false;
      if (i === N - 1 && c.heat > 3) return false;
      if (c.kind && i < 4) return false;
      return true;
    };
    let cands = pool.filter(ok);
    if (!cands.length) return null;
    // hoia kergeid kaarte varuks: iga raske kaardi järel on vaja kahte kerget
    const lowScarce = !afterHigh && i >= 15 && lowLeft <= highLeft * 2 + 2;
    if (lowScarce && cands.some(c => c.kind || c.heat > 4)) cands = cands.filter(c => c.kind || c.heat > 4);
    // kui kuumi või erikaarte on jäänud palju, eelista neid, et need ära mahuksid
    const mustHigh = highLeft > 0 && highLeft * 3 >= remaining - 8 && cands.some(c => c.heat >= 7);
    const mustSpec = specLeft > 0 && specLeft * 8 >= remaining - 6 && cands.some(c => c.kind);
    if (mustHigh) cands = cands.filter(c => c.heat >= 7);
    else if (mustSpec) cands = cands.filter(c => c.kind);
    else {
      const t = i / (N - 1);
      const target = Math.max(1, Math.min(9, 1.5 + 5 * t + 2.2 * Math.sin(i * 2 * Math.PI / 9)));
      cands.sort((a, b) => Math.abs(a.heat - target) - Math.abs(b.heat - target) + (rand() - 0.5) * 2.5);
      cands = cands.slice(0, 4);
    }
    const pick = cands[Math.floor(rand() * cands.length)];
    pool.splice(pool.indexOf(pick), 1);
    out.push(pick.id);
    if (pick.heat >= 7) lastHigh = i;
    if (pick.kind) lastSpecial = i;
  }
  return out;
}
