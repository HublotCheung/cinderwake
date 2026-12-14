// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type Phaser from 'phaser';
import type { GameScene } from '../game/scenes/GameScene';
import { bus } from '../game/bus';
import { t } from '../i18n/runtime';
import { SeededLevelProvider } from '../level/provider';

/** This entire module is unreachable in production through import.meta.env.DEV. */
export function mountDebugPanel(game: Phaser.Game): void {
  const panel = document.createElement('aside');
  panel.id = 'cinderwake-dev-panel';
  panel.style.cssText = 'position:fixed;right:12px;top:12px;z-index:1000;width:260px;padding:12px;background:#101820ee;color:#fff;font:12px monospace;border:1px solid #f9c778';
  panel.innerHTML = `<strong>${t('debug.title')}</strong><br>
    <label><input type="checkbox" data-debug="god"> ${t('debug.god')}</label><br>
    <button data-debug="scroll">${t('debug.scroll')}</button><br>
    <label>${t('run.seed')} <input data-debug="seed" value="lantern-v5" maxlength="64"></label><br>
    <label>${t('run.cell')} <input data-debug="cell" type="number" min="0" max="4" value="0"></label><br>
    <button data-debug="start">${t('debug.start')}</button>
    <button data-debug="preview">${t('debug.preview')}</button>
    <canvas width="236" height="100" aria-label="${t('debug.preview')}"></canvas><output></output>`;
  document.body.append(panel);
  panel.addEventListener('pointerdown',e=>e.stopPropagation());
  panel.addEventListener('keydown',e=>e.stopPropagation());
  const command = (data: unknown) => bus.emit('debug:command',data);
  const seed = ()=>panel.querySelector<HTMLInputElement>('[data-debug="seed"]')!.value.trim().slice(0,64)||'lantern-v5';
  const cell = ()=>Math.max(0,Math.min(4,Math.floor(Number(panel.querySelector<HTMLInputElement>('[data-debug="cell"]')!.value)||0)));
  panel.querySelector('[data-debug="god"]')!.addEventListener('change',e=>command({kind:'god',value:(e.target as HTMLInputElement).checked}));
  panel.querySelector('[data-debug="scroll"]')!.addEventListener('click',()=>command({kind:'scroll'}));
  panel.querySelector('[data-debug="start"]')!.addEventListener('click',()=>{
    bus.emit('command:start',{index:0,request:{mode:'seeded',seed:seed(),cell:cell()}});
  });
  panel.querySelector('[data-debug="preview"]')!.addEventListener('click',()=>command({kind:'preview',seed:seed(),cell:cell()}));
  const preview = bus.on('debug:layout',data=>{
    const result=data as ReturnType<SeededLevelProvider['get']>;
    const canvas=panel.querySelector('canvas')!,ctx=canvas.getContext('2d')!;
    ctx.fillStyle='#101820';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#f9c778';
    const {room}=result;
    for(let y=0;y<room.height;y++)for(let x=0;x<room.width;x++)if(room.tiles[y*room.width+x])
      ctx.fillRect(x*canvas.width/room.width,y*canvas.height/room.height,Math.max(1,canvas.width/room.width),Math.max(1,canvas.height/room.height));
    panel.querySelector('output')!.textContent=JSON.stringify(result.report);
  });
  let god = false, unbind: (()=>void) | undefined;
  const attach=(scene: GameScene)=>{
    unbind?.();
    const hurt=scene.hurt.bind(scene),die=scene.die.bind(scene);
    scene.hurt=(...args:Parameters<GameScene['hurt']>)=>{if(!god)hurt(...args);};
    scene.die=(...args:Parameters<GameScene['die']>)=>{if(!god)die(...args);};
    const commandOff=bus.on('debug:command',payload=>{
      const p=payload as {kind:string;value?:boolean;seed?:string;cell?:number};
      if(p.kind==='god')god=!!p.value;
      if(p.kind==='scroll') scene.player.combat.unspentScrolls++;
      if(p.kind==='preview')bus.emit('debug:layout',new SeededLevelProvider(p.seed!,p.cell).get(scene.levelIndex));
    });
    unbind=()=>{commandOff();scene.hurt=hurt;scene.die=die;};
    scene.events.once('shutdown',()=>{unbind?.();unbind=undefined;});
  };
  const wait=()=>{
    const scene=game.scene.keys.Game as GameScene|undefined;
    if(!scene)return;
    game.events.off('step',wait);
    scene.events.on('create',()=>attach(scene));
    if(scene.scene.isActive() && scene.player)attach(scene);
  };
  game.events.on('step',wait);wait();
  game.events.once('destroy',()=>{preview();unbind?.();panel.remove();game.events.off('step',wait);});
}
