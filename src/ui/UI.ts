// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { audio } from '../game/audio';
import { bus } from '../game/bus';
import { resetProgress, saveState, state, totalCleared } from '../game/state';
import { formatTime, getLang, onLangChange, setLang, t } from '../i18n/runtime';
import { LANGS, Lang } from '../i18n';
import { LEVELS } from '../game/levels';
import { ACHIEVEMENTS, CODEX_IDS, countCollected } from '../game/progression';
import { padState } from '../game/controller';
import { renderAtlas } from './Atlas';
import { touchSettings, changeTouch, defaultLayout, defaultTouchOpacity, enterTouchEdit, endTouchEdit, isTouchEditing } from '../game/touch';
import { collectibleTexture } from '../art/collectibles';
import { type Area } from '../game/submaps';
import type { GameLocation } from '../game/events';
import { combatPanel, combatDock, updateDock, type CombatHud } from './CombatPanel';
import { runPanel, runLabel, type RunLabel } from './RunPanel';
import { furnacePanel, settlementPanel } from './FurnacePanel';
import { fieldOfferPanel } from './FieldOfferPanel';
import type { FieldOffer } from '../entities/AccordJourney';
import type { RouteView } from './Atlas';
import { levelBlueprint } from '../level/provider';
import { TILE } from '../game/config';

const pauseGame = () => bus.emit('command:pause');
const resumeGame = () => bus.emit('command:resume');
const restartCurrentLevel = () => bus.emit('command:restart');
const navigateTitle = () => bus.emit('command:title');
const startLevel = (index: number) => bus.emit('command:start', { index });

type ScreenName =
  | 'title'
  | 'settings'
  | 'about'
  | 'credits'
  | 'levels'
  | 'story'
  | 'pause'
  | 'results'
  | 'briefing'
  | 'journal'
  | 'atlas'
  | 'ending'
  | 'runSetup' | 'furnace' | 'settlement' | 'fieldOffer';

interface HudData {
  flasks?: number;
  combat?: CombatHud;
  attackAmmo: number;
  shieldTime: number;
  hp: number;
  maxHp: number;
  shards: number;
  fragments: number;
  progress: number;
  index: number;
  time: number;
  deaths: number;
}

interface BossData {
  hp: number;
  max: number;
}

interface ScreenState {
  name: ScreenName;
  data: Record<string, unknown>;
}

const ROMAN = ['I', 'II', 'III', 'IV'];

export class UI {
  private screens: HTMLElement;
  private hud: HTMLElement;
  private boot: HTMLElement;
  private bootStatus: HTMLElement;
  private bootProgress: HTMLElement;
  private hudPips: HTMLElement;
  private hudShards: HTMLElement;
  private hudFragments: HTMLElement;
  private hudAct: HTMLElement;
  private hudLevel: HTMLElement;
  private hudLevelCn: HTMLElement;
  private hudFill: HTMLElement;
  private hudMute: HTMLButtonElement;
  private touchLayoutButton: HTMLButtonElement;
  private bossBar: HTMLElement;
  private bossName: HTMLElement;
  private bossMeter: HTMLElement;
  private toastLayer: HTMLElement;
  private dockSignature = '';
  private visitedRooms = new Set<number>();
  private routeSource: { key: string; regions: RouteView['regions']; passages: RouteView['passages'] } | null = null;
  private toastTimer: number | null = null;
  private toastHistory: { text: string; count: number }[] = [];
  private actLayer: HTMLElement;

  private current: ScreenState | null = null;
  private run: RunLabel | null = null;
  private lastHud: HudData | null = null;
  private bossData: BossData | null = null;
  private muted = false;
  private actTimer: number | null = null;
  private pauseAt = 0;
  private powers: HTMLElement;
  private location: GameLocation = { chapter: 0, area: 'main', x: 0, y: 0, active: false };

  constructor() {
    this.screens = document.getElementById('screens')!;
    this.hud = document.getElementById('hud')!;
    this.boot = document.getElementById('boot')!;
    this.bootStatus = document.getElementById('boot-status')!;
    this.bootProgress = document.getElementById('boot-progress')!;
    this.hudPips = document.getElementById('hud-pips')!;
    this.hudShards = document.getElementById('hud-shard-count')!;
    this.hudFragments = document.getElementById('hud-frag-count')!;
    this.hudAct = document.getElementById('hud-act')!;
    this.hudLevel = document.getElementById('hud-level')!;
    this.hudLevelCn = document.getElementById('hud-level-cn')!;
    this.hudFill = document.getElementById('hud-progress-fill')!;
    this.hudMute = document.getElementById('btn-hud-mute') as HTMLButtonElement;
    this.toastLayer = document.getElementById('toast-layer')!;
    this.powers = document.createElement('div');
    this.powers.className = 'hud-powers';
    this.hud.querySelector('.hud-bottom')!.prepend(this.powers);
    const journalButton = document.createElement('button');
    journalButton.className = 'icon-btn journal-trigger';
    journalButton.textContent = '▤';
    journalButton.addEventListener('click', () => this.openJournal());
    this.hud.querySelector('.hud-actions')!.prepend(journalButton);
    const atlasButton = document.createElement('button');
    atlasButton.className = 'icon-btn atlas-trigger';
    atlasButton.textContent = '⌘';
    atlasButton.addEventListener('click', () => this.openAtlas());
    this.hud.querySelector('.hud-actions')!.prepend(atlasButton);
    this.touchLayoutButton = document.createElement('button');
    this.touchLayoutButton.className = 'icon-btn touch-layout-trigger';
    this.touchLayoutButton.textContent = '✥';
    this.touchLayoutButton.setAttribute('aria-label', t('touch.edit'));
    this.touchLayoutButton.addEventListener('click', () => {
      audio.sfx('uiClick');
      this.beginTouchEdit();
    });
    this.hud.querySelector('.hud-actions')!.prepend(this.touchLayoutButton);

    this.bossBar = document.createElement('div');
    this.bossBar.className = 'boss-bar';
    this.bossBar.innerHTML = `
      <div class="boss-caption"><span class="boss-name"></span><span class="boss-cn"></span></div>
      <div class="boss-meter"><i></i></div>
    `;
    this.hud.appendChild(this.bossBar);
    this.bossName = this.bossBar.querySelector('.boss-name')!;
    this.bossMeter = this.bossBar.querySelector('.boss-meter i')!;

    this.actLayer = document.createElement('div');
    this.actLayer.className = 'act-layer';
    document.getElementById('ui-root')!.appendChild(this.actLayer);

    this.applySettings();
    this.bindBus();
    this.bindGlobal();
    this.bindHudButtons();
    onLangChange(() => this.onLanguageChanged());
    this.updateStaticTexts();
  }

  // ---------------- bootstrap ----------------

  private bindHudButtons(): void {
    document.getElementById('btn-hud-pause')!.addEventListener('click', () => {
      if (isTouchEditing()) return;
      audio.sfx('uiClick');
      this.pauseFromGame();
    });
    this.hudMute.addEventListener('click', () => {
      audio.sfx('uiClick');
      this.toggleMute();
    });
  }

  private bindBus(): void {
    bus.on('run:settled', () => { this.hud.classList.remove('is-visible'); this.showScreen('settlement'); });
    bus.on('meta:changed', payload => {
      if (!(payload as { success: boolean }).success) this.toast(t('furnace.failed'));
      this.rerender();
    });
    bus.on('game:location', payload => {
      this.location = payload as GameLocation;
    });
    bus.on('achievement', payload => this.toast(t('journal.earned', { name: t(`achievement.${(payload as { id: string }).id}.name`) }), true, 3800));
    bus.on('controller:action', payload => this.controllerAction((payload as { action: string }).action));
    bus.on('controller:change', payload => {
      const change = payload as { disconnected: boolean };
      if (change.disconnected && !this.current) {
        pauseGame();
        this.toast(t('pad.lost'), false, 3600);
      }
      this.screens.querySelectorAll('[data-pad-status]').forEach(el => el.textContent = this.padLabel());
    });
    bus.on('boot:progress', (payload) => {
      const { p } = payload as { p: number; label: string };
      this.bootProgress.style.width = `${Math.round(p * 100)}%`;
      this.bootStatus.textContent = `${t('common.loading')} ${Math.round(p * 100)}%`;
    });
    bus.on('boot:ready', () => {
      this.bootProgress.style.width = '100%';
      window.setTimeout(() => {
        this.boot.classList.add('is-hidden');
        window.setTimeout(() => {
          this.boot.style.display = 'none';
        }, 750);
        this.showTitleScreen();
      }, 280);
    });
    bus.on('game:blueprint', payload => {
      const next = payload as RunLabel;
      if (next?.seed !== this.run?.seed || next?.chapter !== this.run?.chapter) this.visitedRooms.clear();
      this.run = next;
    });
    bus.on('hud', (payload) => {
      this.lastHud = payload as HudData;
      this.renderHud();
    });
    bus.on('level:start', () => {
      this.clearToast();
      this.screens.innerHTML = '';
      this.current = null;
      this.hud.classList.remove('is-visible');
      this.bossBar.classList.remove('is-visible');
    });
    bus.on('hud:show', () => this.hud.classList.add('is-visible'));
    bus.on('hud:hide', () => this.hud.classList.remove('is-visible'));
    bus.on('level:intro', (payload) => {
      this.showActCard((payload as { index: number }).index);
    });
    bus.on('level:complete', (payload) => {
      this.showResults(payload as Record<string, unknown>);
    });
    bus.on('game:pause', () => {
      if (this.current?.name !== 'atlas' && this.current?.name !== 'journal') this.showPause();
    });
    bus.on('experience:toast', payload => this.toast(String(payload), true, 4500));
    bus.on('experience:forge', () => this.showScreen('furnace', { back: 'pause' }));
    bus.on('experience:offer', payload => this.showScreen('fieldOffer', { offer: payload }));
    bus.on('experience:chosen', () => this.handleAction('resume', this.screens));
    bus.on('experience:build', () => requestAnimationFrame(() =>
      this.screens.querySelector('.combat-equipment')?.scrollIntoView({ block: 'start' })));
    bus.on('toast', (payload) => {
      const p = payload as { key: string; vars?: Record<string, string | number>; teal?: boolean; duration?: number };
      const compactKey = `notice.${p.key}`;
      const compact = t(compactKey, p.vars);
      this.toast(t(p.key, p.vars), p.teal, p.duration, compact === compactKey ? undefined : compact);
    });
    bus.on('mute:toggle', () => this.toggleMute());
    bus.on('boss:start', (payload) => {
      const d = payload as BossData;
      this.bossData = d;
      this.bossBar.classList.add('is-visible');
      this.bossName.textContent = t(`chapter.${this.lastHud?.index ?? 0}.boss`);
      this.bossBar.querySelector('.boss-cn')!.textContent = t(`chapter.${this.lastHud?.index ?? 0}.title`);
      this.updateBossBar();
      this.toast(t('toast.boss'), false, 2200);
    });
    bus.on('boss:hp', (payload) => {
      this.bossData = payload as BossData;
      this.updateBossBar();
    });
    bus.on('boss:phase', (payload) => {
      const { phase } = payload as { phase: number };
      this.toast(t('toast.phase', { n: phase }), false, 2000);
    });
    bus.on('boss:end', () => {
      this.bossBar.classList.remove('is-visible');
      this.bossData = null;
    });
  }

  private updateBossBar(): void {
    if (!this.bossData) return;
    const pct = Math.max(0, this.bossData.hp / this.bossData.max);
    this.bossMeter.style.width = `${pct * 100}%`;
  }

  private bindGlobal(): void {
    this.powers.addEventListener('click', event => {
      const el = (event.target as HTMLElement).closest<HTMLElement>('[data-action]');
      if (el?.dataset.action) this.handleAction(el.dataset.action, el);
    });
    this.screens.addEventListener('click', (event) => {
      const target = (event.target as HTMLElement).closest('[data-action], [data-lang]') as HTMLElement | null;
      if (!target) return;
      if (target.dataset.lang) {
        audio.sfx('uiClick');
        setLang(target.dataset.lang as Lang);
        return;
      }
      const action = target.dataset.action;
      if (!action) return;
      audio.sfx(action === 'back' ? 'uiBack' : 'uiClick');
      this.handleAction(action, target);
    });

    this.screens.addEventListener('input', (event) => {
      const input = event.target as HTMLInputElement;
      if (changeTouch(input)) return;
      if (!input.dataset.setting) return;
      const value = Number(input.value) / 100;
      if (input.dataset.setting === 'music') {
        state.settings.music = value;
        audio.setMusicVolume(value);
      } else if (input.dataset.setting === 'sfx') {
        state.settings.sfx = value;
        audio.setSfxVolume(value);
      }
      saveState();
    });

    window.addEventListener('keydown', (event) => {
      if (isTouchEditing()) {
        if (event.code === 'Escape') { event.preventDefault(); endTouchEdit(); }
        return;
      }
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      if (event.code === 'KeyQ' && !event.repeat) {
        if (!this.current || this.current.name === 'pause') { event.preventDefault(); this.openAtlas(); return; }
        if (this.current.name === 'atlas') { this.handleAction('back', this.screens); return; }
      }
      if (event.code === 'Tab' && !this.current) {
        event.preventDefault();
        this.openJournal();
        return;
      }
      if (event.code === 'KeyM') {
        this.toggleMute();
        return;
      }
      const name = this.current?.name;
      if (!name) {
        if (event.code === 'Escape' || event.code === 'KeyP') {
          event.preventDefault();
          pauseGame();
        }
        return;
      }
      const target = event.target as HTMLElement;
      const onButton = target instanceof HTMLButtonElement;
      if (event.code === 'Escape') {
        if (name === 'pause' || name === 'fieldOffer') {
          if (performance.now() - this.pauseAt < 180) return;
          this.handleAction('resume', target);
        } else if (name === 'settings') {
          this.handleAction('back', target);
        } else if (name === 'levels' || name === 'about' || name === 'credits' || name === 'journal' || name === 'atlas' || name === 'briefing') {
          this.handleAction('back', target);
        } else if (name === 'story') {
          this.handleAction('storySkip', target);
        } else if (name === 'ending') {
          this.handleAction('menu', target);
        }
        return;
      }
      if (name === 'story' && !onButton && (event.code === 'Enter' || event.code === 'Space' || event.code === 'ArrowRight')) {
        event.preventDefault();
        this.handleAction('storyNext', target);
        return;
      }
      if (name === 'pause' && (event.code === 'KeyP' || (event.code === 'Enter' && !onButton))) {
        if (performance.now() - this.pauseAt < 180) return;
        this.handleAction('resume', target);
      }
    });
  }

  // ---------------- actions ----------------

  private handleAction(action: string, el: HTMLElement): void {
    switch (action) {
      case 'titleControls': {
        const panel = this.screens.querySelector<HTMLElement>('#title-controls-panel');
        if (panel) {
          panel.hidden = !panel.hidden;
          el.setAttribute('aria-expanded', String(!panel.hidden));
          if (!panel.hidden) panel.scrollIntoView({ block: 'nearest' });
        }
        break;
      }
      case 'fieldChoice':
        bus.emit('command:fieldChoice', el.dataset.id);
        break;
      case 'swap':
        bus.emit('command:swap');
        break;
      case 'furnace':
        this.showScreen('furnace');
        break;
      case 'purchase':
        bus.emit('command:purchase', { kind: el.dataset.kind, id: el.dataset.id });
        break;
      case 'resumeRun':
        bus.emit('command:resumeRun');
        break;
      case 'heal':
        bus.emit('command:heal'); break;
      case 'build':
        pauseGame(); bus.emit('experience:build'); break;
      case 'combatEquip':
      case 'combatActive':
      case 'combatMutation':
      case 'combatScroll':
        bus.emit('command:equipment', action === 'combatEquip' ? { slot: el.dataset.slot, id: el.dataset.id || null } :
          action === 'combatActive' ? { active: el.dataset.slot } :
          action === 'combatScroll' ? { school: el.dataset.school } : { mutation: el.dataset.id });
        this.rerender();
        break;
      case 'resetTouch':
        state.settings.touchLayout = defaultLayout();
        state.settings.touchOpacity = defaultTouchOpacity;
        this.persistSettings(); this.rerender();
        break;
      case 'editTouch':
        this.beginTouchEdit();
        break;
      case 'atlasArea':
        this.showScreen('atlas', { ...this.current?.data, area: el.dataset.area, zoom: 1.5 });
        break;
      case 'journal':
        this.openJournal();
        break;
      case 'atlas':
        this.openAtlas();
        break;
      case 'atlasChapter':
        this.showScreen('atlas', { ...this.current?.data, chapter: Number(el.dataset.index), area: 'main' });
        break;
      case 'atlasZoom':
        this.showScreen('atlas', { ...this.current?.data, zoom: Number(el.dataset.zoom) });
        break;
      case 'journalTab':
        this.showScreen('journal', { ...this.current?.data, tab: el.dataset.tab });
        break;
      case 'enterChapter':
        this.beginLevel(Number(this.current?.data.index ?? 0), true);
        break;
      case 'seeded': {
        const params = new URLSearchParams(location.search);
        this.showScreen('runSetup', { seed: params.get('seed') ?? '', chapter: Number(params.get('chapter') ?? 0), cell: Number(params.get('cell') ?? state.metaProgression.difficultyCell) });
        break;
      }
      case 'beginRun': {
        const seed = this.screens.querySelector<HTMLInputElement>('#run-seed')?.value.trim().slice(0, 64) || Date.now().toString(36);
        const index = Number(this.screens.querySelector<HTMLSelectElement>('#run-chapter')?.value ?? 0);
        if (!Number.isInteger(index) || index < 0 || index >= state.unlocked) break;
        const cell = Number(this.screens.querySelector<HTMLSelectElement>('#run-cell')?.value ?? 0);
        bus.emit('command:start', { index, request: { mode: 'seeded', seed, cell } });
        break;
      }
      case 'copySeed': {
        if (this.run?.mode !== 'seeded') break;
        const url = new URL(location.href);
        url.searchParams.set('seed', this.run.seed);
        url.searchParams.set('chapter', String(this.run.chapter));
        url.searchParams.set('cell', String(this.run.cell ?? 0));
        if (!navigator.clipboard) { this.toast(t('run.copyFailed'), false); break; }
        void navigator.clipboard?.writeText(url.href).then(
          () => this.toast(t('run.copied'), true),
          () => this.toast(t('run.copyFailed'), false),
        );
        break;
      }
      case 'newGame':
      case 'startJourney':
        this.showStory('intro', 0);
        break;
      case 'continue': {
        const idx = state.levels.findIndex((l) => !l.cleared);
        this.beginLevel(idx === -1 ? 0 : idx);
        break;
      }
      case 'levels':
        if (this.current?.name === 'pause') {
          this.navigateToTitle();
          this.showLevels('title');
        } else {
          this.showLevels('title');
        }
        break;
      case 'settings':
        this.showSettings(this.current?.name === 'pause' ? 'pause' : 'title');
        break;
      case 'about':
        this.showAbout(this.current?.name === 'ending' ? 'ending' : 'title');
        break;
      case 'credits':
        this.showCredits(this.current?.name === 'ending' ? 'ending' : 'title');
        break;
      case 'back': {
        const back = (this.current?.data.back as ScreenName) ?? 'title';
        if (back === 'pause') this.showPause();
        else if (back === 'ending') this.showEnding();
        else this.showTitleScreen();
        break;
      }
      case 'resume':
        this.screens.innerHTML = '';
        this.current = null;
        this.hud.classList.add('is-visible');
        resumeGame();
        break;
      case 'restart':
        this.screens.innerHTML = '';
        this.current = null;
        restartCurrentLevel();
        break;
      case 'quit':
        this.navigateToTitle();
        break;
      case 'level': {
        const idx = Number(el.dataset.index ?? 0);
        if (idx < 0 || idx >= LEVELS.length) return;
        if (idx + 1 > state.unlocked) return;
        this.beginLevel(idx);
        break;
      }
      case 'nextLevel': {
        if (this.run?.mode === 'seeded') { bus.emit('command:resumeRun'); break; }
        const idx = Number(this.current?.data.index ?? 0);
        if (idx >= LEVELS.length - 1) {
          this.showStory('outro', 0);
        } else {
          this.beginLevel(idx + 1);
        }
        break;
      }
      case 'replay': {
        const idx = Number(this.current?.data.index ?? 0);
        if (this.run?.mode === 'seeded') { bus.emit('command:start', { index: idx, request: { mode: 'seeded', seed: this.run.seed, cell: this.run.cell } }); break; }
        this.beginLevel(idx);
        break;
      }
      case 'finale':
        this.showStory('outro', 0);
        break;
      case 'storyNext': {
        const kind = (this.current?.data.kind as 'intro' | 'outro') ?? 'intro';
        const step = Number(this.current?.data.step ?? 0);
        const last = kind === 'intro' ? 3 : 2;
        if (step + 1 >= last) {
          if (kind === 'intro') this.beginLevel(0);
          else this.showEnding();
        } else {
          this.showStory(kind, step + 1);
        }
        break;
      }
      case 'storySkip': {
        const kind = (this.current?.data.kind as 'intro' | 'outro') ?? 'intro';
        if (kind === 'intro') this.beginLevel(0);
        else this.showEnding();
        break;
      }
      case 'toggleShake':
        state.settings.shake = !state.settings.shake;
        this.persistSettings();
        this.rerender();
        break;
      case 'quality':
        state.settings.quality = state.settings.quality === 'high' ? 'medium' : state.settings.quality === 'medium' ? 'low' : 'high';
        this.persistSettings(); this.rerender(); break;
      case 'frameRate':
        state.settings.frameRate = state.settings.frameRate === 60 ? 30 : 60;
        this.persistSettings(); this.rerender(); break;
      case 'particles':
        state.settings.particles = state.settings.particles === 'full' ? 'low' : state.settings.particles === 'low' ? 'off' : 'full';
        this.persistSettings(); this.rerender(); break;
      case 'toggleAutoHit':
        state.settings.autoHit = !state.settings.autoHit;
        this.persistSettings();
        this.rerender();
        break;
      case 'toggleTelemetry':
        state.settings.localTelemetry = !state.settings.localTelemetry;
        this.persistSettings(); this.rerender(); break;
      case 'telemetryClear':
        bus.emit('command:telemetryClear'); break;
      case 'telemetryExport':
        bus.emit('command:telemetryExport'); break;
      case 'toggleMotion':
        state.settings.reducedMotion = !state.settings.reducedMotion;
        this.persistSettings();
        this.rerender();
        break;
      case 'toggleScanlines':
        state.settings.scanlines = !state.settings.scanlines;
        this.persistSettings();
        this.rerender();
        break;
      case 'fullscreen':
        this.toggleFullscreen();
        break;
      case 'resetProgress': {
        if (el.dataset.armed === '1') {
          resetProgress();
          this.toast(t('settings.resetDone'));
          this.showTitleScreen();
          navigateTitle();
        } else {
          el.dataset.armed = '1';
          el.textContent = t('settings.resetConfirm');
        }
        break;
      }
      case 'menu':
        this.navigateToTitle();
        break;
      default:
        break;
    }
  }

  private beginLevel(index: number, enter = false): void {
    if (!enter) {
      this.hud.classList.remove('is-visible');
      this.showScreen('briefing', { index, back: 'title' });
      return;
    }
    this.screens.innerHTML = '';
    this.current = null;
    this.screens.classList.remove('is-dim');
    this.hud.classList.remove('is-visible');
    startLevel(index);
  }

  private navigateToTitle(): void {
    this.screens.innerHTML = '';
    this.current = null;
    this.hud.classList.remove('is-visible');
    this.bossBar.classList.remove('is-visible');
    navigateTitle();
    audio.playMusic('title');
    this.showTitleScreen();
  }

  private pauseFromGame(): void {
    pauseGame();
  }

  /** Freeze the field, dismiss the pause surface and arrange touch controls directly. */
  private beginTouchEdit(): void {
    if (isTouchEditing()) return;
    const previous = this.current;
    if (previous && previous.name !== 'settings') return;
    if (!previous && !this.hud.classList.contains('is-visible')) return;
    const hudVisible = this.hud.classList.contains('is-visible');
    if (!previous) pauseGame();
    this.screens.innerHTML = '';
    this.current = null;
    this.hud.classList.add('is-visible');
    enterTouchEdit(() => {
      this.hud.classList.toggle('is-visible', hudVisible);
      if (previous) this.showScreen(previous.name, previous.data);
      else resumeGame();
    });
  }

  private toggleMute(): void {
    this.muted = !this.muted;
    audio.setMuted(this.muted);
    this.hudMute.classList.toggle('is-muted', this.muted);
    this.toast(this.muted ? t('toast.muted') : t('toast.soundOn'), false, 900);
  }

  private toggleFullscreen(): void {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => undefined);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
    }
  }

  private persistSettings(): void {
    saveState();
    this.applySettings();
  }

  private applySettings(): void {
    document.body.classList.toggle('no-scanlines', !state.settings.scanlines);
    document.body.classList.toggle('reduced-motion', state.settings.reducedMotion);
    audio.setMusicVolume(state.settings.music);
    audio.setSfxVolume(state.settings.sfx);
    bus.emit('settings:changed');
  }

  // ---------------- language ----------------

  private onLanguageChanged(): void {
    this.updateStaticTexts();
    this.updateHudLabels();
    this.toast(t('lang.changed'), false, 1600);
    this.rerender();
    if (this.bossData) {
      this.bossName.textContent = t(`chapter.${this.lastHud?.index ?? 0}.boss`);
      this.bossBar.querySelector('.boss-cn')!.textContent = t(`chapter.${this.lastHud?.index ?? 0}.title`);
    }
  }

  private rerender(): void {
    if (!this.current) return;
    this.showScreen(this.current.name, this.current.data);
  }

  private updateStaticTexts(): void {
    this.hud.querySelector('.journal-trigger')?.setAttribute('aria-label', t('journal.title'));
    this.hud.querySelector('.atlas-trigger')?.setAttribute('aria-label', t('map.title'));
    document.getElementById('btn-hud-pause')!.setAttribute('aria-label', t('hud.pause'));
    this.touchLayoutButton.setAttribute('aria-label', t('touch.edit'));
    this.hudMute.setAttribute('aria-label', t('hud.mute'));
    this.bootStatus.textContent = t('boot.tip');
    const cn = this.boot.querySelector('.boot-cn');
    if (cn) cn.textContent = t('title.cn');
    const foot = this.boot.querySelector('.boot-foot');
    if (foot) {
      foot.innerHTML = `<span>© 2026 Hublot_Cheung</span><span>${t('footer.notice')}</span>`;
    }
  }

  // ---------------- HUD ----------------

  private updateHudLabels(): void {
    if (!this.lastHud) return;
    this.renderHud();
  }

  private renderHud(): void {
    const d = this.lastHud;
    if (!d) return;
    const pips: string[] = [];
    for (let i = 0; i < Math.min(d.maxHp, 8); i++) {
      pips.push(`<span class="pip ${i >= d.hp ? 'is-empty' : ''}"></span>`);
    }
    // Large Bulwark builds must not push the rest of the mobile HUD offscreen.
    this.hudPips.innerHTML = d.maxHp > 8 || !Number.isInteger(d.hp) ?
      `<span class="health-value">HP ${Number(d.hp.toFixed(2))} / ${d.maxHp}</span>` : pips.join('');
    this.hudPips.setAttribute('aria-label', `HP ${d.hp} / ${d.maxHp}`);
    this.hudShards.textContent = String(d.shards);
    this.hudFragments.textContent = `${d.fragments} / 3`;
    this.hudAct.textContent = t(`level.${d.index + 1}.act`);
    this.hudLevel.textContent = t(`level.${d.index + 1}.name`);
    this.hudLevelCn.textContent = t(`level.${d.index + 1}.cn`);
    this.hudFill.style.width = `${Math.round(d.progress * 100)}%`;
    this.hudMute.classList.toggle('is-muted', this.muted);
    // Rebuild the dock only when the loadout changes; timers update in place every tick.
    const dock = combatDock(d.combat, d.flasks, d.attackAmmo > 0, d.shieldTime > 0);
    if (dock.signature !== this.dockSignature) {
      this.dockSignature = dock.signature;
      this.powers.innerHTML = dock.html;
      this.powers.querySelectorAll<HTMLCanvasElement>('canvas[data-texture]').forEach(canvas => {
        bus.emit('command:portrait', { canvas, key: canvas.dataset.texture! });
      });
    }
    updateDock(this.powers, d.combat, d.shieldTime);
  }

  // ---------------- screens ----------------

  /** The seeded route is deterministic, so the map regenerates the room order
   * from the run seed; rooms actually entered this session are remembered. */
  private routeView(): RouteView | undefined {
    const run = this.run;
    if (!run || run.mode !== 'seeded' || !run.seed) return undefined;
    const key = `${run.chapter}:${run.seed}:${run.cell ?? 0}`;
    if (this.routeSource?.key !== key) {
      const room = levelBlueprint(run.chapter, 'main', { mode: 'seeded', seed: run.seed, cell: run.cell }).room;
      this.routeSource = { key, regions: room.regions ?? [], passages: room.passages ?? [] };
      this.visitedRooms.clear();
    }
    const { regions, passages } = this.routeSource;
    const onRoute = this.location.active && this.location.chapter === run.chapter && this.location.area === 'main';
    const px = this.location.x / TILE;
    const current = onRoute ? regions.findIndex(r => px >= r.x && px < r.x + r.width) : -1;
    if (current >= 0) this.visitedRooms.add(current);
    return { regions, passages, current, visited: [...this.visitedRooms] };
  }

  private showScreen(name: ScreenName, data: Record<string, unknown> = {}): void {
    this.clearToast();
    if (name === 'title') this.toastHistory = [];
    this.current = { name, data };
    const html = this.renderScreen(name, data);
    const el = document.createElement('div');
    el.className = `screen screen-${name}`;
    el.innerHTML = html;
    this.screens.innerHTML = '';
    this.screens.appendChild(el);
    el.querySelectorAll<HTMLCanvasElement>('canvas[data-texture]').forEach(canvas => {
      const key = canvas.dataset.texture!;
      bus.emit('command:portrait', { canvas, key });
    });
    requestAnimationFrame(() => {
      el.classList.add('is-active');
      if (name === 'atlas') {
        const viewport = el.querySelector<HTMLElement>('.atlas-scroll');
        const focus = el.querySelector('[data-map-player]') ?? el.querySelector('[data-map-passage]') ?? el.querySelector('.route-room.is-current');
        if (viewport && focus) {
          const v = viewport.getBoundingClientRect(), p = focus.getBoundingClientRect();
          viewport.scrollLeft += p.x + p.width / 2 - v.x - v.width / 2;
          viewport.scrollTop += p.y + p.height / 2 - v.y - v.height / 2;
        }
      }
      if (padState.connected) el.querySelector<HTMLElement>(
        name === 'title' ? '.menu-item.is-primary' : 'button:not(:disabled)',
      )?.focus();
    });
  }

  private renderScreen(name: ScreenName, data: Record<string, unknown>): string {
    switch (name) {
      case 'fieldOffer': return fieldOfferPanel(data.offer as FieldOffer);
      case 'furnace': return furnacePanel(data.back === 'pause');
      case 'settlement': return settlementPanel();
      case 'runSetup':
        return runPanel(String(data.seed ?? ''), Number(data.chapter ?? 0), state.unlocked, Number(data.cell ?? state.metaProgression.difficultyCell));
      case 'atlas':
        return renderAtlas(Number(data.chapter ?? 0), Number(data.zoom ?? 1), (data.area ?? 'main') as Area, this.location, this.routeView());
      case 'journal':
        return this.renderJournal(data);
      case 'briefing':
        return this.renderBriefing(Number(data.index ?? 0));
      case 'title':
        return this.renderTitle();
      case 'settings':
        return this.renderSettings(data);
      case 'about':
        return this.renderAbout(data);
      case 'credits':
        return this.renderCredits(data);
      case 'levels':
        return this.renderLevels(data);
      case 'story':
        return this.renderStory(data);
      case 'pause':
        return this.renderPause();
      case 'results':
        return this.renderResults(data);
      case 'ending':
        return this.renderEnding();
      default:
        return '';
    }
  }

  showTitleScreen(): void {
    this.showScreen('title');
    this.hud.classList.remove('is-visible');
    this.bossBar.classList.remove('is-visible');
  }

  private langSwitch(): string {
    const current = getLang();
    return `<div class="lang-switch">${LANGS.map(
      (l) => `<button data-lang="${l}" class="${l === current ? 'is-active' : ''}">${t(
        l === 'zh-CN' ? 'lang.shortZhCN' : l === 'zh-TW' ? 'lang.shortZhTW' : 'lang.shortEn',
      )}</button>`,
    ).join('')}</div>`;
  }

  private menuItem(action: string, labelKey: string, index: number, primary = false): string {
    return `<button class="menu-item ${primary ? 'is-primary' : ''}" data-action="${action}">
      <span class="idx" aria-hidden="true">${String(index).padStart(2, '0')}</span>
      <span class="label">${t(labelKey)}</span>
      <span class="arrow" aria-hidden="true">→</span>
    </button>`;
  }

  private renderTitle(): string {
    const cleared = totalCleared();
    const canContinue = cleared > 0 || state.unlocked > 1;
    let idx = 1;
    return `<div class="title-grid">
      <header class="title-top">
        <div class="title-edition"><span class="sigil" aria-hidden="true"></span><span>${t('accord.title')}<small>v6.0.0</small></span></div>
        <div class="title-right">${this.langSwitch()}</div>
      </header>
      <main class="title-main">
        <div class="title-left">
        <div class="title-eyebrow">
          <span class="rule"></span>
          <span class="kicker">${t('title.cue')}</span>
        </div>
        <h1 class="title-word">CINDER<span class="thin">WAKE</span></h1>
        <div class="title-cn">${t('title.cn')}</div>
        <p class="title-tagline">${t('title.tagline').split('\n').join('<br>')}</p>
        <div class="title-progress"><span class="title-progress-lights" aria-hidden="true">${[0, 1, 2, 3].map(n => `<i class="${n < cleared ? 'is-lit' : ''}"></i>`).join('')}</span><span>${t('menu.progressValue', { done: cleared, total: 4 })}</span></div>
        </div>
        <nav class="title-menu" aria-label="${t('title.journey')}">
          <div class="title-menu-heading">${t('title.journey')}</div>
          <div class="title-start">
            ${state.runState ? this.menuItem('resumeRun', 'run.resume', idx++, true) : ''}
            ${this.menuItem('seeded', 'run.title', idx++, !state.runState)}
            ${canContinue ? this.menuItem('continue', 'menu.continue', idx++) : ''}
            ${this.menuItem('newGame', 'menu.newGame', idx++)}
          </div>
          <div class="title-library">
            <button data-action="furnace">${t('furnace.title')}</button>
            <button data-action="levels">${t('menu.levelSelect')}</button>
            <button data-action="journal">${t('journal.title')}</button>
          </div>
        </nav>
      </main>
      <footer class="title-foot">
        <div class="title-footer-row">
          <nav class="title-utilities" aria-label="${t('title.information')}">
            <button data-action="settings">${t('menu.settings')}</button>
            <button data-action="about">${t('menu.about')}</button>
            <button data-action="credits">${t('menu.credits')}</button>
          </nav>
          <button class="title-controls-toggle" data-action="titleControls" aria-expanded="false" aria-controls="title-controls-panel">${t('controls.title')}<span aria-hidden="true">＋</span></button>
        </div>
        <section id="title-controls-panel" class="title-controls-panel" aria-label="${t('controls.title')}" hidden>
          <div><h2>${t('title.keyboard')}</h2><p>${t('controls.hint')}</p></div>
          <div><h2>${t('title.touch')}</h2><p>${t('title.touchHint')}</p></div>
          <div><h2>${t('title.controller')}</h2><p>${t('controls.gamepad')}</p><p class="title-pad-status" data-pad-status>${this.padLabel()}</p></div>
        </section>
        <div class="title-legal"><span>© 2026 Hublot_Cheung</span><span>${t('title.footLegal')}</span></div>
      </footer>
    </div>`;
  }

  private renderStory(data: Record<string, unknown>): string {
    const kind = (data.kind as 'intro' | 'outro') ?? 'intro';
    const step = Number(data.step ?? 0) + 1;
    const last = kind === 'intro' ? 3 : 2;
    const dots = Array.from({ length: last }, (_, i) => `<i class="${i + 1 === step ? 'is-on' : ''}"></i>`).join('');
    const isLast = step >= last;
    return `<div class="story-wrap">
      <div class="story-text">
        <div class="story-chapter">${t(`story.${kind}.chapter`)}</div>
        <h2>${t(`story.${kind}.${step}.title`)}<span class="cn">${
          t(`story.${kind}.subtitle`)
        }</span></h2>
        <p class="story-body">${t(`story.${kind}.${step}.body`)}</p>
        <div class="story-nav">
          <button class="btn ${isLast ? 'is-primary' : ''}" data-action="storyNext">
            ${isLast ? t(`story.${kind}.next`) : t('common.next')} →
          </button>
          <div class="story-dots">${dots}</div>
        </div>
      </div>
      <button class="story-skip" data-action="storySkip">${t(kind === 'intro' ? 'story.skip' : 'common.skip')}</button>
    </div>`;
  }

  private renderSettings(data: Record<string, unknown>): string {
    const back = (data.back as ScreenName) ?? 'title';
    const s = state.settings;
    return `<div class="panel-screen">
      <div class="panel">
        <div class="panel-head">
          <div>
            <div class="kicker">${t('settings.sub')}</div>
            <h2>${t('settings.title')}</h2>
          </div>
          <button class="close-btn" data-action="back">×</button>
        </div>
        <div class="panel-section">
          <div class="panel-section-title">${t('settings.language')}</div>
          <div class="setting-row">
            <div class="setting-label">${t('settings.language')}<small>?lang=zh-CN · zh-TW · en</small></div>
            <div class="setting-control">${this.langSwitch()}</div>
          </div>
        </div>
        <div class="panel-section">
          <div class="panel-section-title">${t('settings.audio')}</div>
          <div class="setting-row">
            <div class="setting-label">${t('settings.music')}</div>
            <div class="setting-control"><input type="range" min="0" max="100" value="${Math.round(
              s.music * 100,
            )}" data-setting="music" /></div>
          </div>
          <div class="setting-row">
            <div class="setting-label">${t('settings.sfx')}</div>
            <div class="setting-control"><input type="range" min="0" max="100" value="${Math.round(
              s.sfx * 100,
            )}" data-setting="sfx" /></div>
          </div>
        </div>
        <div class="panel-section">
          <div class="panel-section-title">${t('settings.visuals')}</div>
          ${(['quality','frameRate','particles'] as const).map(key=>`<div class="setting-row"><div class="setting-label">${t(`settings.${key}`)}</div><div class="setting-control"><button class="btn" data-action="${key}">${key==='frameRate'?s[key]:t(`settings.value.${s[key]}`)}</button></div></div>`).join('')}
          ${this.toggleRow('settings.shake', 'settings.shakeHint', 'toggleShake', s.shake)}
          ${this.toggleRow('settings.reducedMotion', 'settings.motionHint', 'toggleMotion', s.reducedMotion)}
          ${this.toggleRow('settings.scanlines', 'settings.motionHint', 'toggleScanlines', s.scanlines)}
          <div class="setting-row">
            <div class="setting-label">${t('settings.fullscreen')}</div>
            <div class="setting-control"><button class="btn" data-action="fullscreen">${t('settings.fullscreen')}</button></div>
          </div>
        </div>
        <div class="panel-section">
          ${touchSettings()}
          ${this.toggleRow('settings.autoHit', 'settings.autoHitHint', 'toggleAutoHit', s.autoHit)}
          <div class="panel-section-title">${t('settings.data')}</div>
          ${this.toggleRow('settings.telemetry', 'settings.telemetryHint', 'toggleTelemetry', s.localTelemetry)}
          <div class="setting-row"><button class="btn" data-action="telemetryExport">${t('settings.telemetryExport')}</button><button class="btn" data-action="telemetryClear">${t('settings.telemetryClear')}</button></div>
          <div class="setting-row">
            <div class="setting-label">${t('settings.resetProgress')}</div>
            <div class="setting-control"><button class="btn is-danger" data-action="resetProgress">${t(
              'settings.resetProgress',
            )}</button></div>
          </div>
        </div>
        <div class="panel-section">
          <div class="panel-section-title">${t('controls.title')}</div>
          <div class="about-body" style="font-size:11px; line-height:2.1">${t('controls.hint')}<br>${t(
            'controls.gamepad',
          )}<br><strong data-pad-status>${this.padLabel()}</strong></div>
        </div>
        <div class="panel-actions">
          <button class="btn is-primary" data-action="back">${t('common.back')}</button>
        </div>
      </div>
      <span data-back="${back}" hidden></span>
    </div>`;
  }

  private toggleRow(labelKey: string, hintKey: string, action: string, value: boolean): string {
    return `<div class="setting-row">
      <div class="setting-label">${t(labelKey)}<small>${t(hintKey)}</small></div>
      <div class="setting-control">
        <div class="seg">
          <button class="${!value ? 'is-active' : ''}" data-action="${action}">${t('common.off')}</button>
          <button class="${value ? 'is-active' : ''}" data-action="${action}">${t('common.on')}</button>
        </div>
      </div>
    </div>`;
  }

  private renderAbout(data: Record<string, unknown>): string {
    const back = (data.back as ScreenName) ?? 'title';
    return `<div class="panel-screen">
      <div class="panel">
        <div class="panel-head">
          <div>
            <div class="kicker">CINDERWAKE · 烬醒</div>
            <h2>${t('about.title')}</h2>
            <div class="cn-sub">${t('about.sub')}</div>
          </div>
          <button class="close-btn" data-action="back">×</button>
        </div>
        <div class="about-body">
          <p>${t('about.body.1')}</p>
          <p>${t('about.body.2')}</p>
        </div>
        <div class="panel-section">
          <div class="panel-section-title">CINDERWAKE</div>
          <div class="credit-row"><span class="role">${t('about.role')}</span><span class="who">Hublot_Cheung</span></div>
          <div class="credit-row"><span class="role">${t('about.engine')}</span><span class="who">${t(
            'about.engineValue',
          )}</span></div>
          <div class="credit-row"><span class="role">${t('about.art')}</span><span class="who">${t(
            'about.artValue',
          )}</span></div>
          <div class="credit-row"><span class="role">${t('about.audio')}</span><span class="who">${t(
            'about.audioValue',
          )}</span></div>
          <div class="credit-row"><span class="role">${t('about.contact')}</span><span class="who"><a class="about-link" href="https://github.com/HublotCheung/cinderwake" target="_blank" rel="noopener">github.com/HublotCheung/cinderwake</a></span></div>
        </div>
        <div class="legal">
          <div class="legal-title">${t('about.copyrightTitle')} · 版权声明</div>
          <div class="legal-line">${t('about.copyrightZhCN')}</div>
          <div class="legal-line">${t('about.copyrightZhTW')}</div>
          <div class="legal-line">${t('about.copyrightEn')}</div>
          <div class="legal-line" style="color:#8f8677; margin-top:14px">${t('about.ownership')}</div>
        </div>
        <div class="panel-actions">
          <button class="btn is-primary" data-action="back">${t('common.back')}</button>
        </div>
      </div>
      <span data-back="${back}" hidden></span>
    </div>`;
  }

  private renderCredits(data: Record<string, unknown>): string {
    const back = (data.back as ScreenName) ?? 'title';
    return `<div class="panel-screen">
      <div class="panel">
        <div class="panel-head">
          <div>
            <div class="kicker">${t('credits.sub')}</div>
            <h2>${t('credits.title')}</h2>
          </div>
          <button class="close-btn" data-action="back">×</button>
        </div>
        <div class="credit-row"><span class="role">${t('credits.design')}</span><span class="who">Hublot_Cheung</span></div>
        <div class="credit-row"><span class="role">${t('credits.code')}</span><span class="who">Hublot_Cheung</span></div>
        <div class="credit-row"><span class="role">${t('credits.art')}</span><span class="who">Hublot_Cheung</span></div>
        <div class="credit-row"><span class="role">${t('credits.music')}</span><span class="who">Hublot_Cheung</span></div>
        <div class="credit-row"><span class="role">${t('credits.qa')}</span><span class="who">Hublot_Cheung</span></div>
        <div class="credit-row"><span class="role">${t('credits.special')}</span><span class="who">${t(
          'credits.specialValue',
        )}</span></div>
        <div class="panel-section">
          <div class="about-body" style="text-align:center; padding-top:18px">
            <p class="strong">${t('credits.authorLine')}</p>
            <p>${t('credits.madeWith')}</p>
            <p style="color:#6d685e; font-family:var(--font-mono); font-size:9px; letter-spacing:.16em">© 2026 Hublot_Cheung · ALL RIGHTS RESERVED</p>
          </div>
        </div>
        <div class="panel-actions">
          <button class="btn is-primary" data-action="back">${t('common.back')}</button>
        </div>
      </div>
      <span data-back="${back}" hidden></span>
    </div>`;
  }

  private renderLevels(data: Record<string, unknown>): string {
    const cards = LEVELS.map((lvl, i) => {
      const rec = state.levels[i];
      const locked = i + 1 > state.unlocked;
      const fragments = rec.fragments ?? 0;
      return `<button class="level-card ${locked ? 'is-locked' : ''}" data-action="level" data-index="${i}">
        <span class="num">${ROMAN[i]}</span>
        <span>
          <span class="nm">${t(`level.${i + 1}.name`)}</span>
          <span class="nm-cn">${t(`level.${i + 1}.cn`)}</span>
        </span>
        <span class="meta">
          ${locked ? t('common.locked') : rec.bestTime ? t('levelSelect.best', { time: formatTime(rec.bestTime) }) : '—'}
          <br><span class="frag">${t('levelSelect.fragments', { n: fragments })}</span>
        </span>
        <span class="go">${locked ? '' : '→'}</span>
      </button>`;
    }).join('');
    return `<div class="panel-screen">
      <div class="panel">
        <div class="panel-head">
          <div>
            <div class="kicker">${t('levelSelect.sub')}</div>
            <h2>${t('levelSelect.title')}</h2>
          </div>
          <button class="close-btn" data-action="back">×</button>
        </div>
        <div class="level-grid">${cards}</div>
        <div class="panel-actions">
          <button class="btn" data-action="back">${t('common.back')}</button>
          <span style="flex:1"></span>
          <span class="kicker" style="align-self:center">${t('menu.progressValue', {
            done: totalCleared(),
            total: 4,
          })}</span>
        </div>
      </div>
      <span data-back="${(data.back as string) ?? 'title'}" hidden></span>
    </div>`;
  }

  private renderPause(): string {
    const d = this.lastHud;
    return `<div class="panel-screen">
      <div class="panel pause-panel">
        <div class="panel-head">
          <div>
            <div class="kicker">${t('pause.sub')}</div>
            <h2>${t('pause.title')}</h2>
          </div>
          <button class="close-btn" data-action="resume">×</button>
        </div>
        ${runLabel(this.run)}
        ${this.renderToastHistory()}
        ${combatPanel(d?.combat, this.run?.mode === 'seeded')}
        <div class="pause-stats">
          <div class="pause-stat"><div class="k">${t('results.time')}</div><div class="v">${formatTime(
            d?.time ?? 0,
          )}</div></div>
          <div class="pause-stat"><div class="k">${t('results.shards')}</div><div class="v">${
            d?.shards ?? 0
          }</div></div>
          <div class="pause-stat"><div class="k">${t('results.fragments')}</div><div class="v">${
            d?.fragments ?? 0
          }<small> / 3</small></div></div>
        </div>
        <div class="panel-actions" style="flex-direction:column; align-items:stretch; gap:8px">
          <button class="btn is-primary" data-action="resume">${t('pause.resume')}</button>
          <button class="btn" data-action="restart">${t('pause.restart')}</button>
          <button class="btn" data-action="settings">${t('pause.settings')}</button>
          <button class="btn" data-action="journal">${t('journal.title')}</button>
          <button class="btn" data-action="atlas">${t('map.title')}</button>
          <button class="btn" data-action="levels">${t('pause.levelSelect')}</button>
          <button class="btn is-danger" data-action="quit">${t('pause.quit')}</button>
        </div>
      </div>
    </div>`;
  }

  private showPause(): void {
    this.pauseAt = performance.now();
    this.hud.classList.remove('is-visible');
    this.showScreen('pause', { back: 'pause' });
  }

  private renderResults(data: Record<string, unknown>): string {
    const index = Number(data.index ?? 0);
    const last = Boolean(data.last);
    const fragments = Number(data.fragments ?? 0);
    return `<div class="panel-screen">
      <div class="panel results-panel">
        <div class="result-banner"><span class="shard-glyph"></span>${t('results.cleared')} · ${t(
          `level.${index + 1}.act`,
        )}</div>
        <div class="result-title">${t(`level.${index + 1}.name`)}</div>
        <div class="result-sub">${t(`level.${index + 1}.cn`)}</div>
        <p class="chapter-resolution">${t(`chapter.${index}.resolved`)}</p>
        <div class="stats-grid">
          <div class="stat"><div class="k">${t('results.time')}</div><div class="v">${formatTime(
            Number(data.time ?? 0),
          )}${data.newBest ? `<small> ★</small>` : ''}</div></div>
          <div class="stat"><div class="k">${t('results.shards')}</div><div class="v">${Number(
            data.shards ?? 0,
          )}</div></div>
          <div class="stat"><div class="k">${t('results.fragments')}</div><div class="v">${fragments}<small> / 3</small></div></div>
          <div class="stat"><div class="k">${t('results.deaths')}</div><div class="v">${Number(
            data.deaths ?? 0,
          )}</div></div>
        </div>
        <div class="result-fragment-line">
          <span class="frag-glyph"></span>
          ${fragments >= 3 ? t('results.fragmentAll') : t('results.fragmentSome')}
        </div>
        <div class="panel-actions">
          <button class="btn is-primary" data-action="${last ? 'finale' : 'nextLevel'}">${t(
            last ? 'results.finale' : 'results.next',
          )} →</button>
          <button class="btn" data-action="replay">${t('results.replay')}</button>
          <button class="btn" data-action="menu">${t('common.menu')}</button>
        </div>
      </div>
    </div>`;
  }

  private showResults(data: Record<string, unknown>): void {
    this.hud.classList.remove('is-visible');
    this.bossBar.classList.remove('is-visible');
    this.showScreen('results', data);
  }

  private renderEnding(): string {
    return `<div class="ending-wrap">
      <div class="kicker">${t('ending.kicker')}</div>
      <h1 class="ending-title">${t('ending.title')}</h1>
      <div class="ending-cn">${t('ending.cn')}</div>
      <p class="ending-body">${t('ending.body')}</p>
      <div class="ending-sign">${t('ending.sign')}</div>
      <div class="ending-actions">
        <button class="btn is-primary" data-action="credits">${t('ending.credits')} →</button>
        <button class="btn" data-action="replay">${t('ending.replay')}</button>
        <button class="btn" data-action="menu">${t('ending.menu')}</button>
      </div>
      <div class="ending-sign" style="margin-top:26px; color:#4f4b44">© 2026 Hublot_Cheung · ${t(
        'footer.notice',
      )}</div>
    </div>`;
  }

  private showEnding(): void {
    this.hud.classList.remove('is-visible');
    navigateTitle();
    audio.playMusic('ending');
    this.showScreen('ending', {});
  }

  private showStory(kind: 'intro' | 'outro', step: number): void {
    this.hud.classList.remove('is-visible');
    this.showScreen('story', { kind, step });
  }

  private showAbout(back: ScreenName): void {
    this.showScreen('about', { back });
  }

  private showCredits(back: ScreenName): void {
    this.showScreen('credits', { back });
  }

  private showLevels(back: ScreenName): void {
    this.showScreen('levels', { back });
  }

  private showSettings(back: ScreenName): void {
    this.showScreen('settings', { back });
  }

  // ---------------- act card + toast ----------------

  private padLabel(): string {
    return t(padState.connected ? `pad.${padState.family}` : 'pad.off');
  }

  private controllerAction(action: string): void {
    if (isTouchEditing()) {
      if (action === 'back' || action === 'pause') endTouchEdit();
      return;
    }
    if (!this.current) {
      if (action === 'heal') bus.emit('command:heal');
      if (action === 'build') { pauseGame(); bus.emit('experience:build'); }
      if (action === 'pause') pauseGame();
      if (action === 'journal') this.openJournal();
      return;
    }
    if (action === 'pause' && this.current.name === 'pause') {
      this.handleAction('resume', this.screens);
      return;
    }
    if (action === 'back') {
      const button = this.screens.querySelector<HTMLButtonElement>('[data-action="back"], [data-action="resume"], [data-action="storySkip"], [data-action="menu"]');
      button?.click();
      return;
    }
    const controls = Array.from(this.screens.querySelectorAll<HTMLElement>('button:not(:disabled):not(.is-locked), input, select, a[href]'));
    if (!controls.length) return;
    const focused = document.activeElement as HTMLElement;
    const index = controls.indexOf(focused);
    if (action === 'confirm') {
      const primary = this.current.name === 'title' ?
        this.screens.querySelector<HTMLElement>('.menu-item.is-primary') : null;
      (index < 0 ? primary ?? controls[0] : focused).click();
      return;
    }
    if (!['up', 'down', 'left', 'right'].includes(action)) return;
    if (focused instanceof HTMLInputElement && focused.type === 'range' && (action === 'left' || action === 'right')) {
      focused.value = String(Math.max(0, Math.min(100, Number(focused.value) + (action === 'right' ? 5 : -5))));
      focused.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    const direction = action === 'up' || action === 'left' ? -1 : 1;
    const next = controls[(index + direction + controls.length) % controls.length];
    next.focus();
    next.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  private openJournal(): void {
    let back = this.current?.name === 'pause' ? 'pause' : 'title';
    if (!this.current) { pauseGame(); back = 'pause'; }
    this.showScreen('journal', { back, tab: 'collection' });
  }

  private openAtlas(): void {
    let back = this.current?.name === 'pause' ? 'pause' : 'title';
    if (!this.current) { pauseGame(); back = 'pause'; }
    this.showScreen('atlas', { back, ...this.location, zoom: 1 });
  }

  private renderBriefing(index: number): string {
    return `<div class="panel-screen chapter-${index}"><div class="panel briefing-panel">
      <div class="kicker">${t('accord.title')} · ${t('hero.name')}</div>
      <div class="briefing-number">${ROMAN[index]}</div>
      <h2>${t(`chapter.${index}.title`)}</h2>
      <div class="cn-sub">${t(`level.${index + 1}.name`)}</div>
      <p class="story-body">${t(`chapter.${index}.body`)}</p>
      <div class="warden-dossier"><span class="kicker">${t(`chapter.${index}.boss`)}</span><p>${t(`chapter.${index}.strategy`)}</p></div>
      <div class="panel-actions"><button class="btn is-primary" data-action="enterChapter">${t('common.start')} →</button>
      <button class="btn" data-action="back">${t('common.back')}</button></div>
    </div></div>`;
  }

  private renderJournal(data: Record<string, unknown>): string {
    const tab = String(data.tab ?? 'collection');
    const entry = (name: string, body: string, unlocked: boolean, mark: string, texture = '', detail = '') => `<article class="journal-card ${unlocked ? 'is-found' : 'is-undiscovered'}">
      ${texture ? `<canvas class="codex-portrait" width="78" height="66" data-texture="${texture}" aria-hidden="true"></canvas>` : `<span class="journal-glyph">${unlocked ? mark : '◇'}</span>`}
      <div><h3>${name}</h3><p>${unlocked ? body : t('journal.locked')}</p>${detail}</div></article>`;
    let body = '';
    let summary = '';
    if (tab === 'collection') {
      summary = t('journal.count', { n: countCollected('memory') + countCollected('relic') + countCollected('seal'), total: 24 });
      body = LEVELS.map((level, chapter) => {
        let memory = 0, relic = 0;
        const items = level.entities.filter(e => e.type === 'memory' || e.type === 'relic').map(e => {
          const ordinal = e.type === 'memory' ? memory++ : relic++;
          const lore = `${e.type}.${chapter * (e.type === 'memory' ? 3 : 2) + ordinal}`;
          const found = state.journal.collected.includes(e.id ?? `${e.type}:${chapter}:${e.x}:${e.y}`);
          const pieces = found ? 3 : state.journal.fragments.filter(id => id.startsWith(`fragment:${e.id}:`)).length;
          return entry(e.type === 'memory' ? t(`${lore}.name`) : t(lore).split(' · ')[0], t(lore), found, '', collectibleTexture(e.id!),
            e.type === 'memory' ? `<span class="fragment-progress">${t('collect.pieces', { n: pieces })}</span>` : '');
        }).join('');
        return `<section class="journal-chapter"><h3>${t(`chapter.${chapter}.title`)}</h3><div class="journal-grid">${items}
          ${entry(t('journal.seal'), t(`chapter.${chapter}.resolved`), state.journal.collected.includes(`seal:${chapter}`), '', `artifact-seal-${chapter}`)}</div></section>`;
      }).join('');
    } else if (tab === 'achievements') {
      summary = t('journal.count', { n: state.journal.achievements.length, total: ACHIEVEMENTS.length });
      body = `<div class="journal-grid">${ACHIEVEMENTS.map(id => {
        const earned = state.journal.achievements.includes(id);
        return `<article class="journal-card ${earned ? 'is-found' : ''}"><span class="journal-glyph">${earned ? '✦' : '◇'}</span><div><h3>${t(`achievement.${id}.name`)}</h3><p>${t(`achievement.${id}.body`)}</p></div></article>`;
      }).join('')}</div>`;
    } else {
      summary = t('journal.count', { n: CODEX_IDS.filter(id => state.journal.discovered.includes(id)).length, total: CODEX_IDS.length });
      body = `<div class="journal-grid">${CODEX_IDS.map(id => {
        const found = state.journal.discovered.includes(id);
        const texture = ['guardian','bomber','shield','summoner','spiker'].includes(id) ? `${id}-0-0` : id.startsWith('boss') ? `warden-${id.slice(4)}-0` : id === 'rook' ? 'rook-idle0' : ['relic', 'attack', 'invincible'].includes(id) ? `power-${id}` : `${id}-0`;
        return entry(found ? t(`codex.${id}.name`) : '???', t(`codex.${id}.body`), found, id.startsWith('boss') ? '♜' : '✧', texture);
      }).join('')}</div>`;
    }
    return `<div class="panel-screen"><div class="panel journal-panel"><div class="panel-head"><div>
      <div class="kicker">${t('hero.name')} · ${t('journal.sub')}</div><h2>${t('journal.title')}</h2></div><button class="close-btn" data-action="back">×</button></div>
      <nav class="journal-tabs">${['collection', 'achievements', 'codex'].map(id => `<button class="btn ${tab === id ? 'is-primary' : ''}" data-action="journalTab" data-tab="${id}">${t(`journal.${id}`)}</button>`).join('')}</nav>
      <div class="journal-summary">${summary}</div>${body}
      <div class="journal-footer">© 2026 Hublot_Cheung · ${t('footer.notice')}</div>
      <button class="btn" data-action="back">${t('common.back')}</button></div></div>`;
  }

  private showActCard(index: number): void {
    if (this.actTimer) window.clearTimeout(this.actTimer);
    const roman = ROMAN[index] ?? 'I';
    const el = document.createElement('div');
    el.className = 'screen screen-act is-active act-card-layer';
    el.innerHTML = `<div class="act-card">
      <div class="act-roman">${roman}</div>
      <div class="act-rule"></div>
      <div class="act-name">${t(`level.${index + 1}.name`)}</div>
      <div class="act-cn">${t(`level.${index + 1}.cn`)}</div>
      <div class="act-objective"><span class="k">${t('menu.progress')}</span>${t(
        `level.${index + 1}.objective`,
      )}</div>
      <div class="act-tip">${t(`level.${index + 1}.tip`)}</div>
    </div>`;
    this.actLayer.innerHTML = '';
    this.actLayer.appendChild(el);
    this.actTimer = window.setTimeout(() => {
      el.classList.remove('is-active');
      window.setTimeout(() => {
        if (el.parentElement) el.remove();
      }, 500);
    }, 3400);
  }

  private clearToast(): void {
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = null;
    this.toastLayer.replaceChildren();
  }

  private renderToastHistory(): string {
    if (!this.toastHistory.length) return '';
    // Build text nodes before serializing: notification content is never HTML.
    const details = document.createElement('details');
    details.className = 'panel-section notification-history';
    const summary = document.createElement('summary');
    summary.textContent = t('notice.history');
    const list = document.createElement('ol');
    for (const item of this.toastHistory) {
      const li = document.createElement('li');
      li.textContent = `${item.text}${item.count > 1 ? ` ×${item.count}` : ''}`;
      list.appendChild(li);
    }
    details.append(summary, list);
    return details.outerHTML;
  }

  private toast(text: string, teal = false, duration = 2000, compact = text): void {
    if (!text) return;
    const last = this.toastHistory[0];
    if (last?.text === text) last.count++;
    else this.toastHistory.unshift({ text, count: 1 });
    this.toastHistory.length = Math.min(this.toastHistory.length, 12);
    this.clearToast();
    const el = document.createElement('div');
    el.className = `toast ${teal ? 'is-teal' : ''}`;
    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    dot.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'toast-label';
    label.textContent = compact;
    el.append(dot, label);
    const count = this.toastHistory[0].count;
    if (count > 1) {
      const badge = document.createElement('span');
      badge.className = 'toast-count';
      badge.textContent = `×${count}`;
      el.appendChild(badge);
    }
    el.setAttribute('aria-label', `${text}${count > 1 ? ` ×${count}` : ''}`);
    this.toastLayer.appendChild(el);
    this.toastTimer = window.setTimeout(() => {
      el.classList.add('is-out');
      this.toastTimer = window.setTimeout(() => this.clearToast(), 180);
    }, Math.min(duration, 2400));
  }
}
