// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const mode=process.argv[2];
const suites=mode==='browser'?[
  'browser','drop','audio','presentation','expedition','traversal','defense-browser','combat-browser','enemy-browser',
  'level-browser','runes-browser','progression-browser','difficulty-browser','curse-browser',
  'targeting-browser','touch-layout-browser','performance-browser','telemetry-browser','experience'
]:[
  'core','foundation','input','config','enemy','difficulty','curse','boss','damage','combat','defense',
  'architecture','level','runes','progression','ui-events','targeting','touch-layout','performance','balance','telemetry','debug','experience-model'
];
const directory=fs.mkdtempSync(path.join(os.tmpdir(),`cinderwake-${mode}-`));
let passed=0;
for(const name of suites.slice(process.env.TEST_FROM ? Math.max(0,suites.indexOf(process.env.TEST_FROM)) : 0)){
  const result=spawnSync('npm',['run',`test:${name}`],{encoding:'utf8',maxBuffer:20*1024*1024});
  const log=path.join(directory,`${name}.log`);
  fs.writeFileSync(log,(result.stdout||'')+(result.stderr||''));
  if(result.status!==0){console.error(`FAIL test:${name}; full log: ${log}\n${result.stdout||''}${result.stderr||''}`);process.exit(1);}
  passed++;console.log(`PASS test:${name}`);
}
console.log(`PASS ${passed} ${mode} suites. Full logs: ${directory}`);
