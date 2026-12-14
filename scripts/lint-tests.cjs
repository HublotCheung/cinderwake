// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert = require('node:assert/strict');
const { ESLint } = require('eslint');
(async () => {
  const eslint = new ESLint();
  for (const dir of ['core', 'combat', 'level', 'progression', 'input', 'balance']) {
    const [result] = await eslint.lintText("import Phaser from 'phaser';\nexport { Phaser };", {
      filePath: `src/${dir}/forbidden.ts`,
    });
    assert(result.messages.some(message => message.ruleId === 'no-restricted-imports' && message.severity === 2));
  }
  console.log('PASS pure-layer Phaser imports fail the lint gate');
})().catch(error => { console.error(error); process.exitCode = 1; });
