import { SpriteFrame } from 'cc';

/**
 * In-memory SpriteFrame registry populated from serialized @property references on CandyGame.
 * Allows CandyItem and CandyJar to automatically render real textures from `assets/textures/`
 * without moving files into `assets/resources/`.
 */
export class CandyAssets {
    private static _cache: Map<string, SpriteFrame | null> = new Map();

    public static set(key: string, sf: SpriteFrame | null): void {
        this._cache.set(key, sf);
    }

    public static getCached(key: string): SpriteFrame | null {
        return this._cache.get(key) ?? null;
    }

    public static preloadAll(_paths: string[], onDone?: () => void): void {
        onDone?.();
    }
}
