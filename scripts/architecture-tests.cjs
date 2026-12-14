// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function walk(dir) {
  return fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : file.endsWith('.ts') ? [file] : [];
  }) : [];
}
const scene = fs.readFileSync('src/game/scenes/GameScene.ts', 'utf8');
assert(scene.trimEnd().split('\n').length <= 1094, 'GameScene must shrink >=50% from 2,188 lines');
for (const file of walk('src/ui')) {
  const text = fs.readFileSync(file, 'utf8');
  assert(!/__CINDERWAKE__|getGameScene|from ['"].*game\/app/.test(text), `${file}: UI must use bus commands/snapshots`);
}
for (const file of ['core', 'combat', 'level', 'progression', 'input', 'balance'].flatMap(dir => walk(`src/${dir}`))) {
  const ast = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const visit = node => {
    if (ts.isImportDeclaration(node)) {
      const source = node.moduleSpecifier.text;
      assert(!/phaser|\/scenes\/|\/ui\//i.test(source), `${file}: pure module imports ${source}`);
    }
    if (ts.isIdentifier(node)) {
      assert(!['window', 'document', 'HTMLElement', 'Phaser'].includes(node.text), `${file}: engine or DOM reference ${node.text}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(ast);
}
console.log('PASS scene size, event-only UI, and engine-free pure layers');
