// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import type { FieldOffer } from '../entities/AccordJourney';
import { local } from '../entities/WorldExperienceView';
import { escapeAttribute } from './RunPanel';

export function fieldOfferPanel(offer: FieldOffer): string {
  const esc = escapeAttribute;
  return `<div class="panel-screen"><div class="panel furnace-panel">
    <div class="kicker">THE LANTERN ACCORD</div>
    <h2>${esc(offer.title)}</h2><p>${esc(offer.detail)}</p>
    <div class="furnace-grid">${offer.choices.map(c => `<button
      class="btn equipment-card" data-action="fieldChoice" data-id="${esc(c.id)}" ${c.disabled ? 'disabled' : ''}>
      <canvas width="78" height="66" data-texture="${esc(c.texture)}"></canvas>
      <span><strong>${esc(c.title)}</strong><br>${esc(c.detail)}</span></button>`).join('')}</div>
    <div class="panel-actions"><button class="btn" data-action="resume">${local('Leave for now', '暂不选择', '暫不選擇')}</button></div>
    </div></div>`;
}
