// build-offline.mjs — делает самодостаточную офлайн-версию игры.
// Движок Three.js вшивается прямо в HTML (через import map + data URL),
// поэтому игра работает БЕЗ интернета. Порядок: правишь Засосало.html → node build-offline.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import https from 'node:https';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const SRC = join(DIR, 'Засосало.html');
const THREE_LOCAL = join(DIR, 'three.module.min.js');   // кэш движка (скачивается 1 раз)
const OUT = join(DIR, 'Засосало-ДЛЯ-ТЕЛЕФОНА.html');
const THREE_URL = 'https://unpkg.com/three@0.160.0/build/three.module.min.js';

function fetchUrl(url) {
  return new Promise((res, rej) => {
    https.get(url, r => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { fetchUrl(r.headers.location).then(res, rej); return; }
      if (r.statusCode !== 200) { rej(new Error('HTTP ' + r.statusCode + ' для ' + url)); return; }
      const chunks = []; r.on('data', c => chunks.push(c)); r.on('end', () => res(Buffer.concat(chunks)));
    }).on('error', rej);
  });
}

let threeBuf;
if (existsSync(THREE_LOCAL)) { threeBuf = readFileSync(THREE_LOCAL); console.log('движок из кэша', THREE_LOCAL); }
else { console.log('скачиваю движок…', THREE_URL); threeBuf = await fetchUrl(THREE_URL); writeFileSync(THREE_LOCAL, threeBuf); console.log('сохранил', THREE_LOCAL, threeBuf.length, 'байт'); }

const b64 = threeBuf.toString('base64');
const importmap = '<script type="importmap">\n{ "imports": { "three": "data:text/javascript;base64,' + b64 + '" } }\n</script>\n';

let html = readFileSync(SRC, 'utf8');
if (/https:\/\/unpkg/.test(html)) {
  html = html.replace(/from ['"]https:\/\/unpkg[^'"]+['"]/, "from 'three'");   // импорт → локальный движок
}
if (html.includes('type="importmap"')) {
  // у игры уже есть карта импортов на unpkg — подменяем её на вшитый движок
  html = html.replace(/<script type="importmap">[\s\S]*?<\/script>\s*/, importmap);
} else {
  html = html.replace('<script type="module">', importmap + '<script type="module">');
}
writeFileSync(OUT, html);
console.log('✅ офлайн-версия готова:', OUT);
console.log('   размер:', (html.length / 1024 / 1024).toFixed(2), 'МБ, ссылок на unpkg:', (html.match(/unpkg/g) || []).length);
