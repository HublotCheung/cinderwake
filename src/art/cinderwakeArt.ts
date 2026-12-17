// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import Phaser from 'phaser';

/** Uploaded artwork wins over procedural fallbacks; URLs also work under Pages. */
export async function preloadCinderwakeArt(scene: Phaser.Scene): Promise<void> {
  const base = new URL('art/cinderwake/', document.baseURI);
  const response = await fetch(new URL('art-manifest.json', base));
  if (!response.ok) throw new Error(`Art manifest: HTTP ${response.status}`);
  const manifest = await response.json() as {
    schema: string; assets: { key: string; file: string }[];
  };
  if (manifest.schema !== 'cinderwake-art-kit/v1') throw new Error('Invalid art manifest');
  await new Promise<void>((resolve, reject) => {
    const errors: string[] = [];
    const failed = (file: Phaser.Loader.File) => errors.push(file.key);
    scene.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, failed);
    scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
      scene.load.off(Phaser.Loader.Events.FILE_LOAD_ERROR, failed);
      if (errors.length) reject(new Error(`Missing art: ${errors.join(', ')}`));
      else resolve();
    });
    for (const asset of manifest.assets) {
      scene.load.image(asset.key, new URL(asset.file.replace(/^game-art\//, ''), base).href);
    }
    scene.load.start();
  });
}
