// Ververst het blok met het MCA ontwerpsysteem in index.html.
// De spindeltool is één HTML-bestand zonder bouwstap; tokens en componenten staan daarom als kopie
// in het <style> blok, tussen de regels MCA-ONTWERPSYSTEEM:BEGIN en MCA-ONTWERPSYSTEEM:EINDE.
// Dit script zet daar de actuele versie neer. Pas het blok niet met de hand aan.
//
// Gebruik vanuit de map van de tool:  node tools/ontwerpsysteem.js [map van het ontwerpsysteem]
// Zonder argument zoekt het script de map "MCA ontwerpsysteem" naast de map van de tool. Die map
// bevat tokens.css en bundle.css van het MCA ontwerpsysteem.
//
// Aanpassingen ten opzichte van die twee bestanden:
// - de losse tekstklassen uit tokens.css (.h1, .label, .button ...) gaan eruit;
// - de font-face regels gaan eruit: ze wijzen naar bestanden die alleen in het artifact bestaan en
//   Fugue heeft een licentie (deze pagina is openbaar). De pagina gebruikt Fugue als het op het
//   apparaat staat, anders Outfit van Google Fonts.
const fs = require('fs'), path = require('path');
const DS = process.argv[2] || path.join(__dirname, '..', '..', 'MCA ontwerpsysteem');
const doel = path.join(__dirname, '..', 'index.html');
const BEGIN = '/* MCA-ONTWERPSYSTEEM:BEGIN', EINDE = '/* MCA-ONTWERPSYSTEEM:EINDE */';
if (!fs.existsSync(path.join(DS, 'tokens.css'))) { console.error('Geen tokens.css gevonden in ' + DS); process.exit(1); }

let tokens = fs.readFileSync(path.join(DS, 'tokens.css'), 'utf8').replace(/\r\n/g, '\n');
tokens = tokens.replace(/@font-face\s*\{[^}]*\}\s*/g, '');
tokens = tokens.replace(/^\.[a-z0-9-]+ \{[^}]*\}\s*/gm, '');
tokens = tokens.replace(':root, [data-theme="light"] {', ':root {');
if (/data-theme|_blob|@font-face/.test(tokens) || !/--motion:/.test(tokens)) throw new Error('tokens.css heeft een andere opbouw dan verwacht');
const bundle = fs.readFileSync(path.join(DS, 'bundle.css'), 'utf8').replace(/\r\n/g, '\n');
if (/<\/style/i.test(tokens + bundle)) throw new Error('het ontwerpsysteem bevat </style>');

const datum = new Date().toISOString().slice(0, 10);
const blok = `${BEGIN} (kopie van ${datum}, gezet door tools/ontwerpsysteem.js; niet met de hand aanpassen) */\n` +
  tokens.trim() + '\n' + bundle.trim() + '\n' + EINDE;

let html = fs.readFileSync(doel, 'utf8');
const nl = html.includes('\r\n') ? '\r\n' : '\n';
html = html.replace(/\r\n/g, '\n');
const a = html.indexOf(BEGIN), b = html.indexOf(EINDE);
if (a < 0 || b < a) throw new Error('De regels MCA-ONTWERPSYSTEEM:BEGIN en MCA-ONTWERPSYSTEEM:EINDE staan niet in index.html');
html = html.slice(0, a) + blok + html.slice(b + EINDE.length);
fs.writeFileSync(doel, html.replace(/\n/g, nl));
console.log(`MCA ontwerpsysteem ververst in index.html (${Math.round(blok.length / 1024)} kB)`);
