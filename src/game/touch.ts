// © 2026 Hublot_Cheung · Multi-pointer controls. Non-commercial use only.
import { bus } from './bus';
import { state, saveState } from './state';
import { t, onLangChange } from '../i18n/runtime';
import { touchAdapter } from '../input/touch';
import { TOUCH } from './config';

export const touchState = { left: false, right: false, down: false, jump: false, run: false, attack: false, interact: false, roll: false, guard: false, skill1: false, skill2: false };
export type Control = 'stick' | 'jump' | 'attack' | 'interact' | 'run' | 'roll' | 'guard' | 'skill1' | 'skill2';
export interface Placement { x: number; y: number; size: number }
export const defaultLayout = (): Record<Control, Placement> => ({
  stick: { x: 15, y: 74, size: 112 }, jump: { x: 88, y: 72, size: 66 },
  attack: { x: 76, y: 82, size: 58 }, interact: { x: 88, y: 46, size: 48 },
  run: { x: 38, y: 83, size: 46 }, roll: { x: 64, y: 83, size: 50 }, guard: { x: 76, y: 54, size: 46 },
  skill1: { x: 50, y: 64, size: 42 }, skill2: { x: 60, y: 49, size: 42 },
});
export const resetTouch = (): void => { for (const k of Object.keys(touchState)) touchState[k as keyof typeof touchState] = false; touchAdapter.reset(); };

export function initTouch(): void {
  const root = document.createElement('div');
  root.id = 'touch-controls';
  document.getElementById('app')!.append(root);
  const pointers = new Map<number, Control>();
  const render = () => {
    resetTouch(); pointers.clear();
    const layout = state.settings.touchLayout;
    root.innerHTML = (Object.keys(layout) as Control[]).map(id => {
      const p = layout[id];
      return `<button class="touch-control touch-${id}" data-control="${id}" aria-label="${t(`touch.${id}`)}" style="left:clamp(${p.size/2+8}px,${p.x}%,calc(100% - ${p.size/2+8}px));top:clamp(${p.size/2+8}px,${p.y}%,calc(100% - ${p.size/2+8}px));width:${p.size}px;height:${p.size}px">${id === 'stick' ? '<span class="stick-knob"></span><span class="stick-axis">↔<br>⌄</span>' : `<span>${({ jump: '↑', attack: '✦', interact: '◇', run: '»', roll: '↻', guard: '◈', skill1: 'Ⅰ', skill2: 'Ⅱ' })[id]}</span><small>${t(`touch.${id}`)}</small>`}</button>`;
    }).join('');
  };
  const sync = () => {
    const enabled = state.settings.touchMode === 'on' || (state.settings.touchMode !== 'off' && (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0));
    document.body.classList.toggle('touch-enabled', enabled);
    render();
  };
  const move = (event: PointerEvent) => {
    const id = pointers.get(event.pointerId);
    if (id !== 'stick') return;
    const el = root.querySelector<HTMLElement>('[data-control="stick"]')!, r = el.getBoundingClientRect();
    const dx = Math.max(-1, Math.min(1, (event.clientX - r.x - r.width / 2) / (r.width * TOUCH.stickRadius)));
    const dy = Math.max(-1, Math.min(1, (event.clientY - r.y - r.height / 2) / (r.height * TOUCH.stickRadius)));
    touchState.left = dx < -TOUCH.stickDeadzone; touchState.right = dx > TOUCH.stickDeadzone; touchState.down = dy > TOUCH.downThreshold;
    touchAdapter.record(touchState);
    el.querySelector<HTMLElement>('.stick-knob')!.style.transform = `translate(${dx * TOUCH.knobTravel}px,${dy * TOUCH.knobTravel}px)`;
  };
  root.addEventListener('pointerdown', event => {
    const el = (event.target as HTMLElement).closest<HTMLElement>('[data-control]');
    if (!el) return;
    event.preventDefault();
    const id = el.dataset.control as Control;
    if ([...pointers.values()].includes(id)) return;
    el.setPointerCapture(event.pointerId); pointers.set(event.pointerId, id); el.classList.add('held');
    if (id !== 'stick') touchState[id] = true;
    move(event);
    touchAdapter.record(touchState);
  });
  root.addEventListener('pointermove', move);
  const release = (event: PointerEvent) => {
    const id = pointers.get(event.pointerId); if (!id) return;
    pointers.delete(event.pointerId);
    if (id === 'stick') {
      touchState.left = touchState.right = touchState.down = false;
      root.querySelector<HTMLElement>('.stick-knob')!.style.transform = '';
    } else touchState[id] = false;
    touchAdapter.record(touchState);
    root.querySelector(`[data-control="${id}"]`)?.classList.remove('held');
  };
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(name, release as EventListener);
  window.addEventListener('blur', resetTouch);
  window.addEventListener('resize', resetTouch);
  document.addEventListener('visibilitychange', resetTouch);
  new MutationObserver(() => { if (document.getElementById('screens')!.childElementCount) resetTouch(); }).observe(document.getElementById('screens')!, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  bus.on('settings:changed', sync); onLangChange(render); sync();
}

export function touchSettings(): string {
  const s = state.settings;
  return `<div class="panel-section touch-settings"><div class="panel-section-title">${t('touch.title')}</div>
    <p>${t('touch.hint')}</p><label>${t('touch.mode')} <select data-touch-mode>${['auto', 'on', 'off'].map(v => `<option value="${v}" ${s.touchMode === v ? 'selected' : ''}>${t(`touch.${v}`)}</option>`).join('')}</select></label>
    <div class="touch-preview" aria-label="${t('touch.preview')}">${(Object.keys(s.touchLayout) as Control[]).map(id => {
      const p = s.touchLayout[id]; return `<span data-preview="${id}" style="left:${p.x}%;top:${p.y}%;width:${p.size / 3}px;height:${p.size / 3}px">${id === 'stick' ? '✥' : t(`touch.${id}`)}</span>`;
    }).join('')}</div>
    ${(Object.keys(s.touchLayout) as Control[]).map(id => `<fieldset><legend>${t(`touch.${id}`)}</legend>${(['size', 'x', 'y'] as const).map(axis => `<label>${t(`touch.${axis}`)} <input type="range" min="${axis === 'size' ? 40 : 8}" max="${axis === 'size' ? 150 : 92}" value="${s.touchLayout[id][axis]}" data-touch="${id}" data-axis="${axis}"><output>${s.touchLayout[id][axis]}${axis === 'size' ? 'px' : '%'}</output></label>`).join('')}</fieldset>`).join('')}
    <button class="btn" data-action="resetTouch">${t('touch.reset')}</button></div>`;
}
export function changeTouch(input: HTMLInputElement): boolean {
  if (input.hasAttribute('data-touch-mode')) state.settings.touchMode = input.value as 'auto' | 'on' | 'off';
  else if (input.dataset.touch) {
    const id = input.dataset.touch as Control, axis = input.dataset.axis as keyof Placement;
    state.settings.touchLayout[id][axis] = Number(input.value);
    if (input.nextElementSibling) input.nextElementSibling.textContent = `${input.value}${axis === 'size' ? 'px' : '%'}`;
    const preview = document.querySelector<HTMLElement>(`[data-preview="${id}"]`), p = state.settings.touchLayout[id];
    if (preview) Object.assign(preview.style, { left: `${p.x}%`, top: `${p.y}%`, width: `${p.size / 3}px`, height: `${p.size / 3}px` });
  } else return false;
  saveState(); bus.emit('settings:changed'); return true;
}
