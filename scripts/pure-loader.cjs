// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
/** Each test suite gets isolated module state and no engine or browser globals. */
module.exports = function createLoader() {
  const cache = new Map();
  function load(file) {
    file = path.resolve(file);
    if (cache.has(file)) return cache.get(file);
    const module = { exports: {} };
    cache.set(file, module.exports);
    const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    }).outputText;
    vm.runInNewContext(code, {
      module, exports: module.exports, console,
      require: name => {
        if (!name.startsWith('.')) throw new Error(`Pure module imported external dependency: ${name}`);
        return load(path.resolve(path.dirname(file), `${name}.ts`));
      },
    }, { filename: file });
    return module.exports;
  }
  return load;
};
