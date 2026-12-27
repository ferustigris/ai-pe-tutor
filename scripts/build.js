'use strict';

const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');

fs.rmSync(output, {recursive:true, force:true});
fs.mkdirSync(output, {recursive:true});
for (const file of ['index.html','app.js','styles.css','favicon.svg']) {
  fs.copyFileSync(path.join(root, file), path.join(output, file));
}
esbuild.buildSync({
  entryPoints:[path.join(root, 'cloud.js')],
  outfile:path.join(root, 'cloud.bundle.js'),
  bundle:true, format:'iife', platform:'browser', target:['es2022'], minify:true
});
fs.copyFileSync(path.join(root, 'cloud.bundle.js'), path.join(output, 'cloud.bundle.js'));
const configFile = path.join(root, 'firebase-web-config.json');
if (fs.existsSync(configFile)) {
  const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));
  const allowed = ['apiKey','authDomain','projectId','appId','storageBucket','messagingSenderId','measurementId'];
  const publicConfig = Object.fromEntries(allowed.filter(k => typeof config[k] === 'string').map(k => [k, config[k]]));
  if (!['apiKey','authDomain','projectId','appId'].every(k => publicConfig[k])) throw Error('Неполная конфигурация Firebase');
  fs.writeFileSync(path.join(output, 'firebase-web-config.json'), JSON.stringify(publicConfig));
}
console.log('Готово: dist/');
