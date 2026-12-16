// © 2026 Hublot_Cheung · Multi-pointer controls. Non-commercial use only.
import { bus } from './bus';
import { state, saveState } from './state';
import { t, onLangChange } from '../i18n/runtime';
import { touchAdapter } from '../input/touch';
import { TOUCH } from './config';
import {
  resolveTouchLayout,
  TOUCH_LAYOUT,
  clampTouchOpacity,
  movePlacement,
  resizePlacement,
  defaultLayout,
  presetLayout,
  type Control,
  type Placement,
  type ResolvedControl,
} from '../input/touchLayout';
export { defaultLayout, type Control, type Placement } from '../input/touchLayout';

export const touchState = { left: false, right: false, down: false, jump: false, run: false, attack: false, interact: false, roll: false, guard: false, skill1: false, skill2: false };
export const resetTouch = (): void => { for (const k of Object.keys(touchState)) touchState[k as keyof typeof touchState] = false; touchAdapter.reset(); };
export const defaultTouchOpacity = TOUCH_LAYOUT.defaultOpacity;

let editing = false;
let beginEdit: ((done: () => void) => void) | null = null;
let finishEdit: (() => void) | null = null;
export const isTouchEditing = (): boolean => editing;
/** Pause the field, arrange controls on the live playfield, then resume through `done`. */
export function enterTouchEdit(done: () => void): void { beginEdit?.(done); }
export function endTouchEdit(): void { finishEdit?.(); }

export function initTouch(): void {
  const root = document.createElement('div');
  root.id = 'touch-controls';
  const app = document.getElementById('app')!;
  app.append(root);
  const bar = document.createElement('div');
  bar.id = 'touch-edit-bar';
  bar.hidden = true;
  app.append(bar);
  const pointers = new Map<number, Control>();
  const drags = new Map<number, { id: Control; startX: number; startY: number; placement: Placement; resize: boolean; original: Placement }>();
  let expanded = false;
  let surface = { left: 0, top: 0, width: 1, height: 1 };
  let doneEdit: (() => void) | null = null;
  let draft = defaultLayout();
  let draftOpacity = defaultTouchOpacity;
  let selected: Control = 'stick';
  const renderEditor = () => {
    const opacity = Math.round(draftOpacity * 100);
    bar.innerHTML = `<div class="touch-edit-panel" role="group" aria-label="${t('touch.edit')}">
      <div class="touch-edit-copy"><strong>${t('touch.edit')}</strong><small>${t('touch.editHint')}</small></div>
      <label class="touch-edit-selection"><span>${t('touch.selected')}</span><select data-touch-selected>${(Object.keys(draft) as Control[]).map(id => `<option value="${id}" ${selected === id ? 'selected' : ''}>${t(`touch.${id}`)}</option>`).join('')}</select></label>
      <div class="touch-edit-dimensions"><span>${t('touch.size')}</span><output data-touch-size-output>${draft[selected].size}px</output><small>${t('touch.resizeHint')}</small></div>
      <label class="touch-edit-opacity"><span>${t('touch.opacity')}</span><input type="range" min="${Math.round(TOUCH_LAYOUT.minOpacity * 100)}" max="${Math.round(TOUCH_LAYOUT.maxOpacity * 100)}" step="2" value="${opacity}" data-touch-opacity><output>${opacity}%</output></label>
      <div class="touch-edit-actions"><button type="button" class="touch-edit-btn" data-touch-preset="right">${t('touch.rightHand')}</button><button type="button" class="touch-edit-btn" data-touch-preset="left">${t('touch.leftHand')}</button><button type="button" class="touch-edit-btn" data-touch-edit-reset>${t('touch.editReset')}</button><button type="button" class="touch-edit-btn" data-touch-edit-cancel>${t('touch.cancel')}</button><button type="button" class="touch-edit-btn is-primary" data-touch-edit-done>${t('touch.save')}</button></div>
    </div>`;
  };
  const render = () => {
    resetTouch(); pointers.clear();
    const portrait=innerWidth<=900 && innerHeight>innerWidth;
    const style=getComputedStyle(root),left=parseFloat(style.paddingLeft)||0,top=parseFloat(style.paddingTop)||0;
    const right=parseFloat(style.paddingRight)||0,bottom=parseFloat(style.paddingBottom)||0;
    const width=Math.max(320,innerWidth-left-right);
    const height=Math.max(240,innerHeight*(portrait?TOUCH_LAYOUT.portraitHeight:1)-top-bottom);
    surface={left,top,width,height};
    const layout=resolveTouchLayout(editing?draft:state.settings.touchLayout,width,height,portrait,editing?true:expanded,!editing);
    root.style.setProperty('--touch-opacity',String(editing?draftOpacity:clampTouchOpacity(state.settings.touchOpacity)));
    root.classList.toggle('is-editing',editing);
    root.innerHTML = (Object.keys(layout) as ResolvedControl[]).filter(id => !editing || id !== 'more').map(id => {
      const raw = layout[id]!,p={...raw,x:raw.x+left,y:raw.y+top};
      return `<button class="touch-control touch-${id}${editing&&id===selected?' is-selected':''}" ${id==='more'?`data-touch-more aria-expanded="${expanded}"`:`data-control="${id}"${editing?` aria-pressed="${id===selected}"`:''}`} aria-label="${t(`touch.${id}`)}" style="left:${p.x}px;top:${p.y}px;width:${p.size}px;height:${p.size}px">${id === 'stick' ? '<span class="stick-knob"></span><span class="stick-axis">↔<br>⌄</span>' : `<span>${({ jump: '↑', attack: '✦', interact: '◇', run: '»', roll: '↻', guard: '◈', skill1: 'Ⅰ', skill2: 'Ⅱ', more:expanded?'−':'+' })[id]}</span><small>${t(`touch.${id}`)}</small>`}</button>${editing&&id!=='more'?resizeHandle(id,draft[id].size,Math.max(22,Math.min(root.clientWidth-22,p.x+p.size*.35)),Math.max(22,Math.min(root.clientHeight-22,p.y+p.size*.35)),'touch',id===selected):''}`;
    }).join('');
    root.dataset.viewport = `${innerWidth}x${innerHeight}`;
  };
  const finish = (save = false) => {
    if (!editing) return;
    if (save) {
      state.settings.touchLayout = structuredClone(draft);
      state.settings.touchOpacity = draftOpacity;
      saveState();
    }
    editing = false;
    drags.clear();
    document.body.classList.remove('touch-editing');
    bar.hidden = true;
    resetTouch();
    render();
    const done = doneEdit;
    doneEdit = null;
    done?.();
  };
  beginEdit = (done) => {
    if (editing) { doneEdit = done; return; }
    doneEdit = done;
    editing = true;
    draft = structuredClone(state.settings.touchLayout);
    draftOpacity = clampTouchOpacity(state.settings.touchOpacity);
    selected = 'stick';
    expanded = false;
    drags.clear();
    pointers.clear();
    resetTouch();
    document.body.classList.add('touch-editing');
    renderEditor();
    bar.hidden = false;
    render();
  };
  finishEdit = finish;
  const sync = () => {
    const enabled = state.settings.touchMode === 'on' || (state.settings.touchMode !== 'off' && (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0));
    document.body.classList.toggle('touch-enabled', enabled);
    if (editing) renderEditor();
    render();
  };
  const move = (event: PointerEvent) => {
    if (editing) {
      const drag = drags.get(event.pointerId);
      if (!drag) return;
      event.preventDefault();
      const dx = ((event.clientX - drag.startX) / surface.width) * 100;
      const dy = ((event.clientY - drag.startY) / surface.height) * 100;
      if (drag.resize) {
        const next = resizePlacement(drag.placement,event.clientX-drag.startX,event.clientY-drag.startY);
        draft[drag.id].size = next.size;
        const el = root.querySelector<HTMLElement>(`[data-control="${drag.id}"]`)!;
        el.style.width = el.style.height = `${next.size}px`;
        const handle = root.querySelector<HTMLElement>(`[data-touch-resize="${drag.id}"]`)!;
        positionLiveHandle(handle,el);
        handle.setAttribute('aria-valuenow',String(next.size));
        bar.querySelector('[data-touch-size-output]')!.textContent = `${next.size}px`;
        return;
      }
      const next = movePlacement(drag.placement, dx, dy);
      draft[drag.id].x = next.x;
      draft[drag.id].y = next.y;
      const el = root.querySelector<HTMLElement>(`[data-control="${drag.id}"]`);
      if (el) {
        el.style.left = `${(next.x / 100) * surface.width + surface.left}px`;
        el.style.top = `${(next.y / 100) * surface.height + surface.top}px`;
        const handle = root.querySelector<HTMLElement>(`[data-touch-resize="${drag.id}"]`)!;
        positionLiveHandle(handle,el);
      }
      return;
    }
    const id = pointers.get(event.pointerId);
    if (id !== 'stick') return;
    const el = root.querySelector<HTMLElement>('[data-control="stick"]')!, r = el.getBoundingClientRect();
    const dx = Math.max(-1, Math.min(1, (event.clientX - r.x - r.width / 2) / (r.width * TOUCH.stickRadius)));
    const dy = Math.max(-1, Math.min(1, (event.clientY - r.y - r.height / 2) / (r.height * TOUCH.stickRadius)));
    touchState.left = dx < -TOUCH.stickDeadzone; touchState.right = dx > TOUCH.stickDeadzone; touchState.down = dy > TOUCH.downThreshold;
    touchAdapter.record(touchState);
    el.querySelector<HTMLElement>('.stick-knob')!.style.transform = `translate(${dx * TOUCH.knobTravel}px,${dy * TOUCH.knobTravel}px)`;
  };
  function positionLiveHandle(handle: HTMLElement,el: HTMLElement): void {
    handle.style.left=`${Math.max(22,Math.min(root.clientWidth-22,parseFloat(el.style.left)+parseFloat(el.style.width)*.35))}px`;
    handle.style.top=`${Math.max(22,Math.min(root.clientHeight-22,parseFloat(el.style.top)+parseFloat(el.style.height)*.35))}px`;
  }
  root.addEventListener('pointerdown', event => {
    if (editing) {
      const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-touch-resize]');
      const el = handle ? root.querySelector<HTMLElement>(`[data-control="${handle.dataset.touchResize}"]`) : (event.target as HTMLElement).closest<HTMLElement>('[data-control]');
      if (!el) return;
      event.preventDefault();
      const id = el.dataset.control as Control;
      if ([...drags.values()].some(d => d.id === id)) return;
      (handle || el).setPointerCapture(event.pointerId);
      selected = id;
      root.querySelectorAll('[data-control]').forEach(button => {
        const active = (button as HTMLElement).dataset.control === id;
        button.classList.toggle('is-selected', active);
        button.setAttribute('aria-pressed', String(active));
      });
      renderEditor();
      root.querySelectorAll<HTMLElement>('[data-touch-resize]').forEach(h => { const active=h.dataset.touchResize===id; h.hidden=!active; h.tabIndex=active?0:-1; });
      el.classList.add('dragging');
      // Start at the rendered center, preserving the finger's grab offset after responsive packing.
      const placement = { ...draft[id], x: (parseFloat(el.style.left)-surface.left)/surface.width*100, y: (parseFloat(el.style.top)-surface.top)/surface.height*100 };
      drags.set(event.pointerId, { id, startX: event.clientX, startY: event.clientY, placement, resize: !!handle, original:{...draft[id]} });
      return;
    }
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
    const drag = drags.get(event.pointerId);
    if (drag) {
      drags.delete(event.pointerId);
      if(event.type!=='pointerup') draft[drag.id]={...drag.original};
      root.querySelector(`[data-control="${drag.id}"]`)?.classList.remove('dragging');
      if (drags.size === 0) render();
      return;
    }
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
  bar.addEventListener('pointerdown', event => event.stopPropagation());
  bar.addEventListener('input', event => {
    const input = event.target as HTMLInputElement;
    if (input.hasAttribute('data-touch-selected')) {
      selected = input.value as Control;
      bar.querySelector('[data-touch-size-output]')!.textContent = `${draft[selected].size}px`;
      render(); return;
    }
    if (!input.hasAttribute('data-touch-opacity')) return;
    draftOpacity = clampTouchOpacity(Number(input.value) / 100);
    const output = input.nextElementSibling;
    if (output) output.textContent = `${input.value}%`;
    root.style.setProperty('--touch-opacity', String(draftOpacity));
  });
  bar.addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest('button');
    if (!button) return;
    if (button.hasAttribute('data-touch-edit-done')) finish(true);
    else if (button.hasAttribute('data-touch-edit-cancel')) finish();
    else if (button.dataset.touchPreset) {
      draft = presetLayout(button.dataset.touchPreset as 'right' | 'left');
      render(); renderEditor();
    }
    else if (button.hasAttribute('data-touch-edit-reset')) {
      draft = defaultLayout();
      draftOpacity = TOUCH_LAYOUT.defaultOpacity;
      render();
      renderEditor();
    }
  });
  root.addEventListener('click', event => {
    if (!editing) return;
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-control]');
    if (button) {
      selected = button.dataset.control as Control;
      root.querySelectorAll('[data-control]').forEach(el => {
        const active = (el as HTMLElement).dataset.control === selected;
        el.classList.toggle('is-selected', active); el.setAttribute('aria-pressed', String(active));
      });
      root.querySelectorAll<HTMLElement>('[data-touch-resize]').forEach(h => { const active=h.dataset.touchResize===selected; h.hidden=!active; h.tabIndex=active?0:-1; });
      renderEditor();
    }
  });
  root.addEventListener('keydown',event => {
    const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-touch-resize]');
    if (!editing || !handle || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const id = handle.dataset.touchResize as Control;
    draft[id] = resizePlacement(draft[id],['ArrowRight','ArrowUp'].includes(event.key)?4:-4,0);
    render(); renderEditor(); root.querySelector<HTMLElement>(`[data-touch-resize="${id}"]`)?.focus();
  });
  const screens = document.getElementById('screens')!;
  let previewDrag: { pointer: number; id: Control; el: HTMLElement; startX: number; startY: number; placement: Placement; width: number; height: number; resize: boolean; original: Placement } | null = null;
  screens.addEventListener('pointerdown', event => {
    const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-preview-resize]');
    const el = handle ? screens.querySelector<HTMLElement>(`[data-preview="${handle.dataset.previewResize}"]`) : (event.target as HTMLElement).closest<HTMLElement>('[data-preview]');
    if (!el || previewDrag) return;
    event.preventDefault();
    const id = el.dataset.preview as Control, rect = el.parentElement!.getBoundingClientRect();
    selectPreview(id);
    (handle || el).setPointerCapture(event.pointerId);
    const rendered = el.getBoundingClientRect();
    const placement = { ...state.settings.touchLayout[id], x:(rendered.x+rendered.width/2-rect.x)/rect.width*100, y:(rendered.y+rendered.height/2-rect.y)/rect.height*100 };
    previewDrag = { pointer: event.pointerId, id, el, startX: event.clientX, startY: event.clientY, placement, width: rect.width, height: rect.height, resize: !!handle, original:{...state.settings.touchLayout[id]} };
  });
  screens.addEventListener('pointermove', event => {
    if (!previewDrag || previewDrag.pointer !== event.pointerId) return;
    event.preventDefault();
    const d = previewDrag, p = d.resize ? resizePlacement(d.placement,event.clientX-d.startX,event.clientY-d.startY,PREVIEW_SCALE) : movePlacement(d.placement,(event.clientX-d.startX)/d.width*100,(event.clientY-d.startY)/d.height*100);
    setPreviewPosition(d.el,p);
    positionPreviewHandle(d.id,d.el,p.size);
    updatePreviewInfo(d.id,p);
  });
  const releasePreview = (event: PointerEvent) => {
    if (!previewDrag || previewDrag.pointer !== event.pointerId) return;
    const d = previewDrag; previewDrag = null;
    if (event.type === 'pointerup' && Math.hypot(event.clientX-d.startX,event.clientY-d.startY)>2) {
      if (d.resize) state.settings.touchLayout[d.id].size=resizePlacement(d.original,event.clientX-d.startX,event.clientY-d.startY,PREVIEW_SCALE).size;
      else Object.assign(state.settings.touchLayout[d.id], movePlacement(d.placement,(event.clientX-d.startX)/d.width*100,(event.clientY-d.startY)/d.height*100));
      saveState(); bus.emit('settings:changed');
    }
    refreshPreview();
  };
  for (const name of ['pointerup','pointercancel','lostpointercapture']) screens.addEventListener(name,releasePreview as EventListener);
  screens.addEventListener('click', event => {
    const el = (event.target as HTMLElement).closest<HTMLElement>('[data-preview]');
    if (el) selectPreview(el.dataset.preview as Control);
  });
  screens.addEventListener('keydown',event => {
    const handle=(event.target as HTMLElement).closest<HTMLElement>('[data-preview-resize]');
    if (!handle || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const id=handle.dataset.previewResize as Control;
    state.settings.touchLayout[id]=resizePlacement(state.settings.touchLayout[id],['ArrowRight','ArrowUp'].includes(event.key)?4:-4,0);
    saveState(); bus.emit('settings:changed'); refreshPreview();
  });
  let lastPreview: Element | null = null;
  new MutationObserver(() => {
    const preview=screens.querySelector('.touch-preview');
    if(preview!==lastPreview) {lastPreview=preview; if(preview) requestAnimationFrame(()=>refreshPreview());}
  }).observe(screens,{childList:true,subtree:true});
  window.addEventListener('blur', resetTouch);
  window.addEventListener('resize', () => { drags.clear(); previewDrag = null; if (editing) renderEditor(); render(); refreshPreview(); });
  document.addEventListener('visibilitychange', resetTouch);
  new MutationObserver(() => { if (document.getElementById('screens')!.childElementCount) resetTouch(); }).observe(document.getElementById('screens')!, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  bus.on('settings:changed', sync); onLangChange(() => { render(); if (editing) renderEditor(); }); sync();
}

export function touchSettings(): string {
  const s = state.settings;
  const opacity = Math.round(clampTouchOpacity(s.touchOpacity) * 100);
  return `<div class="panel-section touch-settings"><div class="panel-section-title">${t('touch.title')}</div>
    <p>${t('touch.hint')} ${t('touch.spacing')}</p><label>${t('touch.mode')} <select data-touch-mode>${['auto', 'on', 'off'].map(v => `<option value="${v}" ${s.touchMode === v ? 'selected' : ''}>${t(`touch.${v}`)}</option>`).join('')}</select></label>
    <label class="touch-opacity-setting">${t('touch.opacity')} <input type="range" min="${Math.round(TOUCH_LAYOUT.minOpacity * 100)}" max="${Math.round(TOUCH_LAYOUT.maxOpacity * 100)}" step="2" value="${opacity}" data-touch-opacity><output>${opacity}%</output></label>
    <button class="btn" data-action="editTouch">${t('touch.edit')} · ${t('touch.save')} / ${t('touch.cancel')}</button>
    <p>${t('touch.previewHint')}</p>
    <div class="touch-preview" aria-label="${t('touch.preview')}" style="--touch-opacity:${s.touchOpacity}">${(Object.keys(s.touchLayout) as Control[]).map(id => {
      const p = s.touchLayout[id], size = previewSize(p.size);
      return `<button type="button" data-preview="${id}" aria-label="${t(`touch.${id}`)}" aria-pressed="${id === 'stick'}" style="left:${previewCoordinate(p.x,size)};top:${previewCoordinate(p.y,size)};width:${size}px;height:${size}px">${id === 'stick' ? '✥' : t(`touch.${id}`)}</button>${resizeHandle(id,p.size,0,0,'preview',id==='stick')}`;
    }).join('')}</div>
    <div class="touch-preview-info" aria-live="polite"><strong data-preview-name>${t('touch.stick')}</strong><output data-preview-dimensions>${s.touchLayout.stick.size}px</output><small>${t('touch.resizeHint')}</small></div>
    <button class="btn" data-action="resetTouch">${t('touch.reset')}</button></div>`;
}
function selectPreview(id: Control): void {
  document.querySelectorAll<HTMLElement>('[data-preview]').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.preview===id)));
  document.querySelectorAll<HTMLElement>('[data-preview-resize]').forEach(el => { const active=el.dataset.previewResize===id; el.hidden=!active; el.tabIndex=active?0:-1; });
  const el=document.querySelector<HTMLElement>(`[data-preview="${id}"]`);
  if(el) positionPreviewHandle(id,el,state.settings.touchLayout[id].size);
  updatePreviewInfo(id,state.settings.touchLayout[id]);
}
const PREVIEW_SCALE = 0.6;
const previewSize = (size: number): number => TOUCH_LAYOUT.minSize+(size-TOUCH_LAYOUT.minSize)*PREVIEW_SCALE;
function resizeHandle(id: Control,size: number,x: number,y: number,kind: 'touch' | 'preview',active: boolean): string {
  return `<span class="touch-resize-handle" data-${kind}-resize="${id}" role="slider" aria-label="${t('touch.resize', {name:t(`touch.${id}`)})}" aria-valuemin="${TOUCH_LAYOUT.minSize}" aria-valuemax="${TOUCH_LAYOUT.maxSize}" aria-valuenow="${size}" tabindex="${active?0:-1}" ${active?'':'hidden'} style="left:${x}px;top:${y}px"><span aria-hidden="true">⤡</span></span>`;
}
const previewCoordinate = (percent: number,size: number): string => `clamp(${size/2+2}px, ${percent}%, calc(100% - ${size/2+2}px))`;
function setPreviewPosition(el: HTMLElement,p: Placement): void {
  const size = previewSize(p.size);
  Object.assign(el.style,{left:previewCoordinate(p.x,size),top:previewCoordinate(p.y,size),width:`${size}px`,height:`${size}px`});
}
function positionPreviewHandle(id: Control,el: HTMLElement,size: number): void {
  const handle=document.querySelector<HTMLElement>(`[data-preview-resize="${id}"]`),r=el.getBoundingClientRect(),parent=el.parentElement!.getBoundingClientRect();
  if(handle) {
    handle.style.left=`${Math.max(22,Math.min(parent.width-22,r.x-parent.x+r.width*.85))}px`;
    handle.style.top=`${Math.max(22,Math.min(parent.height-22,r.y-parent.y+r.height*.85))}px`;
    handle.setAttribute('aria-valuenow',String(size));
  }
}
function updatePreviewInfo(id: Control,p: Placement): void {
  const name=document.querySelector('[data-preview-name]'),dimensions=document.querySelector('[data-preview-dimensions]');
  if(name) name.textContent=t(`touch.${id}`);
  if(dimensions) dimensions.textContent=`${p.size}px`;
}
function refreshPreview(): void {
  const preview=document.querySelector<HTMLElement>('.touch-preview');
  if(!preview || preview.clientWidth<240 || preview.clientHeight<240) return;
  const saved=state.settings.touchLayout,scaled=structuredClone(saved);
  Object.values(scaled).forEach(p=>{p.size=previewSize(p.size);});
  const layout=resolveTouchLayout(scaled,preview.clientWidth,preview.clientHeight,false,true,false);
  (Object.keys(saved) as Control[]).forEach(id=>{
    const el=preview.querySelector<HTMLElement>(`[data-preview="${id}"]`),p=layout[id]!;
    if(el) {
      Object.assign(el.style,{left:`${p.x}px`,top:`${p.y}px`,width:`${p.size}px`,height:`${p.size}px`});
      positionPreviewHandle(id,el,saved[id].size);
      if(el.getAttribute('aria-pressed')==='true') updatePreviewInfo(id,saved[id]);
    }
  });
}
export function changeTouch(input: HTMLInputElement): boolean {
  if (input.hasAttribute('data-touch-mode')) state.settings.touchMode = input.value as 'auto' | 'on' | 'off';
  else if (input.hasAttribute('data-touch-opacity')) {
    state.settings.touchOpacity = clampTouchOpacity(Number(input.value) / 100);
    if (input.nextElementSibling) input.nextElementSibling.textContent = `${input.value}%`;
    document.querySelector<HTMLElement>('.touch-preview')?.style.setProperty('--touch-opacity', String(state.settings.touchOpacity));
  } else return false;
  saveState(); bus.emit('settings:changed'); return true;
}
