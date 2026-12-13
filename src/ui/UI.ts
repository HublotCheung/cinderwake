import { audio } from '../game/audio';
import {
  pauseGame,
  restartCurrentLevel,
  resumeGame,
  showTitle as navigateTitle,
  startLevel,
} from '../game/app';
import { bus } from '../game/bus';
import { resetProgress, saveState, state, totalCleared } from '../game/state';
import { formatTime, getLang, onLangChange, setLang, t } from '../i18n/runtime';
import { LANGS, Lang } from '../i18n';
import { LEVELS } from '../game/levels';

type ScreenName =
  | 'title'
  | 'settings'
  | 'about'
  | 'credits'
  | 'levels'
  | 'story'
  | 'pause'
  | 'results'
  | 'ending';

interface HudData {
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
  private bossBar: HTMLElement;
  private bossName: HTMLElement;
  private bossMeter: HTMLElement;
  private toastLayer: HTMLElement;
  private actLayer: HTMLElement;

  private current: ScreenState | null = null;
  private lastHud: HudData | null = null;
  private bossData: BossData | null = null;
  private muted = false;
  private actTimer: number | null = null;
  private pauseAt = 0;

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
      audio.sfx('uiClick');
      this.pauseFromGame();
    });
    this.hudMute.addEventListener('click', () => {
      audio.sfx('uiClick');
      this.toggleMute();
    });
  }

  private bindBus(): void {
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
    bus.on('hud', (payload) => {
      this.lastHud = payload as HudData;
      this.renderHud();
    });
    bus.on('level:start', () => {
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
    bus.on('game:pause', () => this.showPause());
    bus.on('toast', (payload) => {
      const p = payload as { key: string; vars?: Record<string, string | number>; teal?: boolean; duration?: number };
      this.toast(t(p.key, p.vars), p.teal, p.duration);
    });
    bus.on('mute:toggle', () => this.toggleMute());
    bus.on('boss:start', (payload) => {
      const d = payload as BossData;
      this.bossData = d;
      this.bossBar.classList.add('is-visible');
      this.bossName.textContent = t('level.4.boss');
      this.bossBar.querySelector('.boss-cn')!.textContent = t('level.4.bossCn');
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
      if (event.code === 'KeyM') {
        this.toggleMute();
        return;
      }
      const name = this.current?.name;
      if (!name) {
        if (event.code === 'Escape' || event.code === 'KeyP') {
          const gs = window.__CINDERWAKE__?.game?.scene?.getScene('Game');
          if (gs?.scene?.isActive() && !gs.scene.isPaused()) {
            event.preventDefault();
            pauseGame();
          }
        }
        return;
      }
      const target = event.target as HTMLElement;
      const onButton = target instanceof HTMLButtonElement;
      if (event.code === 'Escape') {
        if (name === 'pause') {
          if (performance.now() - this.pauseAt < 180) return;
          this.handleAction('resume', target);
        } else if (name === 'settings') {
          this.handleAction('back', target);
        } else if (name === 'levels' || name === 'about' || name === 'credits') {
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
      if (name === 'pause' && (event.code === 'KeyP' || event.code === 'Enter')) {
        if (performance.now() - this.pauseAt < 180) return;
        this.handleAction('resume', target);
      }
    });
  }

  // ---------------- actions ----------------

  private handleAction(action: string, el: HTMLElement): void {
    switch (action) {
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

  private beginLevel(index: number): void {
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
  }

  // ---------------- language ----------------

  private onLanguageChanged(): void {
    this.updateStaticTexts();
    this.updateHudLabels();
    this.toast(t('lang.changed'), false, 1600);
    this.rerender();
    if (this.bossData) {
      this.bossName.textContent = t('level.4.boss');
      this.bossBar.querySelector('.boss-cn')!.textContent = t('level.4.bossCn');
    }
  }

  private rerender(): void {
    if (!this.current) return;
    this.showScreen(this.current.name, this.current.data);
  }

  private updateStaticTexts(): void {
    this.bootStatus.textContent = t('boot.tip');
    const cn = this.boot.querySelector('.boot-cn');
    if (cn) cn.textContent = t('title.cn');
    const foot = this.boot.querySelector('.boot-foot');
    if (foot) {
      foot.innerHTML = `<span>© 2026 HUBLOTCHEUNG</span><span>${t('footer.notice')}</span>`;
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
    for (let i = 0; i < d.maxHp; i++) {
      pips.push(`<span class="pip ${i >= d.hp ? 'is-empty' : ''}"></span>`);
    }
    this.hudPips.innerHTML = pips.join('');
    this.hudShards.textContent = String(d.shards);
    this.hudFragments.textContent = `${d.fragments} / 3`;
    this.hudAct.textContent = t(`level.${d.index + 1}.act`);
    this.hudLevel.textContent = t(`level.${d.index + 1}.name`);
    this.hudLevelCn.textContent = t(`level.${d.index + 1}.cn`);
    this.hudFill.style.width = `${Math.round(d.progress * 100)}%`;
    this.hudMute.classList.toggle('is-muted', this.muted);
  }

  // ---------------- screens ----------------

  private showScreen(name: ScreenName, data: Record<string, unknown> = {}): void {
    this.current = { name, data };
    const html = this.renderScreen(name, data);
    const el = document.createElement('div');
    el.className = `screen screen-${name}`;
    el.innerHTML = html;
    this.screens.innerHTML = '';
    this.screens.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-active'));
  }

  private renderScreen(name: ScreenName, data: Record<string, unknown>): string {
    switch (name) {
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

  private menuItem(action: string, labelKey: string, subKey: string, index: number, disabled = false): string {
    return `<button class="menu-item ${disabled ? 'is-disabled' : ''}" data-action="${action}">
      <span class="idx">${String(index).padStart(2, '0')}</span>
      <span class="label">${t(labelKey)}</span>
      <span class="arrow">→</span>
    </button>`;
  }

  private renderTitle(): string {
    const cleared = totalCleared();
    const canContinue = cleared > 0 || state.unlocked > 1;
    let idx = 1;
    return `<div class="title-grid">
      <div class="title-left">
        <div class="title-eyebrow">
          <span class="rule"></span>
          <span class="kicker">${t('title.eyebrow')}</span>
        </div>
        <h1 class="title-word">CINDER<span class="thin">WAKE</span></h1>
        <div class="title-cn">${t('title.cn')}</div>
        <p class="title-tagline">${t('title.tagline').split('\n').join('<br>')}
          <span class="cue">${t('title.cue')}</span>
        </p>
        <div class="title-menu">
          ${canContinue ? this.menuItem('continue', 'menu.continue', 'menu.subContinue', idx++) : ''}
          ${this.menuItem('newGame', 'menu.newGame', 'menu.subNew', idx++)}
          ${this.menuItem('levels', 'menu.levelSelect', 'menu.subLevels', idx++)}
          ${this.menuItem('settings', 'menu.settings', 'menu.subSettings', idx++)}
          ${this.menuItem('about', 'menu.about', 'menu.subAbout', idx++)}
          ${this.menuItem('credits', 'menu.credits', 'menu.subCredits', idx++)}
        </div>
      </div>
      <div class="title-right">
        <div class="top-row">
          ${this.langSwitch()}
          <div class="title-rail">
            <span class="author">HUBLOTCHEUNG</span>
            <span>${t('menu.progress')} — ${t('menu.progressValue', { done: cleared, total: 4 })}</span>
            <span>PHASER 3 · TYPESCRIPT</span>
            <span>${t('common.version')} 1.0</span>
          </div>
        </div>
      </div>
      <div class="title-foot">
        <div class="keys">
          <span><span class="key-cap">A</span><span class="key-cap">D</span>${t('controls.move')}</span>
          <span><span class="key-cap">SPACE</span>${t('controls.jump')}</span>
          <span><span class="key-cap">SHIFT</span>${t('controls.run')}</span>
          <span><span class="key-cap">↓</span>${t('controls.pound')}</span>
          <span><span class="key-cap">ESC</span>${t('controls.pause')}</span>
        </div>
        <div class="copyright">${t('title.footNotice')}<br>${t('title.footLegal')}</div>
      </div>
      <div class="vertical-mark">A HUBLOTCHEUNG ORIGINAL · CINDERWAKE</div>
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
          ${this.toggleRow('settings.shake', 'settings.shakeHint', 'toggleShake', s.shake)}
          ${this.toggleRow('settings.reducedMotion', 'settings.motionHint', 'toggleMotion', s.reducedMotion)}
          ${this.toggleRow('settings.scanlines', 'settings.motionHint', 'toggleScanlines', s.scanlines)}
          <div class="setting-row">
            <div class="setting-label">${t('settings.fullscreen')}</div>
            <div class="setting-control"><button class="btn" data-action="fullscreen">${t('settings.fullscreen')}</button></div>
          </div>
        </div>
        <div class="panel-section">
          <div class="panel-section-title">${t('settings.data')}</div>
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
          )}</div>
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
          <div class="credit-row"><span class="role">${t('about.role')}</span><span class="who">HublotCheung</span></div>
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
          <div class="legal-line" style="color:#8f8677; margin-top:14px">${t('about.ownership')}<br>${t(
            'about.noNintendo',
          )}</div>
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
        <div class="credit-row"><span class="role">${t('credits.design')}</span><span class="who">HublotCheung</span></div>
        <div class="credit-row"><span class="role">${t('credits.code')}</span><span class="who">HublotCheung</span></div>
        <div class="credit-row"><span class="role">${t('credits.art')}</span><span class="who">HublotCheung</span></div>
        <div class="credit-row"><span class="role">${t('credits.music')}</span><span class="who">HublotCheung</span></div>
        <div class="credit-row"><span class="role">${t('credits.qa')}</span><span class="who">HublotCheung</span></div>
        <div class="credit-row"><span class="role">${t('credits.special')}</span><span class="who">${t(
          'credits.specialValue',
        )}</span></div>
        <div class="panel-section">
          <div class="about-body" style="text-align:center; padding-top:18px">
            <p class="strong">${t('credits.authorLine')}</p>
            <p>${t('credits.madeWith')}</p>
            <p style="color:#6d685e; font-family:var(--font-mono); font-size:9px; letter-spacing:.16em">© 2026 HUBLOTCHEUNG · ALL RIGHTS RESERVED</p>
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
      <div class="ending-sign" style="margin-top:26px; color:#4f4b44">© 2026 HUBLOTCHEUNG · ${t(
        'footer.notice',
      )}</div>
    </div>`;
  }

  private showEnding(): void {
    this.hud.classList.remove('is-visible');
    navigateTitle();
    window.setTimeout(() => audio.playMusic('ending'), 260);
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

  private toast(text: string, teal = false, duration = 2000): void {
    if (!text) return;
    const el = document.createElement('div');
    el.className = `toast ${teal ? 'is-teal' : ''}`;
    el.innerHTML = `<span class="toast-dot"></span><span>${text}</span>`;
    this.toastLayer.appendChild(el);
    window.setTimeout(() => {
      el.classList.add('is-out');
      window.setTimeout(() => el.remove(), 340);
    }, duration);
  }
}
