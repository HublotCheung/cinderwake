// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
/// <reference types="vite/client" />
import type Phaser from 'phaser';

declare global {
  interface Window {
    __CINDERWAKE__: {
      game: Phaser.Game;
      startLevel: (index: number) => void;
      setLang: (lang: string) => void;
      ui: unknown;
    };
  }
}

export {};
