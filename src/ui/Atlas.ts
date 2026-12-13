// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { LEVELS } from '../game/levels';
import { state } from '../game/state';
import { regionKey, explored, totalExplored, REGION_SETS, CELL_W, CELL_H } from '../game/exploration';
import { getGameScene } from '../game/app';
import { t } from '../i18n/runtime';

export function renderAtlas(chapter: number, zoom: number): string {
  const level = LEVELS[chapter], game = getGameScene();
  const seen = new Set(state.exploration);
  const has = (x: number, y: number) => seen.has(regionKey(chapter, x, y));
  const colors = ['#dcaa76', '#89bdcf', '#a9c495', '#d5b6b3'];
  let terrain = '', fog = '', markers = '';
  for (let y = 0; y < level.height; y++) for (let x = 0; x < level.width; x++) {
    if (!has(x, y) && !has(x, y - 1)) continue;
    const tile = level.tiles[y * level.width + x];
    if (!tile) continue;
    terrain += `<rect x="${x * 5}" y="${y * 5}" width="5" height="${tile === 2 ? 1.2 : 5}" fill="${tile === 3 || tile === 4 ? '#ce735e' : colors[chapter]}" opacity="${tile === 1 ? 0.5 : 0.9}"/>`;
  }
  for (const key of REGION_SETS[chapter]) {
    const [, x, y] = key.split(':').map(Number);
    fog += `<rect x="${x * CELL_W * 5}" y="${y * CELL_H * 5}" width="${CELL_W * 5}" height="${CELL_H * 5}" fill="${seen.has(key) ? '#233a40' : '#111d25'}" stroke="#284049" stroke-width=".35" opacity="${seen.has(key) ? 0.5 : 0.9}"/>`;
  }
  for (const e of level.entities) {
    const glyph: Record<string, string> = { memory: '✧', relic: '⬡', checkpoint: '⚑', boss: '◆', goal: '♧', movingH: '↔', movingV: '↕' };
    if (!glyph[e.type] || !has(e.x, e.y)) continue;
    const found = e.type === 'boss' ? state.journal.bosses.includes(chapter) : state.journal.collected.includes(e.id!);
    markers += `<text x="${e.x * 5 + 2.5}" y="${e.y * 5}" fill="${found ? '#86aaa1' : '#f1d9a5'}" stroke="#0b151c" stroke-width=".7" paint-order="stroke" font-size="10" text-anchor="middle"><title>${t(`map.${e.type}`)}${found ? ` · ${t('map.recovered')}` : ''}</title>${found ? '✓' : glyph[e.type]}</text>`;
  }
  if (game?.player && game.levelIndex === chapter && (game.scene.isActive() || game.scene.isPaused())) {
    markers += `<circle cx="${game.player.x / 16 * 5}" cy="${(game.player.y - 10) / 16 * 5}" r="3" fill="#fff5da" stroke="#d49b57" stroke-width="1.5"><title>${t('hero.name')}</title></circle>`;
  }
  return `<div class="panel-screen"><div class="panel atlas-panel">
    <div class="panel-head"><div><div class="kicker">${t('map.kicker')} · Hublot_Cheung</div><h2>${t('map.title')}</h2></div><button class="close-btn" data-action="back" aria-label="${t('common.back')}">×</button></div>
    <nav class="atlas-chapters">${LEVELS.map((l, i) => `<button class="btn ${chapter === i ? 'is-primary' : ''}" data-action="atlasChapter" data-index="${i}" ${i >= state.unlocked && i !== game?.levelIndex ? 'disabled' : ''}>0${i + 1} · ${t(`level.${i + 1}.name`)} <span>${explored(i)}%</span></button>`).join('')}</nav>
    <div class="atlas-heading"><div><span class="kicker">${t(`chapter.${chapter}.title`)}</span><p>${t('map.hint')}</p></div><div class="atlas-percent">${explored(chapter)}<small>%</small><span>${t('map.explored')}</span></div></div>
    <div class="atlas-scroll" tabindex="0" role="region" aria-label="${t('map.pan')}"><svg role="img" aria-label="${t('map.title')} · ${explored(chapter)}%" viewBox="-8 -8 ${level.width * 5 + 16} ${level.height * 5 + 16}" style="width:${zoom * 100}%;min-width:680px"><title>${t('map.hint')}</title>${fog}${terrain}${markers}</svg></div>
    <div class="atlas-tools"><span>✧ ${t('journal.memory')} &nbsp; ⬡ ${t('journal.relic')} &nbsp; ⚑ ${t('map.checkpoint')} &nbsp; ◆ ${t('map.boss')} &nbsp; ● ${t('hero.name')}</span><div><button class="btn" data-action="atlasZoom" data-zoom="${Math.max(1, zoom - 0.5)}" aria-label="${t('map.zoomOut')}">−</button> ${Math.round(zoom * 100)}% <button class="btn" data-action="atlasZoom" data-zoom="${Math.min(3, zoom + 0.5)}" aria-label="${t('map.zoomIn')}">+</button></div></div>
    <div class="journal-footer">${t('map.total', { n: totalExplored() })} · ${t('map.saved')}<br>© 2026 Hublot_Cheung · ${t('footer.notice')}</div>
    </div></div>`;
}
