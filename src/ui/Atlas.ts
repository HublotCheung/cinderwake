// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { LEVELS } from '../game/levels';
import { CHAPTER_MAPS, AREAS, type Area, fragmentId } from '../game/submaps';
import { state } from '../game/state';
import { regionKey, explored, totalExplored, ROOM_REGIONS, CELL_W, CELL_H } from '../game/exploration';
import type { GameLocation } from '../game/events';
import { t } from '../i18n/runtime';

/** Seeded expeditions are a room chain; the overview draws them as a route. */
export interface RouteView {
  regions: { x: number; width: number; role: string }[];
  current: number;
  visited: readonly number[];
  passages: { id: string; to: string }[];
}
const ROUTE_ICON: Record<string, string> = {
  entry: '◇', combat: '⚔', platforming: '↕', reward: '✦', shop: '⚒', rest: '♥', boss: '☠', exit: '→',
};
const escapeText = (s: string) => s.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
export function renderRoute(route: RouteView): string {
  const rooms = route.regions.map((r, i) => {
    const current = i === route.current, seen = route.visited.includes(i);
    const state = current ? 'is-current' : seen ? 'is-visited' : 'is-unknown';
    const role = ROUTE_ICON[r.role] ? r.role : 'reward';
    const label = t(`route.${role}`);
    return `<li class="route-room ${state}" data-route-index="${i}" data-route-role="${role}">` +
      `<span class="route-icon" aria-hidden="true">${ROUTE_ICON[role]}</span><span class="route-name">${escapeText(label)}</span>` +
      `<span class="route-state">${escapeText(current ? t('route.current') : seen ? t('route.visited') : t('route.ahead'))}</span></li>`;
  }).join('');
  const branches = route.passages.map(p =>
    `<span data-route-branch="${escapeText(p.to)}">${p.to === 'upper' ? '▲' : '▼'} ${escapeText(t(p.to === 'upper' ? 'route.branchUpper' : 'route.branchDepths'))}</span>`).join('');
  return `<div class="route-map" role="group" aria-label="${escapeText(t('route.title'))}"><ol class="route-rooms">${rooms}</ol>` +
    (branches ? `<div class="route-branches">${branches}</div>` : '') + '</div>';
}

export function renderAtlas(chapter: number, zoom: number, area: Area = 'main', game?: GameLocation, route?: RouteView): string {
  const level = CHAPTER_MAPS[chapter][area];
  const seen = new Set(state.exploration);
  const has = (x: number, y: number) => seen.has(regionKey(chapter, x, y, area));
  const name = (a: Area) => t(a === 'main' ? 'area.main' : `area.${chapter}.${a}`);
  const colors = ['#dcaa76', '#89bdcf', '#a9c495', '#d5b6b3'];
  let terrain = '', fog = '', markers = '', map = '';
  if (zoom === 1 && route) {
    map = renderRoute(route);
  } else if (zoom === 1) {
    // Spatial topology is a separate representation, rather than tiny terrain.
    const positions = [{x:310,y:160},{x:160,y:45},{x:460,y:275}];
    map = `<path d="M310 160L160 45L460 275Z" fill="none" stroke="#698b91" stroke-width="2" stroke-dasharray="6 5"/>`;
    AREAS.forEach((a,i)=>{
      const p=positions[i], visited=state.journal.rooms.includes(`${chapter}:${a}`);
      map += `<g data-area-node="${a}"><rect x="${p.x-125}" y="${p.y-32}" width="250" height="64" rx="8" fill="${area===a?'#304448':'#15242c'}" stroke="${visited?colors[chapter]:'#3c515b'}"/>
        <text x="${p.x}" y="${p.y-5}" text-anchor="middle" fill="${visited?'#eedabc':'#8a9b9d'}" font-size="15">${name(a)}</text>
        <text x="${p.x}" y="${p.y+17}" text-anchor="middle" fill="#a2bdbc" font-size="11">${t(`area.${a}`)} ${game?.chapter===chapter && game.area===a && game.active?' · ●':''}</text></g>`;
    });
    map=`<svg data-detail="connections" role="img" aria-label="${t('map.overview')}" viewBox="0 0 640 325" style="width:100%;min-width:480px">${map}</svg>`;
  } else {
    for (let y = 0; y < level.height; y++) for (let x = 0; x < level.width; x++) {
      if (!has(x,y) && !has(x,y-1)) continue;
      const tile=level.tiles[y*level.width+x]; if(!tile) continue;
      terrain+=`<rect x="${x*5}" y="${y*5}" width="5" height="${tile===2?1.2:5}" fill="${tile===3||tile===4?'#ce735e':colors[chapter]}" opacity="${tile===1?.5:.9}"/>`;
    }
    for(const key of ROOM_REGIONS[chapter][area]){
      const parts=key.split(':'),x=Number(parts[parts.length-2]),y=Number(parts[parts.length-1]);
      fog+=`<rect x="${x*CELL_W*5}" y="${y*CELL_H*5}" width="${CELL_W*5}" height="${CELL_H*5}" fill="${seen.has(key)?'#233a40':'#111d25'}" stroke="#284049" stroke-width=".35" opacity="${seen.has(key)?.5:.9}"/>`;
    }
    for(const p of level.passages) {
      if(!has(p.x,p.y)) continue;
      markers+=`<g><rect data-map-passage x="${p.x*5-4}" y="${p.y*5-8}" width="9" height="12" rx="3" fill="#17353c" stroke="#afd6ca"/><text x="${p.x*5+9}" y="${p.y*5}" font-size="7" fill="#cae3cc">${name(p.to)}</text></g>`;
    }
    if(zoom>=2){
      let memory=0;
      for(const e of level.entities){
        const ordinal = e.type === 'memory' ? memory++ : 0;
        const glyph:Record<string,string>={memory:'✧',relic:'⬡',checkpoint:'⚑',boss:'◆',goal:'♧',movingH:'↔',movingV:'↕'};
        if(!glyph[e.type] || !has(e.x,e.y)) continue;
        const found=e.type==='memory'?state.journal.fragments.includes(fragmentId(chapter,ordinal,area))||state.journal.collected.includes(e.id!):e.type==='boss'?state.journal.bosses.includes(chapter):state.journal.collected.includes(e.id!);
        markers+=`<text x="${e.x*5+2.5}" y="${e.y*5}" fill="${found?'#86aaa1':'#f1d9a5'}" stroke="#0b151c" stroke-width=".7" paint-order="stroke" font-size="9" text-anchor="middle"><title>${t(`map.${e.type}`)}</title>${found?'✓':glyph[e.type]}</text>`;
      }
      for(const v of level.vaults) for(const s of v.switches) if(has(s.x,s.y))
        markers+=`<circle cx="${s.x*5}" cy="${s.y*5}" r="2.5" fill="#e2c386"><title>${t('collect.switch')}</title></circle>`;
    }
    if(game?.active && game.chapter===chapter && game.area===area)
      markers+=`<circle data-map-player cx="${game.x/16*5}" cy="${(game.y-10)/16*5}" r="3" fill="#fff5da" stroke="#d49b57" stroke-width="1.5"/>`;
    map=`<svg data-detail="${zoom>=2?'mechanisms':'terrain'}" role="img" aria-label="${name(area)}" viewBox="-8 -8 ${level.width*5+16} ${level.height*5+16}" style="width:${zoom*75}%;min-width:${area==='main'?680:400}px">${fog}${terrain}${markers}</svg>`;
  }
  return `<div class="panel-screen"><div class="panel atlas-panel">
    <div class="panel-head"><div><div class="kicker">${t('map.kicker')} · Hublot_Cheung</div><h2>${t('map.title')}</h2></div><button class="close-btn" data-action="back" aria-label="${t('common.back')}">×</button></div>
    <nav class="atlas-chapters">${LEVELS.map((l,i)=>`<button class="btn ${chapter===i?'is-primary':''}" data-action="atlasChapter" data-index="${i}" ${i>=state.unlocked&&i!==game?.chapter?'disabled':''}>0${i+1} · ${t(`level.${i+1}.name`)} <span>${explored(i)}%</span></button>`).join('')}</nav>
    <nav class="atlas-areas">${AREAS.map(a=>`<button class="btn ${a===area?'is-primary':''}" data-action="atlasArea" data-area="${a}">${name(a)}</button>`).join('')}</nav>
    <div class="atlas-heading"><div><span class="kicker">${t(zoom===1&&route?'route.title':zoom===1?'map.overview':zoom<2?'map.detail':'map.survey')}</span><p>${t(zoom===1&&route?'route.hint':'map.hint')}</p></div><div class="atlas-percent">${zoom===1&&route?`${route.visited.length}<small> / ${route.regions.length}</small><span>${t('route.visited')}</span>`:`${explored(chapter)}<small>%</small><span>${t('map.explored')}</span>`}</div></div>
    <div class="atlas-scroll" tabindex="0" role="region" aria-label="${t('map.pan')}">${map}</div>
    <div class="atlas-tools"><span>✧ ${t('map.memory')} &nbsp; ⬡ ${t('journal.relic')} &nbsp; ⚑ ${t('map.checkpoint')} &nbsp; ● ${t('hero.name')}</span><div><button class="btn" data-action="atlasZoom" data-zoom="${Math.max(1,zoom-.5)}" aria-label="${t('map.zoomOut')}">−</button> ${Math.round(zoom*100)}% <button class="btn" data-action="atlasZoom" data-zoom="${Math.min(3,zoom+.5)}" aria-label="${t('map.zoomIn')}">+</button></div></div>
    <div class="journal-footer">${t('map.total',{n:totalExplored()})} · ${t('map.saved')}<br>© 2026 Hublot_Cheung · ${t('footer.notice')}</div>
    </div></div>`;
}
