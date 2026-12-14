// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { t } from '../i18n/runtime';
export function escapeAttribute(text: string): string {
  return text.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}
export function runPanel(seed: string, chapter: number, unlocked: number): string {
  return `<div class="panel-screen"><div class="panel run-panel">
    <div class="kicker">CINDERWAKE</div><h2>${t('run.title')}</h2>
    <p>${t('run.hint')}</p><p>${t('run.persistence')}</p>
    <label class="run-field">${t('run.seed')}<input id="run-seed" type="text" maxlength="64"
      autocomplete="off" spellcheck="false" value="${escapeAttribute(seed)}"></label>
    <label class="run-field">${t('run.chapter')}<select id="run-chapter">
      ${Array.from({ length: unlocked }, (_, index) => `<option value="${index}" ${index === chapter ? 'selected' : ''}>${t(`chapter.${index}.title`)}</option>`).join('')}
    </select></label>
    <div class="panel-actions"><button class="btn is-primary" data-action="beginRun">${t('run.start')}</button>
    <button class="btn" data-action="back">${t('common.back')}</button></div>
  </div></div>`;
}
export interface RunLabel { mode: 'fixed' | 'seeded'; seed: string; chapter: number; fallback: boolean }
export function runLabel(run: RunLabel | null): string {
  if (run?.mode !== 'seeded') return '';
  return `<div class="run-label"><span>${t('run.seed')}: <strong>${escapeAttribute(run.seed)}</strong></span>
    ${run.fallback ? `<small>${t('run.fallback')}</small>` : ''}
    <button class="btn" data-action="copySeed">${t('run.copy')}</button></div>`;
}
