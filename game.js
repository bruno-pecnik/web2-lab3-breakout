// dohvaća canvas "igra" iz html-a
const canvas = document.getElementById("igra");
// vraća objekt s naredbama za crtanje
const ctx = canvas.getContext("2d");

// širina, visina i brzina pomicanja palice u px
const SIRINA_PALICE = 100;
const VISINA_PALICE = 15;
const BRZINA_PALICE = 7; // pomak palice u px po frameu dok je strelica stisnuta

// veličina loptice i početna brzina u px po frameu
const VELICINA_LOPTICE = 10;
const POCETNA_BRZINA = 4;

// broj redaka i stupaca cigli (5 * 10 = 50 cigli)
const BROJ_REDAKA = 5;
const BROJ_STUPACA = 10;

// ukupan broj cigli, kad se sve razbiju igrač je pobijedio
const BROJ_CIGLI = BROJ_REDAKA * BROJ_STUPACA;

// veličina cigle i razmaci između cigli u px
const SIRINA_CIGLE = 45; 
const VISINA_CIGLE = 20;
const RAZMAK_X = 30; // vodoravni razmak
const RAZMAK_Y = 15; // okomiti razmak
const ODMAK_LIJEVO = 40; // prazni prostor od lijevog ruba do prve cigle
const ODMAK_GORE = 60; // prazni prostor od vrha do prvog reda (iznad su bodovi)

// koliko se loptica ubrza i najveća dopuštena brzina
const UBRZANJE = 1.1;
const MAX_BRZINA = 8;

// boje redova odozgo prema dolje : smeđa, crvena, ružičasta, zelena, žuta
const BOJE_REDOVA = [
  "rgb(153, 51, 0)",
  "rgb(255, 0, 0)",
  "rgb(255, 153, 204)",
  "rgb(0, 255, 0)",
  "rgb(255, 255, 153)"
];

// stanje igre može biti "start", "igra", "kraj"
let stanje = "start";

// trenutni broj bodova, 1 razbijena cigla je 1 bod
let bodovi = 0;

// najbolji rezultat čitamo iz localStorage, ako ga još nema počinje od 0
let najbolji = Number(localStorage.getItem("najboljiRezultat")) || 0;

// poruka koja se ispisuje na kraju igre, "GAME OVER" ili "YOU WIN!"
let poruka = "";

// do prvog udarca u ciglu loptica ide konstantnom brzinom, nakon toga se ubrza
let prviUdarac = true;

// objekt palice koji pamti njezin položaj, počinje na sredini 40px iznad dna
const palica = {
  x: canvas.width / 2 - SIRINA_PALICE / 2,
  y: canvas.height - 40 // Y os raste prema dolje 
};

// objekt loptice, počinje na sredini palice odmah iznad nje
// dx i dy su pomak po x i y u svakom frameu
// jednaki pomak po x i y daje kut od 45 stupnjeva, a smjer lijevo ili desno je nasumičan
const loptica = {
  x: palica.x + SIRINA_PALICE / 2 - VELICINA_LOPTICE / 2, // na sredini palice
  y: palica.y - VELICINA_LOPTICE, // sjedi na vrhu palice
  dx: Math.random() < 0.5 ? -POCETNA_BRZINA : POCETNA_BRZINA, // nasumično lijevo ili desno
  dy: -POCETNA_BRZINA // minus jer loptica prvo ide prema gore
};

// lista svih cigli, svaka pamti svoj položaj, boju i je li cijela
const cigle = [];

// puni listu cigli, red po red i stupac po stupac
function napraviCigle() {
  for (let red = 0; red < BROJ_REDAKA; red++) {
    for (let stupac = 0; stupac < BROJ_STUPACA; stupac++) {
      cigle.push({
        x: ODMAK_LIJEVO + stupac * (SIRINA_CIGLE + RAZMAK_X),
        y: ODMAK_GORE + red * (VISINA_CIGLE + RAZMAK_Y),
        boja: BOJE_REDOVA[red],
        cijela: true
      });
    }
  }
}

// stvara cigle na početku
napraviCigle();

// zastavice koje pamte je li desna ili lijeva strelica na tipkovnici trenutno stisnuta
let lijevo = false;
let desno = false;

// crta pravokutnik s 3D efektom, svijetli gornji i lijevi rub, tamni donji i desni
// x, y = gornji lijevi kut
// w, h = širina i visina pravokutnika
function nacrtaj3D(x, y, w, h, boja) {
  // osnovni pravokutnik
  ctx.fillStyle = boja; // postavljamo boju olovke za pravokutnik
  ctx.fillRect(x, y, w, h); // nacrta pravokutnik ispunjen našom bojom

  // svijetli rub gore i lijevo 
  ctx.fillStyle = "rgba(255, 255, 255, 0.6)"; // postavljamo boju olovke za rub gore i lijevo 
  ctx.fillRect(x, y, w, 2); // gornja crta 
  ctx.fillRect(x, y, 2, h); // lijeva crta 

  // tamni rub dolje i desno 
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)"; // postavljamo boju olovke za rub dolje i desno
  ctx.fillRect(x, y + h - 2, w, 2); // donja crta 
  ctx.fillRect(x + w - 2, y, 2, h); // desna crta 
}

// crta sve cigle koje još nisu razbijene
function nacrtajCigle() {
  for (const cigla of cigle) {
    if (cigla.cijela) nacrtaj3D(cigla.x, cigla.y, SIRINA_CIGLE, VISINA_CIGLE, cigla.boja); // crta samo cijele cigle
  }
}

// ispisuje trenutne bodove gore lijevo i najbolji rezultat gore desno
function nacrtajBodove() {
  ctx.fillStyle = "white";
  ctx.font = "16px Helvetica, Verdana";
  ctx.textBaseline = "top"; // y je vrh teksta pa jetekst 20px od gornjeg ruba

  // trenutni bodovi, 20px od lijevog ruba
  ctx.textAlign = "left";
  ctx.fillText("Score: " + bodovi, 20, 20);

  // najbolji rezultat, 100px od desnog ruba
  ctx.textAlign = "right";
  ctx.fillText("Best: " + najbolji, canvas.width - 100, 20);
}

// crta početni ekran s naslovom BREAKOUT i uputama ispod njega
function nacrtajPocetniEkran() {
  // centar canvasa
  const sredinaX = canvas.width / 2;
  const sredinaY = canvas.height / 2;

  // bijeli tekst, vodoravno centriran
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic"; // slova iznad Y linije, kao u bilježnici

  // naslov BREAKOUT točno na sredini canvasa
  ctx.font = "bold 36px Helvetica, Verdana"; // font za naslov
  const visinaNaslova = ctx.measureText("BREAKOUT").actualBoundingBoxAscent; // mjerimo koliko su slova visoka
  const naslovY = sredinaY + visinaNaslova / 2; // Y linija pola visine ispod sredine, pa su slova centrirana
  ctx.fillText("BREAKOUT", sredinaX, naslovY); // napiše BREAKOUT na sredinu canvasa

  // pišemo uputu točno 10px ispod donjeg ruba slova naslova
  ctx.font = "bold italic 18px Helvetica, Verdana"; // font za uputu
  const visinaUpute = ctx.measureText("Press SPACE to begin").actualBoundingBoxAscent; // mjerimo visinu slova upute
  const uputaY = naslovY + 10 + visinaUpute; // 10px ispod naslova, plus visina upute jer slova idu prema gore
  ctx.fillText("Press SPACE to begin", sredinaX, uputaY); // napiše uputu ispod naslova
}

// ispisuje poruku kraja igre na sredinu canvasa, žuto, bold, veličine 40
function nacrtajKraj() {
  ctx.fillStyle = "yellow"; // žuta boja teksta
  ctx.font = "bold 40px Helvetica, Verdana";
  ctx.textAlign = "center"; // vodoravno centriranje
  ctx.textBaseline = "alphabetic"; // slova iznad Y linije

  // okomito centriranje
  const visina = ctx.measureText(poruka).actualBoundingBoxAscent; // visina slova poruke
  ctx.fillText(poruka, canvas.width / 2, canvas.height / 2 + visina / 2); // Y linija pola visine ispod sredine, pa je poruka točno na sredini
}

// pomiče palicu ovisno o stisnutim tipkama i ne pušta je izvan canvasa
function pomakniPalicu() {
  if (lijevo) palica.x -= BRZINA_PALICE; 
  if (desno) palica.x += BRZINA_PALICE;

  // ograničenje na lijevi i desni rub
  if (palica.x < 0) palica.x = 0; // ne preko lijevog ruba
  if (palica.x > canvas.width - SIRINA_PALICE) palica.x = canvas.width - SIRINA_PALICE; // ne preko desnog ruba
}

// provjerava je li loptica udarila u neku ciglu, uništava tu ciglu i odbija lopticu
function sudarSCiglama() {
  for (const cigla of cigle) {
    if (!cigla.cijela) continue; // razbijene preskačemo

    // preklapaju li se loptica i cigla
    const dodir =
      loptica.x + VELICINA_LOPTICE >= cigla.x && // nije lijevo od cigle
      loptica.x <= cigla.x + SIRINA_CIGLE && // nije desno od cigle
      loptica.y + VELICINA_LOPTICE >= cigla.y && // nije iznad cigle
      loptica.y <= cigla.y + VISINA_CIGLE; // nije ispod cigle

    if (!dodir) continue;

    cigla.cijela = false; // cigla nestaje

    bodovi++; // svaka razbijena cigla donosi 1 bod

    // ako je to novi najbolji rezultat, spremamo ga u localStorage
    if (bodovi > najbolji) {
      najbolji = bodovi;
      localStorage.setItem("najboljiRezultat", najbolji);
    }

    // sve cigle su razbijene, igrač je pobijedio
    if (bodovi === BROJ_CIGLI) {
      stanje = "kraj";
      poruka = "YOU WIN!";
    }

    // gdje je loptica bila u prošlom frameu prije udarca
    const prosliX = loptica.x - loptica.dx;
    const prosliY = loptica.y - loptica.dy;

    // je li prije bila ispod ili iznad cigle (onda je udarila gornju ili donju stranu)
    const biloVodoravnoPreklapanje =
      prosliX + VELICINA_LOPTICE > cigla.x && prosliX < cigla.x + SIRINA_CIGLE;
    // je li prije bila lijevo ili desno od cigle (onda je udarila bočnu stranu)
    const biloOkomitoPreklapanje =
      prosliY + VELICINA_LOPTICE > cigla.y && prosliY < cigla.y + VISINA_CIGLE;

    // minus okrene smjer, pa je dovoljno znati koju os okrećemo, ne točnu stranu
    if (biloVodoravnoPreklapanje) {
      loptica.dy = -loptica.dy; // udarila gornju ili donju stranu
    } else if (biloOkomitoPreklapanje) {
      loptica.dx = -loptica.dx; // udarila lijevu ili desnu stranu
    } else {
      // udarila u kut, okreće oba smjera pa se vraća natrag istim putem i ubrzava
      loptica.dx = -loptica.dx;
      loptica.dy = -loptica.dy;
      // ubrzava lopticu, ali samo dok ne dosegne najveću brzinu
      if (Math.abs(loptica.dx) < MAX_BRZINA) {
        loptica.dx *= UBRZANJE;
        loptica.dy *= UBRZANJE;
      }
    }

    // prvi udarac u neku ciglu, loptica se ubrza
    if (prviUdarac) {
      loptica.dx *= UBRZANJE;
      loptica.dy *= UBRZANJE;
      prviUdarac = false;
    }

    break; // u jednom frameu razbijamo najviše jednu ciglu
  }
}

// pomiče lopticu i odbija je od rubova i palice
function pomakniLopticu() {
  // pomak loptice za jedan korak u trenutnom smjeru
  loptica.x += loptica.dx;
  loptica.y += loptica.dy;

  // udarila lijevi zid, ide desno
  if (loptica.x <= 0) loptica.dx = Math.abs(loptica.dx); 

  // udarila desni zid, ide lijevo
  if (loptica.x + VELICINA_LOPTICE >= canvas.width) loptica.dx = -Math.abs(loptica.dx); 

  // udarila gornji rub, ide dolje
  if (loptica.y <= 0) loptica.dy = Math.abs(loptica.dy);

  // udarila palicu
  if (
    loptica.dy > 0 && // loptica ide prema dolje 
    loptica.y + VELICINA_LOPTICE >= palica.y && // dno loptice je došlo do vrha palice
    loptica.y <= palica.y + VISINA_PALICE && // loptica nije već prošla ispod palice
    loptica.x + VELICINA_LOPTICE >= palica.x && // loptica nije lijevo od palice
    loptica.x <= palica.x + SIRINA_PALICE // loptica nije desno od palice
  ) {
    loptica.dy = -loptica.dy; // loptica se okrene prema gore
    loptica.y = palica.y - VELICINA_LOPTICE; // postavimo ju na vrh palice da ne zapne u palici
  }

  // loptica je pala ispod donjeg ruba, kraj igre
  if (loptica.y > canvas.height) {
    stanje = "kraj";
    poruka = "GAME OVER";
  }
}

// glavna petlja igre, preglednik je poziva oko 60 puta u sekundi
function petlja() {
  // briše cijeli canvas da se ne vide tragovi prošlog framea
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // ovisno o stanju igre ...
  if (stanje === "start") {
    // prije starta prikazuje naslov i uputu
    nacrtajPocetniEkran();
    // bodovi i najbolji rezultat vidljivi i na početku
    nacrtajBodove();
  } else if (stanje === "igra") { 
    // računa novi položaj palice prema stisnutim tipkama
    pomakniPalicu();
    // crta palicu sa sjenčanjem, svijetlo sive boje
    nacrtaj3D(palica.x, palica.y, SIRINA_PALICE, VISINA_PALICE, "#ddd");
    // računa novi položaj loptice i provjerava sudare
    pomakniLopticu();
    // provjerava sudar loptice s ciglama
    sudarSCiglama();
    // crta lopticu sa sjenčanjem, bijele boje
    nacrtaj3D(loptica.x, loptica.y, VELICINA_LOPTICE, VELICINA_LOPTICE, "white");
    // crta cigle
    nacrtajCigle();
    // ispisuje bodove i najbolji rezultat
    nacrtajBodove();
  } else if (stanje === "kraj") {
    // na kraju ostavljamo vidljive cigle, palicu i bodove
    nacrtajCigle(); // cigle koje su ostale
    nacrtaj3D(palica.x, palica.y, SIRINA_PALICE, VISINA_PALICE, "#ddd"); // palica
    nacrtajBodove(); // konačni bodovi i najbolji rezultat
    // preko toga ispisuje "GAME OVER" ili "YOU WIN!"
    nacrtajKraj();
  }
  
  // kaže pregledniku da prije idućeg osvježavanja ekrana opet pozove ovu funkciju
  requestAnimationFrame(petlja);
}

// sluša pritisak tipke, space pokreće igru, strelice pomiču palicu
document.addEventListener("keydown", function (e) {
  if (e.code === "Space") {
    // ne daje da space skrola stranicu što mu je default ponašanje
    e.preventDefault();
    if (stanje === "start") stanje = "igra"; // s početnog ekrana prelazi u igru
  }
  if (e.code === "ArrowLeft") lijevo = true; // lijeva strelica stisnuta
  if (e.code === "ArrowRight") desno = true; // desna strelica stisnuta
});

// sluša puštanje tipke, palica staje kad se strelica pusti
document.addEventListener("keyup", function (e) {
  if (e.code === "ArrowLeft") lijevo = false; // lijeva strelica puštena
  if (e.code === "ArrowRight") desno = false; // desna strelica puštena
});

// prvi poziv petlje, nadalje se igra stalno iscrtava preko requestAnimationFrame(petlja)
petlja();