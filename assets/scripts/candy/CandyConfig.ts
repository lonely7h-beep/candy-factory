export const DESIGN_WIDTH = 750;
export const DESIGN_HEIGHT = 1334;

export enum GameMode {
    Stage = 'stage',
    Endless = 'endless',
}

export enum CandyType {
    Strawberry = 0, // Red circle
    Lemon = 1,      // Yellow rounded square
    Mint = 2,       // Green rounded hexagon
    Bad = 3,        // Burnt cocoa jagged circle -> trash bin
    Rainbow = 4,    // Wild rainbow star -> any jar, +2 progress
}

export interface CandyVisual {
    type: CandyType;
    name: string;
    color: string;
    darkColor: string;
    highlightColor: string;
    outlineColor: string;
    assetKey: string;
}

export interface StageConfig {
    stage: number;
    timeLimit: number;
    speed: number;
    spawnInterval: number;
    badChance: number;
    rainbowChance: number;
    orders: { [key: number]: number }; // CandyType -> required full jars
}

export const PALETTE = {
    bgCream: '#FFF3E6',
    bgStripe: '#F7E3CE',
    gearColor: '#F1D9C0',
    beltBody: '#495264',
    beltStripe: '#5D687D',
    beltRail: '#D9C6B0',
    beltRailDark: '#B39B82',
    outline: '#4A342E',
    cardBg: '#FFFBF5',
    cardShadow: '#E8D4BE',
    heartFull: '#FF4D6D',
    heartEmpty: '#D8CFC6',
    feverGold: '#FFE066',
    feverOrange: '#FFA94D',
    superPink: '#FF5A79',
    trashBody: '#7D6E68',
    trashLid: '#FF9B85',
};

export const CANDY_VISUALS: Record<CandyType, CandyVisual> = {
    [CandyType.Strawberry]: {
        type: CandyType.Strawberry,
        name: '草莓',
        color: '#FF5A79',
        darkColor: '#C73252',
        highlightColor: '#FFD1DC',
        outlineColor: PALETTE.outline,
        assetKey: 'textures/candy_strawberry/spriteFrame',
    },
    [CandyType.Lemon]: {
        type: CandyType.Lemon,
        name: '柠檬',
        color: '#FFD13B',
        darkColor: '#CC9700',
        highlightColor: '#FFF2B2',
        outlineColor: PALETTE.outline,
        assetKey: 'textures/candy_lemon/spriteFrame',
    },
    [CandyType.Mint]: {
        type: CandyType.Mint,
        name: '薄荷',
        color: '#4CD38A',
        darkColor: '#23995B',
        highlightColor: '#C4F7DA',
        outlineColor: PALETTE.outline,
        assetKey: 'textures/candy_mint/spriteFrame',
    },
    [CandyType.Bad]: {
        type: CandyType.Bad,
        name: '焦糖',
        color: '#5A463B',
        darkColor: '#2E221C',
        highlightColor: '#8F7566',
        outlineColor: '#2E221C',
        assetKey: 'textures/candy_bad/spriteFrame',
    },
    [CandyType.Rainbow]: {
        type: CandyType.Rainbow,
        name: '彩虹',
        color: '#FF8FAB',
        darkColor: '#4D96FF',
        highlightColor: '#FFFFFF',
        outlineColor: '#FFFFFF',
        assetKey: 'textures/candy_rainbow/spriteFrame',
    },
};

export const GAME_RULES = {
    jarCapacity: 6,
    initialHp: 3,
    scoreSort: 10,
    scoreDiscard: 15,
    scoreJarFull: 100,
    feverTriggerCombo: 15,
    feverDuration: 5.0,
    feverMultiplier: 2,
    candyRadius: 44,
    beltWidth: 340,
    beltTopY: 365,
    beltBottomY: -335,
    sortZoneY: -225,
    spawnY: 350,
};

export const ENDLESS_RULES = {
    feverTriggerCombo: 10,
    superFeverMultiplier: 3,
    feverDuration: 5.5,
    jarFeverBoost: 3,        // +30% energy per full jar
    milestoneScoreStep: 500, // Every 500 pts converts bad candies to rainbow
    healEveryJars: 4,        // Restore 1 HP every 4 packed jars when HP < 3
};

export const STAGE_CONFIGS: StageConfig[] = [
    {
        stage: 1, timeLimit: 60, speed: 185, spawnInterval: 1.3, badChance: 0.0, rainbowChance: 0.08,
        orders: { [CandyType.Strawberry]: 1, [CandyType.Lemon]: 1 },
    },
    {
        stage: 2, timeLimit: 70, speed: 205, spawnInterval: 1.2, badChance: 0.0, rainbowChance: 0.08,
        orders: { [CandyType.Strawberry]: 1, [CandyType.Lemon]: 1, [CandyType.Mint]: 1 },
    },
    {
        stage: 3, timeLimit: 75, speed: 225, spawnInterval: 1.12, badChance: 0.12, rainbowChance: 0.07,
        orders: { [CandyType.Strawberry]: 2, [CandyType.Lemon]: 1 },
    },
    {
        stage: 4, timeLimit: 80, speed: 245, spawnInterval: 1.04, badChance: 0.15, rainbowChance: 0.08,
        orders: { [CandyType.Strawberry]: 1, [CandyType.Lemon]: 2, [CandyType.Mint]: 1 },
    },
    {
        stage: 5, timeLimit: 85, speed: 265, spawnInterval: 0.96, badChance: 0.16, rainbowChance: 0.12,
        orders: { [CandyType.Strawberry]: 2, [CandyType.Lemon]: 2, [CandyType.Mint]: 1 },
    },
    {
        stage: 6, timeLimit: 90, speed: 285, spawnInterval: 0.9, badChance: 0.18, rainbowChance: 0.12,
        orders: { [CandyType.Strawberry]: 2, [CandyType.Lemon]: 2, [CandyType.Mint]: 2 },
    },
    {
        stage: 7, timeLimit: 95, speed: 305, spawnInterval: 0.84, badChance: 0.18, rainbowChance: 0.1,
        orders: { [CandyType.Strawberry]: 3, [CandyType.Lemon]: 2, [CandyType.Mint]: 2 },
    },
    {
        stage: 8, timeLimit: 100, speed: 325, spawnInterval: 0.78, badChance: 0.2, rainbowChance: 0.1,
        orders: { [CandyType.Strawberry]: 3, [CandyType.Lemon]: 3, [CandyType.Mint]: 2 },
    },
    {
        stage: 9, timeLimit: 105, speed: 345, spawnInterval: 0.74, badChance: 0.2, rainbowChance: 0.12,
        orders: { [CandyType.Strawberry]: 3, [CandyType.Lemon]: 3, [CandyType.Mint]: 3 },
    },
    {
        stage: 10, timeLimit: 110, speed: 370, spawnInterval: 0.68, badChance: 0.22, rainbowChance: 0.14,
        orders: { [CandyType.Strawberry]: 4, [CandyType.Lemon]: 3, [CandyType.Mint]: 3 },
    },
];

export function getDifficulty(score: number): { speed: number; spawnInterval: number; badChance: number; rainbowChance: number } {
    if (score < 100) {
        const t = score / 100;
        return {
            speed: 185 + 40 * t,
            spawnInterval: 1.3 - 0.18 * t,
            badChance: 0.1 * t,
            rainbowChance: 0.06,
        };
    }
    if (score < 300) {
        const t = (score - 100) / 200;
        return {
            speed: 225 + 60 * t,
            spawnInterval: 1.12 - 0.24 * t,
            badChance: 0.15,
            rainbowChance: 0.08,
        };
    }
    if (score < 600) {
        const t = (score - 300) / 300;
        return {
            speed: 285 + 75 * t,
            spawnInterval: 0.88 - 0.18 * t,
            badChance: 0.18,
            rainbowChance: 0.09,
        };
    }
    const t = Math.min(1, (score - 600) / 700);
    return {
        speed: 360 + 95 * t,
        spawnInterval: 0.7 - 0.16 * t,
        badChance: 0.2,
        rainbowChance: 0.1,
    };
}
