'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const esbuild = require('esbuild');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');

fs.rmSync(output, {recursive:true, force:true});
fs.mkdirSync(output, {recursive:true});
for (const file of ['index.html','app.js','app-update.js','styles.css','favicon.svg']) {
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
const hash = crypto.createHash('sha256');
let commit = process.env.BUILD_COMMIT;
if (!commit) {
  try { commit = execFileSync('git', ['rev-parse','--short=12','HEAD'], {cwd:root, encoding:'utf8', stdio:['ignore','pipe','ignore']}).trim(); }
  catch { commit = 'unknown'; }
}
if (!/^[a-zA-Z0-9._-]{1,64}$/.test(commit)) throw Error('Некорректный номер коммита');
hash.update(commit);
for (const file of fs.readdirSync(output).sort()) {
  hash.update(file).update(fs.readFileSync(path.join(output, file)));
}
const worker = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
hash.update(worker);
const build = hash.digest('hex').slice(0, 20);
const index = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
fs.writeFileSync(path.join(output, 'index.html'), index.replace('__COMMIT_ID__', commit).replace('__BUILD_ID__', build));
fs.writeFileSync(path.join(output, 'version.json'), JSON.stringify({commit, build}));
fs.writeFileSync(path.join(output, 'service-worker.js'), worker.replace('__BUILD_VERSION__', build));
console.log('Готово: dist/');
