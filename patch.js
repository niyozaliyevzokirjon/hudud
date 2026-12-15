// Android loyihasiga ruxsatlar, ikonka va fon rangini qo'yadi (cap add android'dan keyin)
const fs = require('fs'), path = require('path');
const sharp = require('sharp');
const RES = 'android/app/src/main/res';
const MF = 'android/app/src/main/AndroidManifest.xml';

// 1) ruxsatlar va portret yo'nalish
let x = fs.readFileSync(MF, 'utf8');
const perms = ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_LOCATION', 'POST_NOTIFICATIONS', 'WAKE_LOCK'];
let add = '';
for (const p of perms) if (!x.includes('android.permission.' + p + '"')) add += '    <uses-permission android:name="android.permission.' + p + '" />\n';
x = x.replace('</manifest>', add + '</manifest>');
if (!x.includes('android:screenOrientation')) x = x.replace('<activity', '<activity android:screenOrientation="portrait"');
fs.writeFileSync(MF, x);

// 2) ikonkalar (icon-512.png dan)
const src = fs.readFileSync('icon-512.png');
const D = { mdpi: [48, 108], hdpi: [72, 162], xhdpi: [96, 216], xxhdpi: [144, 324], xxxhdpi: [192, 432] };
(async () => {
  for (const [d, [l, f]] of Object.entries(D)) {
    const dir = path.join(RES, 'mipmap-' + d);
    fs.mkdirSync(dir, { recursive: true });
    await sharp(src).resize(l, l).png().toFile(path.join(dir, 'ic_launcher.png'));
    const circle = Buffer.from(`<svg width="${l}" height="${l}"><circle cx="${l / 2}" cy="${l / 2}" r="${l / 2}"/></svg>`);
    await sharp(src).resize(l, l).composite([{ input: circle, blend: 'dest-in' }]).png().toFile(path.join(dir, 'ic_launcher_round.png'));
    const inner = Math.round(f * 0.6), pad = Math.floor((f - inner) / 2);
    await sharp(src).resize(inner, inner)
      .extend({ top: pad, bottom: f - inner - pad, left: pad, right: f - inner - pad, background: { r: 0, g: 0, b: 0, alpha: 1 } })
      .png().toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }
  fs.mkdirSync(path.join(RES, 'values'), { recursive: true });
  fs.writeFileSync(path.join(RES, 'values/ic_launcher_background.xml'),
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#000000</color>\n</resources>\n');
  console.log('Android sozlamalari tayyor');
})().catch(e => { console.error(e); process.exit(1); });
