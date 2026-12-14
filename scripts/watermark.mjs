// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
// Packages provenance into generated artifacts without claiming third-party ownership.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const owner = 'Hublot_Cheung';
const notice = 'Copyright 2026 Hublot_Cheung. Non-commercial study and collaborative development only. Third-party dependencies retain their licenses.';
fs.copyFileSync('LICENSE', 'public/LICENSE.txt');
if (fs.existsSync('dist')) {
  fs.copyFileSync('LICENSE', 'dist/LICENSE.txt');
  fs.copyFileSync('.gitignore', 'dist/.gitignore');
  fs.writeFileSync('dist/.nojekyll', `${notice}\n`);
}
function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function pngMetadata(file) {
  const bytes = fs.readFileSync(file);
  if (bytes.includes(Buffer.from(notice))) return;
  const data = Buffer.from(`Copyright\0${notice}`, 'latin1');
  const type = Buffer.from('tEXt');
  const chunk = Buffer.alloc(data.length + 12);
  chunk.writeUInt32BE(data.length, 0);
  type.copy(chunk, 4); data.copy(chunk, 8);
  chunk.writeUInt32BE(crc32(Buffer.concat([type, data])), data.length + 8);
  // Insert after IHDR, preserving the original pixel data and all existing chunks.
  fs.writeFileSync(file, Buffer.concat([bytes.subarray(0, 33), chunk, bytes.subarray(33)]));
}
const sourceFiles = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { encoding: 'utf8' })
  .split('\0').filter(file => file && fs.existsSync(file) && file !== 'OWNERSHIP.json');
for (const file of sourceFiles) if (file.endsWith('.png')) pngMetadata(file);
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : file.endsWith('OWNERSHIP.json') ? [] : [file];
  });
}
const buildFiles = fs.existsSync('dist') ? walk('dist') : [];
for (const file of buildFiles.filter(file => file.endsWith('.css'))) {
  const css = fs.readFileSync(file, 'utf8');
  if (!css.includes(owner)) fs.writeFileSync(file, `/*! ${notice} */\n${css}`);
}
function manifest(files) {
  // Preserve the pre-existing externally managed profile workflow byte-for-byte.
  // Its author attribution and content hash remain recorded in this manifest.
  const manifestOnly = '.github/workflows/hublot-project-profile-notify.yml';
  const missing = files.filter(file => file !== manifestOnly && !fs.readFileSync(file).includes(Buffer.from(owner)));
  if (missing.length) throw new Error(`Missing owner watermark: ${missing.join(', ')}`);
  return {
    owner, copyright: notice, license: 'LICENSE', thirdParty: 'Dependency copyrights and licenses are unchanged.',
    files: Object.fromEntries([...new Set(files)].sort().map(file => [file, { sha256: crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'), attribution: owner, ...(file === manifestOnly ? { watermark: 'Recorded in OWNERSHIP.json; existing workflow content preserved' } : {}) }])),
  };
}
fs.writeFileSync('OWNERSHIP.json', `${JSON.stringify(manifest(sourceFiles), null, 2)}\n`);
if (buildFiles.length) fs.writeFileSync('dist/OWNERSHIP.json', `${JSON.stringify(manifest(buildFiles), null, 2)}\n`);
console.log(`Watermark verified: ${sourceFiles.length} source/artifact files and ${buildFiles.length} build files.`);
