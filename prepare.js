// Veb fayllarni www/ papkasiga ko'chiradi (APK ichiga ketadigan nusxa)
const fs = require('fs'), path = require('path');
const EXT = ['.html', '.webmanifest', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico', '.css', '.woff', '.woff2', '.mp4', '.json'];
const SKIP = ['package.json', 'package-lock.json', 'capacitor.config.json'];
if (!fs.existsSync('index.html')) { console.error('index.html topilmadi (repo ildizida bo\'lishi kerak)'); process.exit(1); }
fs.rmSync('www', { recursive: true, force: true });
fs.mkdirSync('www');
let n = 0;
for (const f of fs.readdirSync('.')) {
  if (f.startsWith('.') || SKIP.includes(f)) continue;
  if (!fs.statSync(f).isFile()) continue;
  if (!EXT.includes(path.extname(f).toLowerCase())) continue;
  fs.copyFileSync(f, path.join('www', f));
  n++;
}
// Parol tiklash havolasi ilova ichida emas, saytga qaytishi uchun GitHub Pages manzili
const [o, r] = (process.env.GITHUB_REPOSITORY || '').split('/');
let web = process.env.WEB_URL || '';
if (!web && o && r) web = r.toLowerCase() === o.toLowerCase() + '.github.io' ? `https://${r}/` : `https://${o}.github.io/${r}/`;
let h = fs.readFileSync('www/index.html', 'utf8');
if (web) h = h.split('__WEB_URL__').join(web);
fs.writeFileSync('www/index.html', h);
console.log('www tayyor:', n, 'ta fayl; WEB_URL =', web || '(belgilanmagan)');
