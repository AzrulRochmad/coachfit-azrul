import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const resDir = path.join(root, 'android', 'app', 'src', 'main', 'res');
const iconsSrc = path.join(root, 'assets', 'android-icons');
const splashSrc = path.join(root, 'assets', 'splash.png');
const manifestPath = path.join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');

if (!fs.existsSync(resDir)) {
  console.log('[CoachFit] Folder android/app/src/main/res belum ada. Jalankan "npx cap add android" terlebih dahulu.');
  process.exit(0);
}

const densities = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi'];
const iconFiles = ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png'];

for (const d of densities) {
  const srcFolder = path.join(iconsSrc, d);
  const dstFolder = path.join(resDir, d);
  if (!fs.existsSync(srcFolder)) continue;
  fs.mkdirSync(dstFolder, { recursive: true });
  for (const file of iconFiles) {
    const s = path.join(srcFolder, file);
    if (fs.existsSync(s)) {
      fs.copyFileSync(s, path.join(dstFolder, file));
    }
  }
}

// Adaptive icon XML pointing to dark background + foreground PNG
const anydpiDir = path.join(resDir, 'mipmap-anydpi-v26');
fs.mkdirSync(anydpiDir, { recursive: true });
const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), adaptiveXml, 'utf8');
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), adaptiveXml, 'utf8');

// Background color resource for adaptive icon
const valuesDir = path.join(resDir, 'values');
fs.mkdirSync(valuesDir, { recursive: true });
fs.writeFileSync(
  path.join(valuesDir, 'ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0B1116</color>\n</resources>\n`,
  'utf8'
);

// Splash screen copy into drawable folders used by Capacitor template
if (fs.existsSync(splashSrc)) {
  const drawableDir = path.join(resDir, 'drawable');
  fs.mkdirSync(drawableDir, { recursive: true });
  fs.copyFileSync(splashSrc, path.join(drawableDir, 'splash.png'));

  const entries = fs.readdirSync(resDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory() && entry.name.startsWith('drawable-port')) {
      const target = path.join(resDir, entry.name, 'splash.png');
      fs.copyFileSync(splashSrc, target);
    }
  }
}

// Update strings.xml app_name safely
const stringsPath = path.join(valuesDir, 'strings.xml');
if (fs.existsSync(stringsPath)) {
  let xml = fs.readFileSync(stringsPath, 'utf8');
  xml = xml.replace(/<string name="app_name">.*?<\/string>/, '<string name="app_name">CoachFit</string>');
  xml = xml.replace(/<string name="title_activity_main">.*?<\/string>/, '<string name="title_activity_main">CoachFit</string>');
  fs.writeFileSync(stringsPath, xml, 'utf8');
}

// Dark status bar / navigation bar polish in styles.xml (safe non-destructive patch)
const stylesPath = path.join(valuesDir, 'styles.xml');
if (fs.existsSync(stylesPath)) {
  let styles = fs.readFileSync(stylesPath, 'utf8');
  if (!styles.includes('android:statusBarColor')) {
    styles = styles.replace(
      /(<style name="AppTheme\.NoActionBar"[^>]*>)/,
      `$1\n        <item name="android:statusBarColor">#0B1116</item>\n        <item name="android:navigationBarColor">#0B1116</item>\n        <item name="android:windowLightStatusBar">false</item>`
    );
  }
  fs.writeFileSync(stylesPath, styles, 'utf8');
}

// Add VIBRATE permission in AndroidManifest.xml (for workout timer haptic cue)
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!manifest.includes('android.permission.VIBRATE')) {
    manifest = manifest.replace(
      '<application',
      '    <uses-permission android:name="android.permission.VIBRATE" />\n\n    <application'
    );
    fs.writeFileSync(manifestPath, manifest, 'utf8');
  }
}

console.log('[CoachFit] Ikon, splash screen, dan konfigurasi Android berhasil diterapkan.');
