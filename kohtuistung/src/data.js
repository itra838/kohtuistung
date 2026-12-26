// Kohtuistungi kaardid ja ülesandepaketid.
// cat: m = möödunud aasta, u = uus aasta, s = südaöö, y = Ülemkohus (hullusaste 7–10), a = aukaart, e = erikaart.
// heat = hullusaste 1–10. Aukaartidel hullusastet ei kuvata.
// pq = erikaardi tekst kaardimängus (/kaardimang), kus igaühel oma telefoni pole.
// Iga kaardi ja ülesande vapikujund on failis kaardi_ikoonid.mjs.

export const CARDS = [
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
  { id: 39, cat: 'u', heat: 4, q: 'Kes jääb uuel aastal esimesena millegi keelatuga vahele?' },
  { id: 40, cat: 's', heat: 6, q: 'Kes jookseks kõige väiksema summa eest alasti ümber maja?' },
  { id: 41, cat: 'm', heat: 2, q: 'Kes vandus möödunud aastal kõige rohkem kordi, et ta enam kunagi ei joo?' },
  { id: 42, cat: 'y', heat: 8, q: 'Kes oleks kõige parem seksiõpetaja?' },
  { id: 43, cat: 'u', heat: 1, q: 'Kes teenib uuel aastal kõige rohkem raha?' },
  { id: 45, cat: 'm', heat: 2, q: 'Kellel oli möödunud aastal kõige piinlikum ekraaniaeg?' },
  { id: 46, cat: 'm', heat: 5, q: 'Kes oli möödunud aastal kõige suurem simp ehk kelgunöör?' },
  { id: 47, cat: 'u', heat: 2, q: 'Kes teeb endale uuel aastal kõige halvema tätoveeringu?' },
  { id: 48, cat: 'm', heat: 1, q: 'Kes jäi möödunud aastal kõige rohkem hiljaks?' },
  { id: 49, cat: 's', heat: 2, q: 'Kellest ei tohi mitte mingil juhul saada diktaatorit?' },
  { id: 50, cat: 'm', heat: 6, q: 'Kellel oli möödunud aastal tõenäoliselt kõige hullem kohting, millest ta pole kellelegi rääkinud?' },
  { id: 51, cat: 'u', heat: 3, q: 'Kes kolib uuel aastal kellegagi kokku kõige kiiremini pärast tutvumist?' },
  { id: 55, cat: 'm', heat: 3, q: 'Kelle möödunud aasta Spotify kokkuvõte oli kõige piinlikum?' },
  { id: 56, cat: 'u', heat: 1, q: 'Kes vahetab uuel aastal esimesena tööd?' },
  { id: 57, cat: 'm', heat: 3, q: 'Kes tegi möödunud aastal kõige hullema impulsiivse otsuse?' },
  { id: 59, cat: 'y', heat: 8, q: 'Kes väärib voodis näitlemise eest Oscarit?' },
  { id: 62, cat: 'y', heat: 7, q: 'Kes elas möödunud aastal kõige pühamat elu?' },
  { id: 63, cat: 'u', heat: 4, q: 'Kes paneb uuel aastal toime kõige hullema tembu?' },
  { id: 65, cat: 'y', heat: 9, q: 'Kes meie seast on salaja (õigetes tingimustes) räigelt freaky?' },
  { id: 68, cat: 'u', heat: 1, q: 'Kes murrab uuel aastal oma uusaastalubaduse esimesena?' },
  { id: 69, cat: 'm', heat: 5, q: 'Kes nägi möödunud aastal punaseid lippe kõige sagedamini rohelistena?' },
  { id: 70, cat: 's', heat: 6, q: 'Kes näeb täna kõige seksikam välja?' },
  { id: 71, cat: 'y', heat: 9, q: 'Kellel on kõige kõrgem libiido?' },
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
  // aukaardid
  { id: 1, cat: 'a', heat: 1, q: 'Kes üllatas sind möödunud aastal heas mõttes kõige rohkem?' },
  { id: 44, cat: 'a', heat: 1, q: 'Kes teeb oma kallimale kõige romantilisemaid žeste?' },
  { id: 53, cat: 'a', heat: 1, q: 'Sul on pöörane reisiplaan. Kes tuleb esimese kutse peale ilma detaile küsimata meeleldi kaasa?' },
  { id: 54, cat: 'a', heat: 1, q: 'Kellel siit seltskonnast laseksid sa ennast avalikult esindada?' },
  { id: 61, cat: 'a', heat: 1, q: 'Kes tegi möödunud aastal kõige vägevama tagasituleku?' },
  { id: 64, cat: 'a', heat: 1, q: 'Keda siit seltskonnast usaldaksid sa oma eluga?' },
  { id: 72, cat: 'a', heat: 1, q: 'Kes on see, ilma kelleta ükski pidu päriselt käima ei lähe?' },
  { id: 90, cat: 'a', heat: 1, q: 'Kellele helistaksid kell 3 öösel, kui oled hädas?' },
  { id: 91, cat: 'a', heat: 1, q: 'Kes oskab kõige paremini halva päeva heaks muuta?' },
  { id: 92, cat: 'a', heat: 1, q: 'Kes on möödunud aastaga inimesena kõige rohkem kasvanud?' },
  { id: 93, cat: 'a', heat: 1, q: 'Kes kuulab kõige paremini, kui sul on midagi südamel?' },
  { id: 94, cat: 'a', heat: 1, q: 'Kelle naer on selles seltskonnas kõige nakkavam?' },
  { id: 95, cat: 'a', heat: 1, q: 'Kes märkab esimesena, kui kellelgi on halb olla?' },
  { id: 96, cat: 'a', heat: 1, q: 'Kellelt oled sa möödunud aastal kõige rohkem õppinud?' },
  { id: 97, cat: 'a', heat: 1, q: 'Kes viib uuel aastal oma unistuse kõige tõenäolisemalt ellu?' },
  { id: 98, cat: 'a', heat: 1, q: 'Kes on igas seltskonnas täpselt sama ehe inimene?' },
  { id: 99, cat: 'a', heat: 1, q: 'Kelle kallistus on kõige parem?' },
  // erikaardid
  { id: 12, cat: 'e', heat: 3, kind: 'judge', title: 'Kohtuniku otsus', q: 'Sel kaardil hääletust ei toimu. Kohtunik valib süüdistatava üksi ja põhjendab oma valikut valjult.', pq: 'Tõmba kohe uus küsimuskaart. Seekord näpuga ei näidata: kohtunik valib süüdistatava üksi ja põhjendab oma valikut valjult.' },
  { id: 25, cat: 'e', heat: 3, kind: 'accomplice', title: 'Kaasosaline', q: 'Süüdistatav valib endale kaasosalise. Nad annavad ütluse koos ja teevad ka ülesande koos.', pq: 'Tõmba kohe uus küsimuskaart. Süüdistatav valib endale kaasosalise. Nad annavad ütluse koos ja teevad ka ülesande koos.' },
  { id: 38, cat: 'e', heat: 4, kind: 'cross', title: 'Ristküsitlus', q: 'Viimati süüdi mõistetud mängija valib ühe mängija ja esitab talle ühe küsimuse. Vastus peab olema aus.', pq: 'Viimati süüdi mõistetud mängija valib ühe mängija ja esitab talle ühe küsimuse. Vastus peab olema aus. Kui süüdlast veel pole, küsib kohtunik.' },
  { id: 52, cat: 'e', heat: 3, kind: 'reverse', title: 'Tagurpidi kohus', q: 'Sel kaardil saab süüdistatavaks see, kes saab kõige vähem hääli.', pq: 'Tõmba kohe uus küsimuskaart. Süüdistatavaks saab see, kelle peale näidatakse kõige vähem. Viigi korral valib kohtunik.' },
  { id: 87, cat: 'e', heat: 3, kind: 'custom', title: 'Kohtuniku küsimus', q: 'Kohtunik kirjutab oma telefonis küsimuse. Kõik hääletavad nagu tavaliselt.', pq: 'Kohtunik mõtleb ise küsimuse ja esitab selle valjult. Edasi käib kõik nagu tavaliselt.' },
  { id: 67, cat: 'e', heat: 6, kind: 'confession', title: 'Ühine tunnistus', st: 'Möödunud aastal suudlesin ma kedagi, kes on praegu siin ruumis.', q: 'Kõik vastavad salaja jah või ei. Äpp näitab ainult jah-vastuste arvu. Seejärel hääletate, kes kõige tõenäolisemalt jah vastas.', ask: 'Kes vastas kõige tõenäolisemalt jah?', pq: 'Kõik sulgevad silmad. Kes vastab jah, tõstab käe. Kohtunik ütleb ainult käte arvu. Siis näitavad teised näpuga, kes kõige tõenäolisemalt jah vastas.' },
  { id: 88, cat: 'e', heat: 2, kind: 'confession', title: 'Ühine tunnistus', st: 'Olen kunagi unustanud kellegi siinoleva sünnipäeva.', q: 'Kõik vastavad salaja jah või ei. Äpp näitab ainult jah-vastuste arvu. Seejärel hääletate, kes kõige tõenäolisemalt jah vastas.', ask: 'Kes vastas kõige tõenäolisemalt jah?', pq: 'Kõik sulgevad silmad. Kes vastab jah, tõstab käe. Kohtunik ütleb ainult käte arvu. Siis näitavad teised näpuga, kes kõige tõenäolisemalt jah vastas.' },
  { id: 89, cat: 'e', heat: 4, kind: 'confession', title: 'Ühine tunnistus', st: 'Olen kunagi teeselnud haigust, et peolt ära jääda.', q: 'Kõik vastavad salaja jah või ei. Äpp näitab ainult jah-vastuste arvu. Seejärel hääletate, kes kõige tõenäolisemalt jah vastas.', ask: 'Kes vastas kõige tõenäolisemalt jah?', pq: 'Kõik sulgevad silmad. Kes vastab jah, tõstab käe. Kohtunik ütleb ainult käte arvu. Siis näitavad teised näpuga, kes kõige tõenäolisemalt jah vastas.' },
];

export const CAT_NAMES = { m: 'Möödunud aasta', u: 'Uus aasta', s: 'Südaöö', y: 'Ülemkohus', a: 'Aukaart', e: 'Erikaart' };

export const HEAT_LEVELS = [
  { to: 3, name: 'Perekohvik', note: 'Süütud ja soojad küsimused.' },
  { to: 6, name: 'Sõpradega', note: 'Piinlik, aga mõnus.' },
  { to: 8, name: 'Julge', note: 'Ülemkohtu kaardid tulevad mängu.' },
  { to: 10, name: 'Piirideta', note: 'Kõik kaardid.' },
];

// Ülesanded ei jäta jälge: ei sõnumeid, postitusi, kõnesid, joomist ega midagi, mis jääks pildile või kehale.
export const PACKAGES = [
  {
    key: 'drama', name: 'Draamakool', theme: 'Teater, pisarad ja suured žestid.',
    list: [
      'Pea oma süüdimõistmise puhul Oscari tänukõne, mis lõpeb pisaratega.',
      'Esita oma süüteo kohta 30-sekundiline ooperiaaria.',
      'Kommenteeri järgmise kaardi lõpuni teiste käitumist nagu loodusdokumentaali jutustaja.',
      'Sisene ruumi kolm korda: õudusfilmi, romantilise komöödia ja märulifilmi tegelasena.',
      'Mängi 30 sekundit seebiooperit, kus saad teada, et kohtunik on su ammu kadunud kaksik.',
      'Kujuta pantomiimis, kuidas su möödunud aasta läks. Teised arvavad, mis juhtus.',
      'Pea 30-sekundiline leinakõne toiduainele, mis su külmkapis halvaks läks.',
      'Loe järgmine kaart ette ooperihäälega.',
      'Mängi 20 sekundit inimest, kes näeb elus esimest korda külmkappi.',
      'Esita pisarsilmil vabandus asja eest, mille teised sinu eest välja mõtlevad.',
      'Oled järgmise kaardi lõpuni kohtu butler ja kõnetad kõiki „teie kõrgeausus“.',
      'Kujuta ühe liigutuse ja lausega kolme mängijat. Teised arvavad, kes on kes.',
    ],
    hard: [
      'Esita 60-sekundiline monoloog kohtusaali toolina, mis on näinud liiga palju.',
      'Ole kahe järgmise kaardi lõpuni seebiooperi kurikael: iga lause lõpeb dramaatilise pausi ja pilguga kaamerasse.',
      'Lavasta 45 sekundiga oma möödunud aasta suurim apsakas. Teised mängijad on sinu näitlejad.',
      'Pea kohtunikule 45-sekundiline kosjakõne, mis sisaldab vähemalt ühte põlvitamist.',
      'Improviseeri viiele mängijale, kelle valib kohtunik, ühe rea pikkune luuletus tema kõige kahtlasemast omadusest.',
      'Ole kahe järgmise kaardi lõpuni erakorraliste uudiste ankur ja kuuluta iga tulemus välja täie dramaatikaga.',
    ],
  },
  {
    key: 'rahvus', name: 'Rahvuslik kohus', theme: 'Ilmateade, murrakud, regilaul ja Eesti Laul.',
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
      'Esita 20 sekundit Eesti Laulu võidulugu, mille sõnad mõtled ise välja.',
      'Räägi 30 sekundit oma süüteost nagu vanaema, kes on selle üle väga uhke.',
      'Anna 20-sekundiline „Aktuaalse kaamera“ ülevaade sellest, mis selles toas viimase tunni jooksul juhtus.',
    ],
    hard: [
      'Laula 30 sekundit regilaulu oma kõige piinlikumast hetkest ja tantsi samal ajal.',
      'Pea 60-sekundiline uusaastakõne, mis koosneb ainult lubadustest, mida sa kunagi ei pea.',
      'Anna murrakus ilmateade, kus iga mängija on üks Eesti piirkond, ja anna igaühele isiklik prognoos.',
      'Müü telepoe stiilis 60 sekundit iseennast, koos kõigi puuduste ja „tasuta kingitusega“.',
      'Kõnni ruumis ringi nagu turist, kes on esimest korda Eestis, ja kommenteeri valjult kõike, mida näed.',
      'Tõlgi kuni järgmise kaardi lõpuni kohtuniku iga lause võimalikult vanamoodsasse eesti keelde.',
    ],
  },
  {
    key: 'keha', name: 'Füüsiline kohus', theme: 'Liikumine, poosid ja kehakeel.',
    list: [
      'Kõnni ruum läbi nagu supermodell, kelle kontsad just murdusid.',
      'Ole järgmise kaardi lõpuni ausammas. Kui keegi su naerma ajab, kordub ülesanne.',
      'Tantsi 20 sekundit robotitantsu ilma muusikata ja täie tõsidusega.',
      'Kirjuta puusadega õhku oma nimi. Teised peavad selle ära lugema.',
      'Seisa järgmise kaardi lõpuni ühel jalal.',
      'Tee 10 kükki ja ütle iga kükiga ühe mängija nimi ning tema kõige kahtlasem omadus.',
      'Näita ilma sõnadeta, kuidas sa möödunud aasta kõige hullemalt peolt koju jõudsid.',
      'Ole järgmise kaardi lõpuni ruumi ainus kelner ja täida teiste soove.',
      'Kõnni aegluubis üle ruumi nagu filmikangelane, kelle selja taga toimub plahvatus.',
      'Kommenteeri järgmise kaardi lõpuni valjult kohtuniku iga liigutust nagu spordikommentaator.',
      'Matki 20 sekundit üht looma. Teised arvavad, mis loom see on.',
      'Hoia 20 sekundit planki, samal ajal kui teised esitavad sulle küsimusi.',
    ],
    hard: [
      'Ole kahe järgmise kaardi lõpuni ausammas. Kui keegi su naerma ajab, kordub ülesanne.',
      'Tee 20 kükki ja ütle iga kükiga üks asi, mida sa möödunud aastal kahetsed.',
      'Esita 45-sekundiline tantsusoolo laulule, mille valivad teised.',
      'Kanna kuni järgmise kaardi lõpuni süles patja ja kohtle seda nagu oma vastsündinud last.',
      'Kõnni modellikõnnakus kolm korda üle ruumi, iga kord emotsiooniga, mille ütlevad teised.',
      'Seisa kuni järgmise kaardi lõpuni ühel jalal, käed taeva poole, ja vasta kõigile ainult lauldes.',
    ],
  },
  {
    key: 'seltskond', name: 'Seltskonnakohus', theme: 'Ülesanded koos teistega ja üksteise tundmaõppimine.',
    list: [
      'Vali mängija, keda tunned kõige vähem, ja leidke 60 sekundiga kolm ühist asja.',
      'Juhata 30 sekundit rahvatantsu. Kõik tantsivad kaasa.',
      'Pane kõik mängijad 30 sekundiga sünnipäevade järjekorda ritta, ilma et keegi räägiks.',
      'Tee kolmele mängijale, keda sa täna veel kiitnud pole, üks siiras kompliment.',
      'Alusta lugu ühe lausega. Iga mängija lisab ringiga ühe lause ja sina lõpetad.',
      'Lavasta kõigiga elav pilt teemal, mille ütleb kohtunik. Kõik tarduvad 10 sekundiks.',
      'Õpeta kõigile 30 sekundiga oma salajane käepigistus.',
      'Vali laul, mida kõik teavad, ja juhata ühislaulu üks salm.',
      'Küsi paremalt naabrilt üks küsimus, mida keegi pole talle varem esitanud, ja kuulake vastus ära.',
      'Räägi 30 sekundiga oma aasta parimast hetkest. Seejärel ütleb iga mängija ühe sõnaga, mis talle sellest meelde jäi.',
      'Jaga kõik 20 sekundiga paaridesse. Paarilised kirjeldavad teineteist ühe sõnaga.',
      'Juhata seltskond 30 sekundiks mediteerima ja too nad siis dramaatiliselt tagasi.',
    ],
    hard: [
      'Juhata 60-sekundiline aeroobikatund. Kõik teevad kaasa.',
      'Ütle igale mängijale 10 sekundiga, miks ta on sulle tähtis.',
      'Korralda 60-sekundiline viktoriin enda kohta. Kes kõige rohkem õigesti vastab, annab sulle hüüdnime järgmise kaardi lõpuni.',
      'Lavasta kõigiga 60-sekundiline seebiooper, kus igaühel on üks lause.',
      'Ole järgmise kaardi lõpuni seltskonna kiitja: pärast iga kõnelejat ütle valjult, mis tal hästi läks.',
      'Dirigeeri 45 sekundit orkestrit, kus iga mängija teeb ühte häält.',
    ],
  },
  { key: 'sega', name: 'Segakohus', theme: 'Ülesanded kõigist neljast paketist läbisegi.', list: [], hard: [] },
];

// ---------- mängu plaan liugurite järgi ----------
const MODS = ['judge', 'accomplice', 'reverse'];          // muudavad ühe küsimuse reegleid
export const cardMinutes = n => 2 + 0.05 * Math.max(1, n); // üks kohtuasi koos hääletuse, ütluse, žürii ja ülesandega
export const HONOR_MIN = 1;                                 // aukaart on kiirem

const regularPool = maxHeat => CARDS.filter(c => !c.kind && c.cat !== 'a' && c.heat <= maxHeat);
const honorPool = () => CARDS.filter(c => c.cat === 'a');
function specialPool(maxHeat, n) {
  const out = [];
  for (const c of CARDS.filter(c => c.kind)) {
    if (c.kind === 'reverse' && (n < 3 || n > 8)) continue; // suures seltskonnas läheks see loosimiseks
    if (c.kind === 'confession') { if (c.heat <= maxHeat) out.push(c); continue; }
    out.push(c);
    if (c.kind !== 'reverse') out.push(c); // üldised erikaardid võivad pikas mängus tulla kaks korda
  }
  return out;
}

// Mitu kaarti mahub valitud aega ja palju neid tegelikult on.
export function planGame(maxHeat, minutes, n) {
  maxHeat = Math.max(1, Math.min(10, Math.round(maxHeat)));
  const R = cardMinutes(n);
  const A = regularPool(maxHeat).length, H = honorPool().length, S = specialPool(maxHeat, n).length;
  let cards = Math.max(6, Math.round(minutes / ((3 * R + HONOR_MIN) / 4)));
  for (; cards > 4; cards--) {
    const honor = Math.min(H, Math.round(cards / 4));
    const special = Math.min(S, Math.floor(cards / 6));
    const regular = cards - honor - special; // muutvad erikaardid kasutavad tavalise kaardi küsimust
    if (regular + special <= A) {
      const mins = Math.round(((regular + special) * R + honor * HONOR_MIN) / 5) * 5;
      return { cards, honor, special, regular, minutes: mins, maxHeat, short: cards < Math.round(minutes / ((3 * R + HONOR_MIN) / 4)) };
    }
  }
  return { cards: 4, honor: 1, special: 0, regular: 3, minutes: 10, maxHeat, short: true };
}

// Kaardipakk: kirjed { id } või { id, q } (muutva erikaardi küsimus).
export function buildDeck(rand = Math.random, maxHeat = 6, minutes = 90, n = 6) {
  const plan = planGame(maxHeat, minutes, n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // 1. tavalised kaardid: ühtlane valik üle hullusastmete, nii et kõige julgemad on sees
  const spec = shuffle(specialPool(plan.maxHeat, n)).slice(0, plan.special);
  const pool = shuffle(regularPool(plan.maxHeat)).sort((a, b) => a.heat - b.heat);
  let chosen;
  const need = Math.min(pool.length, plan.regular + spec.filter(c => MODS.includes(c.kind)).length);
  if (need >= pool.length) chosen = pool.slice();
  else {
    const idx = new Set();
    for (let k = 0; k < need; k++) idx.add(Math.round(k * (pool.length - 1) / Math.max(1, need - 1)));
    for (let k = 0; idx.size < need; k++) if (!idx.has(k)) idx.add(k);
    chosen = [...idx].map(i => pool[i]);
  }
  // 2. järjestus pingekõvera järgi: algab rahulikult, tõuseb lainetena ja lõpeb rahulikult
  const L = chosen.length, top = Math.max(...chosen.map(c => c.heat));
  const seq = [];
  let left = chosen.slice();
  for (let i = 0; i < L; i++) {
    const t = L > 1 ? i / (L - 1) : 0;
    let target = 1 + (top - 1) * Math.min(1, 0.15 + 0.95 * t) + 1.6 * Math.sin(i * 2 * Math.PI / 7);
    if (i < 3) target = Math.min(target, 3);
    if (t > 0.9) target = Math.min(target, 3);
    const prev = seq[seq.length - 1];
    let cands = left;
    if (prev && prev.heat >= 7) { const calm = left.filter(c => c.heat <= 5); if (calm.length) cands = calm; }
    if (!prev || prev.heat < 7) { // ära jäta kõiki julgeid lõppu
      const hot = left.filter(c => c.heat >= 7);
      if (hot.length && hot.length * 2 >= L - i - 2 && t <= 0.9) cands = hot;
    }
    const pick = cands.slice().sort((a, b) => Math.abs(a.heat - target) - Math.abs(b.heat - target) + (rand() - 0.5) * 1.5)[0];
    left.splice(left.indexOf(pick), 1);
    seq.push(pick);
  }
  // 3. aukaardid: umbes iga 3–4 kaardi järel, eelistatult kohe pärast kõrget kaarti
  const honors = shuffle(honorPool()).slice(0, plan.honor);
  const hot = Math.max(5, top - 2);
  const after = new Set();
  for (let j = 0; j < honors.length; j++) {
    let p = Math.round((j + 1) * L / (honors.length + 1)) - 1;
    if (seq[p + 1] && seq[p + 1].heat >= hot && !after.has(p + 1) && p + 1 < L - 1) p++; // kiitus kohe pärast kõrget kaarti
    while (after.has(p) && p < L - 2) p++;
    after.add(Math.max(0, p));
  }
  const out = [];
  seq.forEach((c, i) => { out.push({ id: c.id, heat: c.heat }); if (after.has(i) && honors.length) out.push({ id: honors.pop().id, heat: 0 }); });
  while (honors.length) out.splice(Math.max(1, out.length - 1), 0, { id: honors.pop().id, heat: 0 });
  // 4. erikaardid ühtlaselt üle mängu, mitte esimese kolme seas ega kahte järjest
  const k = spec.length;
  for (let j = 0; j < k; j++) {
    const c = spec[j];
    const T = out.length;
    let p = Math.round((j + 1) * T / (k + 1));
    p = Math.max(3, Math.min(T - 1, p));
    // leia lähim tavaline kaart (muutev erikaart võtab selle küsimuse) või koht, mille naabrid pole erikaardid
    const isReg = e => e && !e.special && e.heat > 0;
    if (MODS.includes(c.kind)) {
      let q = p;
      for (let d = 0; d < T; d++) { if (isReg(out[p + d]) && !out[p + d - 1]?.special && !out[p + d + 1]?.special) { q = p + d; break; } if (isReg(out[p - d]) && p - d >= 3 && !out[p - d - 1]?.special && !out[p - d + 1]?.special) { q = p - d; break; } }
      if (!isReg(out[q])) continue;
      out[q] = { id: c.id, q: out[q].id, heat: out[q].heat, special: true };
    } else {
      while (p < T && (out[p - 1]?.special || out[p]?.special)) p++;
      out.splice(p, 0, { id: c.id, heat: c.heat, special: true });
    }
  }
  return { deck: out.map(e => (e.q ? { id: e.id, q: e.q } : { id: e.id })), plan: { ...plan, cards: out.length } };
}
