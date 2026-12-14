// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { bus } from '../game/bus';
import { state } from '../game/state';
import { LocalEvents, TELEMETRY } from '../core/telemetry';

const KEY='cinderwake.telemetry.v1';
/** Local browser storage only. The user explicitly downloads exports. */
export function initLocalTelemetry(): void {
  const events=new LocalEvents();
  try { if(state.settings.localTelemetry)events.restore(JSON.parse(localStorage.getItem(KEY)||'[]'));else localStorage.removeItem(KEY); } catch { /* denied storage is non-fatal */ }
  let location={chapter:0,area:'main',x:0,y:0,cell:0},elapsed=0,cell=0,build:string[]=[];
  let chunk='',entered=0,reported=false;
  const clear=()=>{events.clear();try{localStorage.removeItem(KEY);}catch{/* storage denied */}};
  const record=(kind:'death'|'stall'|'complete')=>{
    if(events.record(state.settings.localTelemetry,{kind,chapter:location.chapter,cell,
      chunk:Math.floor(location.x/TELEMETRY.chunkPixels),x:location.x,y:location.y,elapsed,build}))
      try{localStorage.setItem(KEY,JSON.stringify(events.snapshot));}catch{/* quota or denied storage */}
  };
  bus.on('game:location',p=>{location=p as typeof location;});
  bus.on('hud',payload=>{
    const p=payload as {time:number;combat?:{loadout:Record<string,string|null>}};
    elapsed=p.time;cell=location.cell;
    build=Object.values(p.combat?.loadout??{}).filter((id):id is string=>typeof id==='string');
    const next=`${location.chapter}:${location.area}:${Math.floor(location.x/TELEMETRY.chunkPixels)}`;
    if(next!==chunk || elapsed<entered) {chunk=next;entered=elapsed;reported=false;}
    if(state.settings.localTelemetry && !reported && elapsed-entered>=TELEMETRY.stallSeconds){record('stall');reported=true;}
  });
  bus.on('game:death',()=>record('death'));
  bus.on('level:complete',()=>record('complete'));
  bus.on('run:settled',p=>{if((p as {cleared?:boolean})?.cleared)record('complete');});
  bus.on('level:start',()=>{chunk='';entered=0;reported=false;});
  bus.on('settings:changed',()=>{if(!state.settings.localTelemetry)clear();chunk='';entered=elapsed;reported=false;});
  bus.on('command:telemetryClear',clear);
  bus.on('command:telemetryExport',()=>{
    const blob=new Blob([JSON.stringify({copyright:'© 2026 Hublot_Cheung · Non-commercial study and collaborative development only.',version:1,events:events.snapshot},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='cinderwake-local-telemetry.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
}
