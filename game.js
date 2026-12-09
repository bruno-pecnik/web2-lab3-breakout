// dohvaća canvas "igra" iz html-a
const canvas = document.getElementById("igra");
// vraća objekt s naredbama za crtanje
const ctx = canvas.getContext("2d");

// širina, visina i brzina pomicanja palice u px
const SIRINA_PALICE = 100;
const VISINA_PALICE = 15;
const BRZINA_PALICE = 7; // pomak palice u px po frameu dok je strelica stisnuta

// stanje igre može biti "start", "igra", "kraj"
let stanje = "start";

// objekt palice koji pamti njezin položaj, počinje na sredini 40px iznad dna
const palica = {
  x: canvas.width / 2 - SIRINA_PALICE / 2,
  y: canvas.height - 40 // Y os raste prema dolje 
};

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

// pomiče palicu ovisno o stisnutim tipkama i ne pušta je izvan canvasa
function pomakniPalicu() {
  if (lijevo) palica.x -= BRZINA_PALICE; 
  if (desno) palica.x += BRZINA_PALICE;

  // ograničenje na lijevi i desni rub
  if (palica.x < 0) palica.x = 0; // ne preko lijevog ruba
  if (palica.x > canvas.width - SIRINA_PALICE) palica.x = canvas.width - SIRINA_PALICE; // ne preko desnog ruba
}

// glavna petlja igre, preglednik je poziva oko 60 puta u sekundi
function petlja() {
  // briše cijeli canvas da se ne vide tragovi prošlog framea
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // ovisno o stanju igre ...
  if (stanje === "start") {
    // prije starta prikazuje samo naslov i uputu
    nacrtajPocetniEkran();
  } else if (stanje === "igra") { 
    // računa novi položaj palice prema stisnutim tipkama
    pomakniPalicu();
    // crta palicu sa sjenčanjem, svijetlo sive boje
    nacrtaj3D(palica.x, palica.y, SIRINA_PALICE, VISINA_PALICE, "#ddd");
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