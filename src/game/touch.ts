// © 2026 Hublot_Cheung · Multi-pointer controls. Non-commercial use only.
import { bus } from './bus';
import { state, saveState } from './state';
import { t, onLangChange } from '../i18n/runtime';
import { touchAdapter } from '../input/touch';
import { TOUCH } from './config';
import { resolveTouchLayout, TOUCH_LAYOUT, type Control, type Placement, type ResolvedControl } from '../input/touchLayout';
export { defaultLayout, type Control, type Placement } from '../input/touchLayout';

export const touchState = { left: false, right: false, down: false, jump: false, run: false, attack: false, interact: false, roll: false, guard: false, skill1: false, skill2: false };
export const resetTouch = (): void => { for (const k of Object.keys(touchState)) touchState[k as keyof typeof touchState] = false; touchAdapter.reset(); };

export function initTouch(): void {
  const root = document.createElement('div');
  root.id = 'touch-controls';
  document.getElementById('app')!.append(root);
  const pointers = new Map<number, Control>();
  let expanded = false;
  const render = () => {
    resetTouch(); pointers.clear();
    const portrait=innerWidth<=900 && innerHeight>innerWidth;
    const style=getComputedStyle(root),left=parseFloat(style.paddingLeft)||0,top=parseFloat(style.paddingTop)||0;
    const right=parseFloat(style.paddingRight)||0,bottom=parseFloat(style.paddingBottom)||0;
    const layout=resolveTouchLayout(state.settings.touchLayout,Math.max(320,innerWidth-left-right),
      Math.max(240,innerHeight*(portrait?TOUCH_LAYOUT.portraitHeight:1)-top-bottom),portrait,expanded);
    root.innerHTML = (Object.keys(layout) as ResolvedControl[]).map(id => {
      const raw = layout[id]!,p={...raw,x:raw.x+left,y:raw.y+top};
      return `<button class="touch-control touch-${id}" ${id==='more'?`data-touch-more aria-expanded="${expanded}"`:`data-control="${id}"`} aria-label="${t(`touch.${id}`)}" style="left:${p.x}px;top:${p.y}px;width:${p.size}px;height:${p.size}px">${id === 'stick' ? '<span class="stick-knob"></span><span class="stick-axis">↔<br>⌄</span>' : `<span>${({ jump: '↑', attack: '✦', interact: '◇', run: '»', roll: '↻', guard: '◈', skill1: 'Ⅰ', skill2: 'Ⅱ', more:expanded?'−':'+' })[id]}</span><small>${t(`touch.${id}`)}</small>`}</button>`;
    }).join('');
    root.dataset.viewport = `${innerWidth}x${innerHeight}`;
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
    if((event.target as HTMLElement).closest('[data-touch-more]')) {
      event.preventDefault(); expanded=!expanded; render(); return;
    }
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
  window.addEventListener('resize', render);
  document.addEventListener('visibilitychange', resetTouch);
  new MutationObserver(() => { if (document.getElementById('screens')!.childElementCount) resetTouch(); }).observe(document.getElementById('screens')!, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  bus.on('settings:changed', sync); onLangChange(render); sync();
}

export function touchSettings(): string {
  const s = state.settings;
  return `<div class="panel-section touch-settings"><div class="panel-section-title">${t('touch.title')}</div>
    <p>${t('touch.hint')} ${t('touch.spacing')}</p><label>${t('touch.mode')} <select data-touch-mode>${['auto', 'on', 'off'].map(v => `<option value="${v}" ${s.touchMode === v ? 'selected' : ''}>${t(`touch.${v}`)}</option>`).join('')}</select></label>
    <div class="touch-preview" aria-label="${t('touch.preview')}">${(Object.keys(s.touchLayout) as Control[]).map(id => {
      const p = s.touchLayout[id]; return `<span data-preview="${id}" style="left:${p.x}%;top:${p.y}%;width:${p.size / 3}px;height:${p.size / 3}px">${id === 'stick' ? '✥' : t(`touch.${id}`)}</span>`;
    }).join('')}</div>
    ${(Object.keys(s.touchLayout) as Control[]).map(id => `<fieldset><legend>${t(`touch.${id}`)}</legend>${(['size', 'x', 'y'] as const).map(axis => `<label>${t(`touch.${axis}`)} <input type="range" min="${axis === 'size' ? TOUCH_LAYOUT.minSize : 8}" max="${axis === 'size' ? TOUCH_LAYOUT.maxSize : 92}" value="${s.touchLayout[id][axis]}" data-touch="${id}" data-axis="${axis}"><output>${s.touchLayout[id][axis]}${axis === 'size' ? 'px' : '%'}</output></label>`).join('')}</fieldset>`).join('')}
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
