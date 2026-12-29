import {
    _decorator,
    Component,
    Node,
    Label,
    Graphics,
    Sprite,
    SpriteFrame,
    Font,
    Color,
    UITransform,
    UIOpacity,
    Button,
    Vec2,
    Vec3,
    Layers,
    view,
    ResolutionPolicy,
    tween,
    Camera,
    Mask,
} from 'cc';
import {
    CANDY_VISUALS,
    CandyType,
    DESIGN_HEIGHT,
    DESIGN_WIDTH,
    ENDLESS_RULES,
    GAME_RULES,
    GameMode,
    PALETTE,
    STAGE_CONFIGS,
    StageConfig,
    getDifficulty,
} from './CandyConfig';
import { CandyAudio } from './CandyAudio';
import { drawCandyShape, drawGear } from './CandyDrawer';
import { CandyAssets } from './CandyAssets';
import { CandyItem } from './CandyItem';
import { CandyJar, JarSprites } from './CandyJar';

const { ccclass, property } = _decorator;

type GameState = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

@ccclass('CandyGame')
export class CandyGame extends Component {
    // --- Scene sprites ---
    @property(SpriteFrame) bgFactory: SpriteFrame | null = null;
    @property(SpriteFrame) bgFactoryFever: SpriteFrame | null = null;
    @property(SpriteFrame) beltSurfaceTile: SpriteFrame | null = null;
    @property(SpriteFrame) beltRailFrame: SpriteFrame | null = null;
    @property(SpriteFrame) machineChute: SpriteFrame | null = null;
    @property(SpriteFrame) gearBig: SpriteFrame | null = null;
    @property(SpriteFrame) gearSmall: SpriteFrame | null = null;
    @property(SpriteFrame) propPipeElbow: SpriteFrame | null = null;

    // --- Candy sprites ---
    @property(SpriteFrame) candyStrawberry: SpriteFrame | null = null;
    @property(SpriteFrame) candyLemon: SpriteFrame | null = null;
    @property(SpriteFrame) candyMint: SpriteFrame | null = null;
    @property(SpriteFrame) candyBad: SpriteFrame | null = null;
    @property(SpriteFrame) candyRainbow: SpriteFrame | null = null;

    // --- Jar & Trash sprites ---
    @property(SpriteFrame) jarBodyBack: SpriteFrame | null = null;
    @property(SpriteFrame) jarGlassFront: SpriteFrame | null = null;
    @property(SpriteFrame) jarLidGold: SpriteFrame | null = null;
    @property(SpriteFrame) jarLabelCard: SpriteFrame | null = null;
    @property(SpriteFrame) jarFillStrawberry: SpriteFrame | null = null;
    @property(SpriteFrame) jarFillLemon: SpriteFrame | null = null;
    @property(SpriteFrame) jarFillMint: SpriteFrame | null = null;
    @property(SpriteFrame) trashBinBody: SpriteFrame | null = null;
    @property(SpriteFrame) trashBinLid: SpriteFrame | null = null;

    // --- UI sprites ---
    @property(SpriteFrame) uiCardPill: SpriteFrame | null = null;
    @property(SpriteFrame) uiPopupPanel: SpriteFrame | null = null;
    @property(SpriteFrame) uiBtnPink: SpriteFrame | null = null;
    @property(SpriteFrame) uiBtnGreen: SpriteFrame | null = null;
    @property(SpriteFrame) uiFeverBarBg: SpriteFrame | null = null;
    @property(SpriteFrame) uiFeverBarFill: SpriteFrame | null = null;
    @property(SpriteFrame) uiLogoTitle: SpriteFrame | null = null;
    @property(SpriteFrame) iconHeartFull: SpriteFrame | null = null;
    @property(SpriteFrame) iconHeartEmpty: SpriteFrame | null = null;
    @property(SpriteFrame) iconStarCoin: SpriteFrame | null = null;
    @property(SpriteFrame) iconSoundOn: SpriteFrame | null = null;
    @property(SpriteFrame) iconSoundOff: SpriteFrame | null = null;
    @property(SpriteFrame) iconPause: SpriteFrame | null = null;
    @property(SpriteFrame) uiBubbleNext: SpriteFrame | null = null;
    @property(SpriteFrame) iconStarGold: SpriteFrame | null = null;
    @property(SpriteFrame) iconStarEmpty: SpriteFrame | null = null;
    @property(SpriteFrame) iconModeStage: SpriteFrame | null = null;
    @property(SpriteFrame) iconModeEndless: SpriteFrame | null = null;
    @property(SpriteFrame) uiComboBurst: SpriteFrame | null = null;
    @property(SpriteFrame) uiSortFrame: SpriteFrame | null = null;

    // --- VFX sprites ---
    @property(SpriteFrame) vfxSparkle: SpriteFrame | null = null;
    @property(SpriteFrame) vfxConfetti: SpriteFrame | null = null;
    @property(SpriteFrame) vfxPuff: SpriteFrame | null = null;
    @property(SpriteFrame) vfxDot: SpriteFrame | null = null;

    // --- Custom Font ---
    @property(Font) gameFont: Font | null = null;

    // --- Mode & Run State ---
    private _state: GameState = 'title';
    private _mode: GameMode = GameMode.Stage;
    private _currentStageIndex = 0; // 0-based
    private _unlockedStage = 1;     // 1-based
    private _stageTimeLeft = 60;
    private _orderDone: { [key: number]: number } = {};

    private _score = 0;
    private _bestScore = 0;
    private _combo = 0;
    private _maxCombo = 0;
    private _jarsPacked = 0;
    private _hp = GAME_RULES.initialHp;
    private _feverMeter = 0;
    private _feverTier = 0; // 0 = normal, 1 = FEVER x2, 2 = SUPER x3
    private _feverTimer = 0;
    private _nextMilestoneScore = ENDLESS_RULES.milestoneScoreStep;

    private _beltOffset = 0;
    private _spawnTimer = 0.5;
    private _nextCandyType: CandyType = CandyType.Strawberry;
    private _candyIdSeq = 0;
    private _candies: CandyItem[] = [];
    private _jars: CandyJar[] = [];

    // Layers & UI refs
    private _rootShake: Node | null = null;
    private _feverBgOpacity: UIOpacity | null = null;
    private _hurtFlashGfx: Graphics | null = null;
    private _hurtFlashOpacity: UIOpacity | null = null;
    private _gearLeft: Node | null = null;
    private _gearRight: Node | null = null;
    private _chuteNode: Node | null = null;
    private _nextBubbleNode: Node | null = null;
    private _beltStripesGfx: Graphics | null = null;
    private _beltTileNodes: Node[] = [];
    private _sortZoneGfx: Graphics | null = null;
    private _sortZoneSprite: Sprite | null = null;
    private _feverFrameGfx: Graphics | null = null;
    private _candyLayer: Node | null = null;
    private _vfxLayer: Node | null = null;
    private _nextPreviewGfx: Graphics | null = null;
    private _nextPreviewSprite: Sprite | null = null;
    private _scoreLabel: Label | null = null;
    private _comboNode: Node | null = null;
    private _comboBurstGfx: Graphics | null = null;
    private _comboBurstSprite: Sprite | null = null;
    private _comboLabel: Label | null = null;
    private _stageHudNode: Node | null = null;
    private _stageOrderLabel: Label | null = null;
    private _feverBarNode: Node | null = null;
    private _feverFillGfx: Graphics | null = null;
    private _feverMaskTf: UITransform | null = null;
    private _feverBanner: Node | null = null;
    private _feverBannerLabel: Label | null = null;
    private _heartGfxNodes: Graphics[] = [];
    private _heartSprites: Sprite[] = [];
    private _soundSprite: Sprite | null = null;
    private _soundLabel: Label | null = null;
    private _trashNode: Node | null = null;
    private _trashLidNode: Node | null = null;

    // Overlays
    private _titleOverlay: Node | null = null;
    private _titleCardNode: Node | null = null;
    private _titleStageSub: Label | null = null;
    private _titleEndlessSub: Label | null = null;
    private _pauseOverlay: Node | null = null;
    private _pauseCardNode: Node | null = null;
    private _gameOverOverlay: Node | null = null;
    private _gameOverCardNode: Node | null = null;
    private _resultTitleLabel: Label | null = null;
    private _finalScoreLabel: Label | null = null;
    private _statsLabel: Label | null = null;
    private _resultPrimaryLabel: Label | null = null;
    private _starNodes: Node[] = [];

    private _pulseTime = 0;
    private _feverSparkleTimer = 0;
    private _jarHintTimer = 0;
    private _chutePopping = false;

    protected onLoad(): void {
        view.setDesignResolutionSize(DESIGN_WIDTH, DESIGN_HEIGHT, ResolutionPolicy.SHOW_ALL);
        const camNode = this.node.getChildByName('Camera');
        if (camNode) {
            const cam = camNode.getComponent(Camera);
            if (cam) {
                cam.orthoHeight = DESIGN_HEIGHT / 2;
                cam.clearColor = new Color(PALETTE.bgCream);
            }
        }

        try {
            const savedBest = localStorage.getItem('candy_factory_best');
            if (savedBest) this._bestScore = parseInt(savedBest, 10) || 0;
            const savedStage = localStorage.getItem('candy_factory_stage');
            if (savedStage) {
                this._unlockedStage = Math.max(1, Math.min(STAGE_CONFIGS.length, parseInt(savedStage, 10) || 1));
                this._currentStageIndex = this._unlockedStage - 1;
            }
        } catch {
            // ignore storage errors
        }

        CandyAssets.set(CANDY_VISUALS[CandyType.Strawberry].assetKey, this.candyStrawberry);
        CandyAssets.set(CANDY_VISUALS[CandyType.Lemon].assetKey, this.candyLemon);
        CandyAssets.set(CANDY_VISUALS[CandyType.Mint].assetKey, this.candyMint);
        CandyAssets.set(CANDY_VISUALS[CandyType.Bad].assetKey, this.candyBad);
        CandyAssets.set(CANDY_VISUALS[CandyType.Rainbow].assetKey, this.candyRainbow);

        this.buildSceneUI();
        this.showTitle();
    }

    protected update(dt: number): void {
        if (this._state === 'paused') return;

        this._pulseTime += dt;

        // Ambient gears rotate (speed up during FEVER / SUPER!)
        const gearMult = this._feverTier >= 2 ? 3.5 : this._feverTier === 1 ? 2.4 : 1.0;
        if (this._gearLeft) this._gearLeft.angle += dt * 18 * gearMult;
        if (this._gearRight) this._gearRight.angle -= dt * 14 * gearMult;

        // Dispenser chute gentle breathing animation
        if (this._chuteNode && !this._chutePopping) {
            const bx = 1.0 + Math.sin(this._pulseTime * 2.8) * 0.032;
            const by = 1.0 - Math.sin(this._pulseTime * 2.8) * 0.026;
            this._chuteNode.setScale(bx, by, 1);
        }
        if (this._nextBubbleNode) {
            const bobY = 422 + Math.sin(this._pulseTime * 3.4 + 0.8) * 4;
            this._nextBubbleNode.setPosition(188, bobY, 0);
        }

        // Determine current speed & spawn interval
        const stageCfg = this.getCurrentStageCfg();
        const endlessDiff = getDifficulty(this._score);
        const beltSpeed =
            this._state !== 'playing'
                ? 55
                : this._mode === GameMode.Stage
                    ? stageCfg.speed
                    : endlessDiff.speed;
        const spawnInterval =
            this._mode === GameMode.Stage
                ? stageCfg.spawnInterval
                : endlessDiff.spawnInterval;

        // Scroll conveyor belt
        if (this._beltTileNodes.length > 0) {
            const tileH = 128;
            this._beltOffset = (this._beltOffset + beltSpeed * dt) % tileH;
            for (let i = 0; i < this._beltTileNodes.length; i++) {
                this._beltTileNodes[i].setPosition(0, GAME_RULES.beltTopY - i * tileH - this._beltOffset, 0);
            }
        } else {
            this._beltOffset = (this._beltOffset + beltSpeed * dt) % 56;
            this.drawBeltStripes();
        }

        if (this._state !== 'playing') return;

        // Stage mode countdown
        if (this._mode === GameMode.Stage) {
            this._stageTimeLeft -= dt;
            this.updateStageHud();
            if (this._stageTimeLeft <= 0) {
                this._stageTimeLeft = 0;
                this.triggerGameOver(false);
                return;
            }
        }

        // Fever countdown & sparkle shower
        if (this._feverTier > 0) {
            this._feverTimer -= dt;
            this._feverSparkleTimer -= dt;
            if (this._feverSparkleTimer <= 0) {
                this._feverSparkleTimer = this._feverTier >= 2 ? 0.14 : 0.25;
                const color = this._feverTier >= 2 ? PALETTE.superPink : PALETTE.feverGold;
                this.spawnBurst((Math.random() - 0.5) * 560, (Math.random() - 0.2) * 560, color, this._feverTier >= 2 ? 4 : 2, true);
            }
            if (this._feverTimer <= 0) {
                this._feverTier = 0;
                this._feverMeter = 0;
                if (this._feverBanner) this._feverBanner.active = false;
                this.drawSortZone(0);
                this.drawFeverFrame(0);
            }
        }
        this.drawFeverBar();

        // Spawn candies (enforce minimum vertical gap so candies never overlap)
        this._spawnTimer -= dt;
        if (this._spawnTimer <= 0) {
            const minGap = GAME_RULES.candyRadius * 2 + 28; // 116px center-to-center
            let blocked = false;
            for (const c of this._candies) {
                if (!c.isFlying && c.posY > GAME_RULES.spawnY - minGap) {
                    blocked = true;
                    break;
                }
            }
            if (blocked) {
                this._spawnTimer = 0.05;
            } else {
                this.spawnCandy(this._nextCandyType);
                this._nextCandyType = this.rollCandyType();
                this.drawNextPreview();
                this._spawnTimer = this._feverTier >= 2 ? spawnInterval * 0.85 : spawnInterval;
            }
        }

        // Move candies downward
        for (let i = this._candies.length - 1; i >= 0; i--) {
            const c = this._candies[i];
            if (c.isFlying) continue;
            c.posY -= beltSpeed * dt;
            c.node.setPosition(0, c.posY, 0);

            if (c.type === CandyType.Rainbow) {
                c.node.angle += dt * 90;
            }

            if (c.posY < GAME_RULES.beltBottomY - 30) {
                this.removeCandyAt(i);
                if (c.type !== CandyType.Bad) {
                    this.onMistake(-1);
                } else {
                    this._combo = 0;
                    this.updateComboLabel();
                }
            }
        }

        // Highlight active (lowest) candy
        const active = this.getActiveCandy();
        for (const c of this._candies) {
            if (c.isFlying) continue;
            c.setHighlighted(active !== null && c.candyId === active.candyId);
        }

        // Trash bin pulses when active candy is Bad
        if (this._trashNode) {
            if (active && active.type === CandyType.Bad) {
                const s = 1.08 + Math.sin(this._pulseTime * 12) * 0.08;
                this._trashNode.setScale(s, s, 1);
            } else {
                this._trashNode.setScale(1, 1, 1);
            }
        }

        // Jars pulse & sparkle when 5/6 full
        this._jarHintTimer -= dt;
        const emitHint = this._jarHintTimer <= 0;
        if (emitHint) this._jarHintTimer = 0.45;
        for (const jar of this._jars) {
            jar.pulseWarning(this._pulseTime);
            if (emitHint && !jar.isAnimating && jar.count >= GAME_RULES.jarCapacity - 1) {
                this.spawnBurst(jar.baseX + (Math.random() - 0.5) * 80, jar.baseY + 86, PALETTE.feverGold, 2, false);
            }
        }
    }

    // ---------- Mode & State Transitions ----------

    private getCurrentStageCfg(): StageConfig {
        return STAGE_CONFIGS[Math.max(0, Math.min(STAGE_CONFIGS.length - 1, this._currentStageIndex))];
    }

    private showTitle(): void {
        this._state = 'title';
        this.clearCandies();
        if (this._titleStageSub) {
            this._titleStageSub.string = `第 ${this._currentStageIndex + 1} 关 / 共 ${STAGE_CONFIGS.length} 关`;
        }
        if (this._titleEndlessSub) {
            this._titleEndlessSub.string = `最高分 ${this._bestScore}`;
        }
        if (this._titleOverlay) this._titleOverlay.active = true;
        if (this._titleCardNode) this.playPopIn(this._titleCardNode);
        if (this._pauseOverlay) this._pauseOverlay.active = false;
        if (this._gameOverOverlay) this._gameOverOverlay.active = false;
        if (this._feverBanner) this._feverBanner.active = false;
        this.drawSortZone(0);
        this.drawFeverFrame(0);
    }

    public startStageMode(): void {
        this._mode = GameMode.Stage;
        this.startRun();
    }

    public startEndlessMode(): void {
        this._mode = GameMode.Endless;
        this.startRun();
    }

    public startGame(): void {
        this.startRun();
    }

    private startRun(): void {
        CandyAudio.unlock();
        this._state = 'playing';
        this._score = 0;
        this._combo = 0;
        this._maxCombo = 0;
        this._jarsPacked = 0;
        this._hp = GAME_RULES.initialHp;
        this._feverMeter = 0;
        this._feverTier = 0;
        this._feverTimer = 0;
        this._nextMilestoneScore = ENDLESS_RULES.milestoneScoreStep;
        this._spawnTimer = 0.25;

        const stageCfg = this.getCurrentStageCfg();
        this._stageTimeLeft = stageCfg.timeLimit;
        this._orderDone = {};
        for (const k of Object.keys(stageCfg.orders)) {
            this._orderDone[Number(k)] = 0;
        }

        this.clearCandies();
        for (const jar of this._jars) jar.reset();

        if (this._titleOverlay) this._titleOverlay.active = false;
        if (this._pauseOverlay) this._pauseOverlay.active = false;
        if (this._gameOverOverlay) this._gameOverOverlay.active = false;
        if (this._feverBanner) this._feverBanner.active = false;

        if (this._stageHudNode) this._stageHudNode.active = this._mode === GameMode.Stage;
        if (this._feverBarNode) this._feverBarNode.active = this._mode === GameMode.Endless;

        this.drawSortZone(0);
        this.drawFeverFrame(0);
        this.updateScoreLabel(false);
        this.updateComboLabel();
        this.updateHearts();
        this.updateStageHud();

        this._nextCandyType = this.rollCandyType();
        this.drawNextPreview();
        this.spawnCandy(this.randomBasicCandy());
    }

    public togglePause(): void {
        if (this._state === 'playing') {
            this._state = 'paused';
            if (this._pauseOverlay) this._pauseOverlay.active = true;
            if (this._pauseCardNode) this.playPopIn(this._pauseCardNode);
        } else if (this._state === 'paused') {
            this._state = 'playing';
            if (this._pauseOverlay) this._pauseOverlay.active = false;
        }
    }

    private onResultPrimaryClick(): void {
        if (this._state === 'victory' && this._mode === GameMode.Stage) {
            if (this._currentStageIndex < STAGE_CONFIGS.length - 1) {
                this._currentStageIndex++;
            } else {
                this._currentStageIndex = 0;
            }
        }
        this.startRun();
    }

    private triggerGameOver(victory: boolean): void {
        this._state = victory ? 'victory' : 'gameover';
        if (victory) {
            CandyAudio.playJarFull();
            this.spawnBurst(0, 120, PALETTE.feverGold, 20, true);
            if (this._currentStageIndex + 2 > this._unlockedStage) {
                this._unlockedStage = Math.min(STAGE_CONFIGS.length, this._currentStageIndex + 2);
                try {
                    localStorage.setItem('candy_factory_stage', String(this._unlockedStage));
                } catch {
                    // ignore
                }
            }
        } else {
            CandyAudio.playGameOver();
        }

        const isNewBest = this._mode === GameMode.Endless && this._score > this._bestScore;
        if (isNewBest) {
            this._bestScore = this._score;
            try {
                localStorage.setItem('candy_factory_best', String(this._bestScore));
            } catch {
                // ignore
            }
        }

        if (this._resultTitleLabel) {
            if (this._mode === GameMode.Stage) {
                this._resultTitleLabel.string = victory ? `第 ${this._currentStageIndex + 1} 关通关!` : '挑战失败';
                this._resultTitleLabel.color = new Color(victory ? '#2E9F66' : '#D94E3B');
            } else {
                this._resultTitleLabel.string = '无限火力结算';
                this._resultTitleLabel.color = new Color('#D94E3B');
            }
        }

        // Stars for Stage Victory (uses icon_star_gold / icon_star_empty if wired!)
        const starsEarned = !victory ? 0 : this._hp >= 3 ? 3 : this._hp === 2 ? 2 : 1;
        this._starNodes.forEach((n, idx) => {
            const show = this._mode === GameMode.Stage && victory;
            n.active = show;
            const sp = n.getComponent(Sprite);
            if (sp && (this.iconStarGold || this.iconStarEmpty)) {
                sp.spriteFrame = idx < starsEarned ? (this.iconStarGold || sp.spriteFrame) : (this.iconStarEmpty || sp.spriteFrame);
            } else {
                const g = n.getComponent(Graphics);
                if (g) {
                    g.clear();
                    g.fillColor = new Color(idx < starsEarned ? PALETTE.feverGold : PALETTE.heartEmpty);
                    for (let i = 0; i < 10; i++) {
                        const ang = Math.PI / 2 + (Math.PI / 5) * i;
                        const rad = i % 2 === 0 ? 28 : 13;
                        const px = Math.cos(ang) * rad;
                        const py = Math.sin(ang) * rad;
                        if (i === 0) g.moveTo(px, py);
                        else g.lineTo(px, py);
                    }
                    g.close();
                    g.fill();
                    g.strokeColor = new Color(PALETTE.outline);
                    g.lineWidth = 4;
                    for (let i = 0; i < 10; i++) {
                        const ang = Math.PI / 2 + (Math.PI / 5) * i;
                        const rad = i % 2 === 0 ? 28 : 13;
                        const px = Math.cos(ang) * rad;
                        const py = Math.sin(ang) * rad;
                        if (i === 0) g.moveTo(px, py);
                        else g.lineTo(px, py);
                    }
                    g.close();
                    g.stroke();
                }
            }
            if (show) {
                n.setScale(0.2, 0.2, 1);
                tween(n)
                    .delay(0.18 + idx * 0.1)
                    .to(0.14, { scale: new Vec3(1.28, 1.28, 1) })
                    .to(0.1, { scale: new Vec3(0.95, 0.95, 1) })
                    .to(0.08, { scale: new Vec3(1, 1, 1) })
                    .start();
            }
        });

        if (this._finalScoreLabel) {
            if (this._mode === GameMode.Stage) {
                const remain = Math.max(0, Math.ceil(this._stageTimeLeft));
                this._finalScoreLabel.string = victory
                    ? `得分 ${this._score}  ·  剩余 ${remain}s`
                    : `本关得分：${this._score}`;
            } else {
                this._finalScoreLabel.string = isNewBest
                    ? `本局得分：${this._score}  ★新纪录!`
                    : `本局得分：${this._score}`;
            }
        }

        if (this._statsLabel) {
            this._statsLabel.string = this._mode === GameMode.Stage
                ? `打包 ${this._jarsPacked} 罐  ·  最大连击 ${this._maxCombo}`
                : `最高分 ${this._bestScore}  ·  打包 ${this._jarsPacked} 罐  ·  最大连击 ${this._maxCombo}`;
        }

        if (this._resultPrimaryLabel) {
            this._resultPrimaryLabel.string =
                victory && this._mode === GameMode.Stage
                    ? this._currentStageIndex < STAGE_CONFIGS.length - 1 ? '下一关' : '再玩一遍'
                    : '再来一局';
        }

        if (this._gameOverOverlay) this._gameOverOverlay.active = true;
        if (this._gameOverCardNode) this.playPopIn(this._gameOverCardNode);
    }

    // ---------- Candy Management ----------

    private getCandySprite(type: CandyType): SpriteFrame | null {
        switch (type) {
            case CandyType.Strawberry: return this.candyStrawberry;
            case CandyType.Lemon: return this.candyLemon;
            case CandyType.Mint: return this.candyMint;
            case CandyType.Bad: return this.candyBad;
            case CandyType.Rainbow: return this.candyRainbow;
            default: return null;
        }
    }

    private randomBasicCandy(): CandyType {
        return Math.floor(Math.random() * 3) as CandyType;
    }

    private rollCandyType(): CandyType {
        const cfg = this._mode === GameMode.Stage ? this.getCurrentStageCfg() : getDifficulty(this._score);
        const r = Math.random();
        const allowBad = this._feverTier === 0;
        if (allowBad && r < cfg.badChance) {
            return CandyType.Bad;
        }
        if (r < (allowBad ? cfg.badChance : 0) + cfg.rainbowChance) {
            return CandyType.Rainbow;
        }
        return this.randomBasicCandy();
    }

    private spawnCandy(type: CandyType): void {
        if (!this._candyLayer) return;
        const node = new Node(`Candy_${++this._candyIdSeq}`);
        node.layer = Layers.Enum.UI_2D;
        node.setPosition(0, GAME_RULES.spawnY, 0);
        this._candyLayer.addChild(node);

        const item = node.addComponent(CandyItem);
        item.init(this._candyIdSeq, type, GAME_RULES.candyRadius);

        if (type === CandyType.Bad) {
            node.on(Node.EventType.TOUCH_END, () => {
                if (this._state === 'playing') this.onTrashClicked();
            }, this);
        }

        // Chute squeeze & pop-out recoil when dispensing a candy
        if (this._chuteNode) {
            this._chutePopping = true;
            tween(this._chuteNode)
                .stop()
                .to(0.06, { scale: new Vec3(1.12, 0.88, 1) })
                .to(0.1, { scale: new Vec3(0.96, 1.06, 1) })
                .to(0.08, { scale: new Vec3(1, 1, 1) })
                .call(() => {
                    this._chutePopping = false;
                })
                .start();
            // Cute white puff steam clouds when candy pops out
            this.spawnPuff(-62, GAME_RULES.spawnY + 8, 2);
            this.spawnPuff(62, GAME_RULES.spawnY + 8, 2);
        }

        node.setScale(0.55, 0.55, 1);
        tween(node)
            .to(0.1, { scale: new Vec3(1.12, 1.12, 1) })
            .to(0.08, { scale: new Vec3(1, 1, 1) })
            .start();

        this._candies.push(item);
    }

    private getActiveCandy(): CandyItem | null {
        let best: CandyItem | null = null;
        for (const c of this._candies) {
            if (c.isFlying) continue;
            if (!best || c.posY < best.posY) best = c;
        }
        return best;
    }

    private removeCandyAt(index: number): void {
        const c = this._candies[index];
        this._candies.splice(index, 1);
        if (c && c.node && c.node.isValid) c.node.destroy();
    }

    private removeCandyById(id: number): CandyItem | null {
        const idx = this._candies.findIndex((c) => c.candyId === id);
        if (idx === -1) return null;
        const [removed] = this._candies.splice(idx, 1);
        return removed;
    }

    private clearCandies(): void {
        for (const c of this._candies) {
            if (c.node && c.node.isValid) c.node.destroy();
        }
        this._candies = [];
    }

    // ---------- Input Actions ----------

    private onJarClicked(jarIndex: number): void {
        CandyAudio.unlock();
        if (this._state !== 'playing') return;

        const jar = this._jars[jarIndex];
        if (!jar || jar.isAnimating) return;

        jar.playPressBounce();
        const candy = this.getActiveCandy();
        if (!candy) return;

        const isCorrect = candy.type === jar.type || candy.type === CandyType.Rainbow;
        if (isCorrect) {
            const addCount = candy.type === CandyType.Rainbow ? 2 : 1;
            this.flyCandyTo(candy, jar.baseX, jar.baseY + 40, () => {
                jar.addProgress(addCount, () => this.onJarFull(jar));
            });
            this.onCorrectSort(GAME_RULES.scoreSort, jar.baseX, jar.baseY + 95, CANDY_VISUALS[jar.type].color);
        } else {
            this.removeCandyById(candy.candyId);
            candy.node.destroy();
            this.spawnFloatingText('✗', jar.baseX, jar.baseY + 90, '#FF3B3B', 42);
            this.onMistake(jarIndex);
        }
    }

    private onJarFull(jar: CandyJar): void {
        this._jarsPacked++;
        const mult = this._feverTier >= 2 ? ENDLESS_RULES.superFeverMultiplier : this._feverTier === 1 ? GAME_RULES.feverMultiplier : 1;
        const bonus = GAME_RULES.scoreJarFull * mult;
        this._score += bonus;
        this.updateScoreLabel(true);
        this.checkEndlessMilestone();
        this.spawnFloatingText(`满罐 +${bonus}!`, jar.baseX, jar.baseY + 135, '#E07A00', 34);
        this.spawnBurst(jar.baseX, jar.baseY + 30, PALETTE.feverGold, 14, true);
        this.spawnPuff(jar.baseX - 42, jar.baseY + 96, 2);
        this.spawnPuff(jar.baseX + 42, jar.baseY + 96, 2);
        CandyAudio.playJarFull();

        if (this._mode === GameMode.Stage) {
            if (this._orderDone[jar.type] !== undefined) {
                this._orderDone[jar.type]++;
            }
            this.updateStageHud();
            if (this.checkStageComplete()) {
                this.triggerGameOver(true);
            }
        } else {
            // Endless mode: Jar full boosts Fever (and upgrades FEVER -> SUPER!)
            if (this._feverTier === 1) {
                this.activateFever(2);
            } else if (this._feverTier === 2) {
                this._feverTimer = ENDLESS_RULES.feverDuration;
                this.spawnFloatingText('SUPER 续时!', 0, 300, PALETTE.superPink, 36);
            } else {
                this._feverMeter += ENDLESS_RULES.jarFeverBoost;
                if (this._feverMeter >= ENDLESS_RULES.feverTriggerCombo) {
                    this.activateFever(1);
                }
            }
            // Endless mode: heal 1 heart every 4 jars when HP < 3
            if (this._hp < GAME_RULES.initialHp && this._jarsPacked % ENDLESS_RULES.healEveryJars === 0) {
                this._hp++;
                this.updateHearts();
                this.spawnFloatingText('+1 ♥', 190, 520, PALETTE.heartFull, 34);
            }
        }
    }

    private checkStageComplete(): boolean {
        const cfg = this.getCurrentStageCfg();
        for (const k of Object.keys(cfg.orders)) {
            const type = Number(k);
            if ((this._orderDone[type] || 0) < cfg.orders[type]) {
                return false;
            }
        }
        return true;
    }

    private checkEndlessMilestone(): void {
        if (this._mode !== GameMode.Endless) return;
        if (this._score >= this._nextMilestoneScore) {
            this._nextMilestoneScore += ENDLESS_RULES.milestoneScoreStep;
            // Convert all active Bad candies on the belt into Rainbow wild candies!
            let converted = 0;
            for (const c of this._candies) {
                if (c.type === CandyType.Bad && !c.isFlying) {
                    c.type = CandyType.Rainbow;
                    const oldX = c.node.position.x;
                    const oldY = c.node.position.y;
                    c.node.removeAllChildren();
                    c.init(c.candyId, CandyType.Rainbow, GAME_RULES.candyRadius);
                    c.posY = oldY;
                    c.node.setPosition(oldX, oldY, 0);
                    this.spawnBurst(oldX, oldY, PALETTE.feverGold, 8, true);
                    converted++;
                }
            }
            this.spawnFloatingText(converted > 0 ? '糖果狂潮! 坏糖变彩虹!' : '糖果狂潮!', 0, 120, '#E07A00', 34);
            CandyAudio.playFever();
        }
    }

    private onTrashClicked(): void {
        CandyAudio.unlock();
        if (this._state !== 'playing') return;
        const candy = this.getActiveCandy();
        if (!candy) return;

        this.playTrashLidFlip();

        if (candy.type === CandyType.Bad) {
            this.flyCandyTo(candy, 265, GAME_RULES.sortZoneY + 10, () => {
                this.spawnBurst(265, GAME_RULES.sortZoneY + 10, '#8F7566', 8, false);
                this.spawnPuff(265, GAME_RULES.sortZoneY + 26, 3);
            });
            this._combo++;
            if (this._combo > this._maxCombo) this._maxCombo = this._combo;
            const gained = this.computePoints(GAME_RULES.scoreDiscard);
            this._score += gained;
            this.updateScoreLabel(true);
            this.updateComboLabel();
            this.advanceFever();
            this.checkEndlessMilestone();
            this.spawnFloatingText(`+${gained}`, 265, GAME_RULES.sortZoneY + 85, PALETTE.outline, 32);
            CandyAudio.playDiscard();
        } else {
            this.removeCandyById(candy.candyId);
            candy.node.destroy();
            this.spawnFloatingText('浪费!', 265, GAME_RULES.sortZoneY + 85, '#FF3B3B', 30);
            this.onMistake(-1);
        }
    }

    private playTrashLidFlip(): void {
        if (!this._trashLidNode) return;
        tween(this._trashLidNode)
            .to(0.08, { angle: -38, position: new Vec3(10, 44, 0) })
            .delay(0.08)
            .to(0.12, { angle: 0, position: new Vec3(0, 30, 0) })
            .start();
    }

    private flyCandyTo(candy: CandyItem, tx: number, ty: number, onArrive: () => void): void {
        candy.isFlying = true;
        candy.setHighlighted(false);
        this.removeCandyById(candy.candyId);

        const sx = candy.node.position.x;
        const sy = candy.node.position.y;
        const mx = (sx + tx) * 0.5;
        const my = Math.max(sy, ty) + 65;

        // Lush glowing sugar ribbon trail along the arc
        const trailColor = candy.type === CandyType.Rainbow ? PALETTE.feverGold : CANDY_VISUALS[candy.type].color;
        this.spawnDotTrail(sx, sy, mx, my, tx, ty, trailColor);

        tween(candy.node)
            .to(0.12, { position: new Vec3(mx, my, 0), scale: new Vec3(0.92, 0.92, 1), angle: 65 })
            .to(0.13, { position: new Vec3(tx, ty, 0), scale: new Vec3(0.45, 0.45, 1), angle: 135 })
            .call(() => {
                if (candy.node && candy.node.isValid) candy.node.destroy();
                onArrive();
            })
            .start();
    }

    private onCorrectSort(baseScore: number, fx: number, fy: number, burstColor: string): void {
        this._combo++;
        if (this._combo > this._maxCombo) this._maxCombo = this._combo;

        const gained = this.computePoints(baseScore);
        this._score += gained;
        this.updateScoreLabel(true);
        this.updateComboLabel();
        this.advanceFever();
        this.checkEndlessMilestone();
        this.spawnBurst(fx, fy - 40, burstColor, 7, false);
        this.spawnFloatingText(`+${gained}`, fx, fy, PALETTE.outline, 32);
        CandyAudio.playSort(this._combo);
    }

    private computePoints(base: number): number {
        let mult = 1;
        if (this._combo >= 20) mult = 3;
        else if (this._combo >= 10) mult = 2;
        else if (this._combo >= 5) mult = 1.5;
        if (this._feverTier === 1) mult *= GAME_RULES.feverMultiplier;
        else if (this._feverTier >= 2) mult *= ENDLESS_RULES.superFeverMultiplier;
        return Math.round(base * mult);
    }

    private advanceFever(): void {
        if (this._mode === GameMode.Stage || this._feverTier > 0) return;
        this._feverMeter++;
        if (this._feverMeter >= ENDLESS_RULES.feverTriggerCombo) {
            this.activateFever(1);
        }
    }

    private activateFever(tier: number): void {
        this._feverTier = tier;
        this._feverTimer = ENDLESS_RULES.feverDuration;
        this._feverSparkleTimer = 0;
        if (this._feverBanner) this._feverBanner.active = true;
        if (this._feverBannerLabel) {
            this._feverBannerLabel.string = tier >= 2 ? 'SUPER ×3!!' : 'FEVER ×2!';
            this._feverBannerLabel.color = new Color(tier >= 2 ? PALETTE.superPink : '#E07A00');
        }
        this.drawSortZone(tier);
        this.drawFeverFrame(tier);
        CandyAudio.playFever();
        this.spawnBurst(0, 100, tier >= 2 ? PALETTE.superPink : PALETTE.feverGold, 18, true);
    }

    private onMistake(jarIndex: number): void {
        this._hp--;
        this._combo = 0;
        this.updateComboLabel();
        this.updateHearts();
        CandyAudio.playWrong();
        this.shakeScreen();
        this.playHurtFlash();

        if (jarIndex >= 0 && this._jars[jarIndex]) {
            this._jars[jarIndex].playWrongShake();
        }

        if (this._hp <= 0) {
            this.triggerGameOver(false);
        }
    }

    private playHurtFlash(): void {
        if (!this._hurtFlashOpacity) return;
        this._hurtFlashOpacity.opacity = 210;
        tween(this._hurtFlashOpacity)
            .stop()
            .to(0.26, { opacity: 0 })
            .start();
    }

    private shakeScreen(): void {
        if (!this._rootShake) return;
        tween(this._rootShake)
            .to(0.04, { position: new Vec3(-10, 0, 0) })
            .to(0.04, { position: new Vec3(10, 0, 0) })
            .to(0.04, { position: new Vec3(-6, 0, 0) })
            .to(0.04, { position: new Vec3(0, 0, 0) })
            .start();
    }

    // ---------- VFX Helpers ----------

    private spawnBurst(x: number, y: number, colorHex: string, count: number, useConfetti: boolean): void {
        if (!this._vfxLayer) return;
        for (let i = 0; i < count; i++) {
            const p = new Node('P');
            p.layer = Layers.Enum.UI_2D;
            p.setPosition(x, y, 0);

            const sf = useConfetti && i % 2 === 1 && this.vfxConfetti ? this.vfxConfetti : this.vfxSparkle;
            if (sf) {
                const size = 26 + Math.random() * 20;
                p.addComponent(UITransform).setContentSize(size, size);
                const sp = p.addComponent(Sprite);
                sp.sizeMode = Sprite.SizeMode.CUSTOM;
                sp.spriteFrame = sf;
                sp.color = new Color(colorHex);
            } else {
                const g = p.addComponent(Graphics);
                g.fillColor = new Color(colorHex);
                g.circle(0, 0, 7 + Math.random() * 6);
                g.fill();
            }
            this._vfxLayer.addChild(p);

            const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
            const dist = 56 + Math.random() * 75;
            tween(p)
                .to(0.36, {
                    position: new Vec3(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist, 0),
                    scale: new Vec3(0.1, 0.1, 1),
                    angle: (Math.random() - 0.5) * 240,
                })
                .call(() => {
                    if (p.isValid) p.destroy();
                })
                .start();
        }
    }

    private spawnPuff(x: number, y: number, count: number): void {
        if (!this._vfxLayer || !this.vfxPuff) return;
        for (let i = 0; i < count; i++) {
            const p = new Node('Puff');
            p.layer = Layers.Enum.UI_2D;
            p.setPosition(x + (Math.random() - 0.5) * 26, y + (Math.random() - 0.5) * 14, 0);
            const size = 28 + Math.random() * 18;
            p.addComponent(UITransform).setContentSize(size, size);
            const sp = p.addComponent(Sprite);
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = this.vfxPuff;
            const op = p.addComponent(UIOpacity);
            op.opacity = 200;
            this._vfxLayer.addChild(p);

            const dx = (Math.random() - 0.5) * 58;
            const dy = 20 + Math.random() * 28;
            tween(p)
                .to(0.38, {
                    position: new Vec3(p.position.x + dx, p.position.y + dy, 0),
                    scale: new Vec3(1.5, 1.5, 1),
                })
                .call(() => { if (p.isValid) p.destroy(); })
                .start();
            tween(op).to(0.38, { opacity: 0 }).start();
        }
    }

    private spawnDotTrail(sx: number, sy: number, mx: number, my: number, tx: number, ty: number, colorHex: string): void {
        if (!this._vfxLayer || !this.vfxDot) return;
        const steps = 10;
        for (let i = 0; i < steps; i++) {
            const t = (i + 0.6) / (steps + 0.5);
            const scatterX = (Math.random() - 0.5) * 20;
            const scatterY = (Math.random() - 0.5) * 20;
            const px = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * mx + t * t * tx + scatterX;
            const py = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * my + t * t * ty + scatterY;

            const useSparkle = this.vfxSparkle && i % 3 === 1;
            const d = new Node('Dot');
            d.layer = Layers.Enum.UI_2D;
            d.setPosition(px, py, 0);
            const size = useSparkle ? 34 + Math.random() * 14 : 26 + Math.random() * 14;
            d.addComponent(UITransform).setContentSize(size, size);
            const sp = d.addComponent(Sprite);
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = useSparkle ? this.vfxSparkle! : this.vfxDot;
            sp.color = useSparkle ? new Color('#FFFFFF') : new Color(colorHex);
            const op = d.addComponent(UIOpacity);
            op.opacity = 255;
            this._vfxLayer.addChild(d);

            d.setScale(0.35, 0.35, 1);
            const delay = i * 0.022;
            tween(d)
                .delay(delay)
                .to(0.08, { scale: new Vec3(1.28, 1.28, 1) })
                .to(0.34, { scale: new Vec3(0.12, 0.12, 1), angle: useSparkle ? 90 : 0 })
                .call(() => { if (d.isValid) d.destroy(); })
                .start();
            tween(op)
                .delay(delay + 0.12)
                .to(0.3, { opacity: 0 })
                .start();
        }
    }

    private spawnFloatingText(text: string, x: number, y: number, colorHex: string, size: number): void {
        if (!this._vfxLayer) return;
        const n = new Node('FloatText');
        n.layer = Layers.Enum.UI_2D;
        n.setPosition(x, y, 0);
        n.addComponent(UITransform).setContentSize(380, 68);
        const opacity = n.addComponent(UIOpacity);
        opacity.opacity = 255;

        const lbl = n.addComponent(Label);
        lbl.string = text;
        lbl.fontSize = size;
        lbl.lineHeight = size + 10;
        lbl.color = new Color(colorHex);
        lbl.isBold = true;
        if (this.gameFont) lbl.font = this.gameFont;
        lbl.horizontalAlign = Label.HorizontalAlign.CENTER;
        lbl.verticalAlign = Label.VerticalAlign.CENTER;
        this.applyCandyTextStyle(lbl, '#FFFFFF', 4, true);

        this._vfxLayer.addChild(n);
        n.setScale(0.35, 0.35, 1);

        // Q-bouncy pop-in, stretch, float up, and smooth fade-out
        tween(n)
            .to(0.11, { position: new Vec3(x, y + 26, 0), scale: new Vec3(1.32, 0.88, 1) })
            .to(0.09, { position: new Vec3(x, y + 40, 0), scale: new Vec3(0.92, 1.12, 1) })
            .to(0.08, { position: new Vec3(x, y + 48, 0), scale: new Vec3(1.04, 1.04, 1) })
            .to(0.34, { position: new Vec3(x, y + 92, 0), scale: new Vec3(0.9, 0.9, 1) })
            .call(() => {
                if (n.isValid) n.destroy();
            })
            .start();

        tween(opacity)
            .delay(0.3)
            .to(0.32, { opacity: 0 })
            .start();
    }

    private playPopIn(card: Node): void {
        card.setScale(0.58, 0.52, 1);
        tween(card)
            .to(0.14, { scale: new Vec3(1.07, 0.96, 1) })
            .to(0.09, { scale: new Vec3(0.97, 1.03, 1) })
            .to(0.08, { scale: new Vec3(1, 1, 1) })
            .start();
    }

    private applyCandyTextStyle(lbl: Label, outlineHex: string, outlineW: number, withShadow = true): void {
        lbl.enableOutline = true;
        lbl.outlineColor = new Color(outlineHex);
        lbl.outlineWidth = outlineW;
        if (withShadow) {
            lbl.enableShadow = true;
            lbl.shadowColor = new Color(74, 52, 46, 95);
            lbl.shadowOffset = new Vec2(0, -3);
            lbl.shadowBlur = 2;
        }
    }

    // ---------- Scene UI Builder ----------

    private createUINode(name: string, parent: Node, x = 0, y = 0, w = 100, h = 100): Node {
        const n = new Node(name);
        n.layer = Layers.Enum.UI_2D;
        n.setPosition(x, y, 0);
        n.addComponent(UITransform).setContentSize(w, h);
        parent.addChild(n);
        return n;
    }

    private addSprite(node: Node, sf: SpriteFrame, w: number, h: number): Sprite {
        node.getComponent(UITransform)?.setContentSize(w, h);
        const sp = node.addComponent(Sprite);
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        sp.spriteFrame = sf;
        return sp;
    }

    private createLabel(parent: Node, name: string, text: string, x: number, y: number, w: number, h: number, size: number, colorHex: string, bold = true): Label {
        const n = this.createUINode(name, parent, x, y, w, h);
        const lbl = n.addComponent(Label);
        lbl.string = text;
        lbl.fontSize = size;
        lbl.lineHeight = Math.round(size * 1.2);
        lbl.color = new Color(colorHex);
        lbl.isBold = bold;
        if (this.gameFont) lbl.font = this.gameFont;
        lbl.horizontalAlign = Label.HorizontalAlign.CENTER;
        lbl.verticalAlign = Label.VerticalAlign.CENTER;
        lbl.overflow = Label.Overflow.NONE;
        return lbl;
    }

    private buildSceneUI(): void {
        const root = this.createUINode('GameRoot', this.node, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        this._rootShake = root;

        // 1. Background
        const bg = this.createUINode('BgLayer', root, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        if (this.bgFactory) {
            this.addSprite(bg, this.bgFactory, DESIGN_WIDTH, DESIGN_HEIGHT);
        } else {
            const bgG = bg.addComponent(Graphics);
            bgG.fillColor = new Color(PALETTE.bgCream);
            bgG.rect(-375, -667, 750, 1334);
            bgG.fill();
            bgG.fillColor = new Color(PALETTE.bgStripe);
            for (let sx = -900; sx < 900; sx += 90) {
                bgG.moveTo(sx, -700);
                bgG.lineTo(sx + 38, -700);
                bgG.lineTo(sx + 38 + 320, 700);
                bgG.lineTo(sx + 320, 700);
                bgG.close();
            }
            bgG.fill();
        }

        // Fever background overlay (smooth cross-fade!)
        if (this.bgFactoryFever) {
            const feverBg = this.createUINode('FeverBgLayer', root, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
            this.addSprite(feverBg, this.bgFactoryFever, DESIGN_WIDTH, DESIGN_HEIGHT);
            this._feverBgOpacity = feverBg.addComponent(UIOpacity);
            this._feverBgOpacity.opacity = 0;
        }

        // Ambient gears
        this._gearLeft = this.createUINode('GearLeft', root, -275, 220, 160, 160);
        if (this.gearBig) this.addSprite(this._gearLeft, this.gearBig, 156, 156);
        else drawGear(this._gearLeft.addComponent(Graphics), 78, PALETTE.gearColor);

        this._gearRight = this.createUINode('GearRight', root, 285, 80, 128, 128);
        if (this.gearSmall) this.addSprite(this._gearRight, this.gearSmall, 124, 124);
        else drawGear(this._gearRight.addComponent(Graphics), 62, PALETTE.gearColor);

        // Decorative background pipe elbows on left & right walls
        if (this.propPipeElbow) {
            const pipeL = this.createUINode('PipeLeft', root, -305, -20, 130, 130);
            this.addSprite(pipeL, this.propPipeElbow, 130, 130);
            const pipeR = this.createUINode('PipeRight', root, 305, 290, 120, 120);
            pipeR.setScale(-1, 1, 1);
            this.addSprite(pipeR, this.propPipeElbow, 120, 120);
        }

        // 2. Conveyor belt
        const bw = GAME_RULES.beltWidth;
        const bh = GAME_RULES.beltTopY - GAME_RULES.beltBottomY;
        const belt = this.createUINode('BeltLayer', root, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        if (this.beltRailFrame) {
            const leftRail = this.createUINode('LeftRail', belt, -bw / 2 - 14, (GAME_RULES.beltTopY + GAME_RULES.beltBottomY) / 2, 36, bh + 18);
            this.addSprite(leftRail, this.beltRailFrame, 36, bh + 18);
            const rightRail = this.createUINode('RightRail', belt, bw / 2 + 14, (GAME_RULES.beltTopY + GAME_RULES.beltBottomY) / 2, 36, bh + 18);
            this.addSprite(rightRail, this.beltRailFrame, 36, bh + 18);
        } else {
            const beltG = belt.addComponent(Graphics);
            beltG.fillColor = new Color(PALETTE.beltRailDark);
            beltG.roundRect(-bw / 2 - 22, GAME_RULES.beltBottomY - 10, bw + 44, bh + 20, 20);
            beltG.fill();
            beltG.fillColor = new Color(PALETTE.beltRail);
            beltG.roundRect(-bw / 2 - 16, GAME_RULES.beltBottomY, bw + 32, bh + 12, 16);
            beltG.fill();
            beltG.fillColor = new Color(PALETTE.beltBody);
            beltG.rect(-bw / 2, GAME_RULES.beltBottomY, bw, bh);
            beltG.fill();
        }

        if (this.beltSurfaceTile) {
            const maskNode = this.createUINode('BeltMask', root, 0, (GAME_RULES.beltTopY + GAME_RULES.beltBottomY) / 2, bw, bh);
            maskNode.addComponent(Mask).type = Mask.Type.GRAPHICS_RECT;
            const tileCount = Math.ceil(bh / 128) + 2;
            for (let i = 0; i < tileCount; i++) {
                const t = this.createUINode(`BeltTile_${i}`, maskNode, 0, GAME_RULES.beltTopY - i * 128, bw, 130);
                this.addSprite(t, this.beltSurfaceTile, bw, 130);
                this._beltTileNodes.push(t);
            }
        } else {
            const stripeNode = this.createUINode('BeltStripes', root, 0, 0, bw, bh);
            this._beltStripesGfx = stripeNode.addComponent(Graphics);
            this.drawBeltStripes();
        }

        const sortNode = this.createUINode('SortZone', root, 0, GAME_RULES.sortZoneY, bw, 130);
        if (this.uiSortFrame) {
            this._sortZoneSprite = this.addSprite(sortNode, this.uiSortFrame, bw + 10, 140);
        } else {
            this._sortZoneGfx = sortNode.addComponent(Graphics);
        }
        this.drawSortZone(0);

        // 3. Candy layer
        this._candyLayer = this.createUINode('CandyLayer', root, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

        // 4. Top dispenser chute + next preview bubble
        const chute = this.createUINode('MachineChute', root, 0, 415, 420, 160);
        this._chuteNode = chute;
        if (this.machineChute) {
            this.addSprite(chute, this.machineChute, 360, 175);
        } else {
            const cg = chute.addComponent(Graphics);
            cg.fillColor = new Color('#FFD6E0');
            cg.roundRect(-145, -45, 290, 96, 26);
            cg.fill();
            cg.strokeColor = new Color(PALETTE.outline);
            cg.lineWidth = 6;
            cg.roundRect(-145, -45, 290, 96, 26);
            cg.stroke();
        }

        const prevBubble = this.createUINode('NextBubble', root, 194, 426, 98, 98);
        this._nextBubbleNode = prevBubble;
        if (this.uiBubbleNext) {
            this.addSprite(prevBubble, this.uiBubbleNext, 108, 104);
        } else {
            const pbg = prevBubble.addComponent(Graphics);
            pbg.fillColor = new Color(PALETTE.cardBg);
            pbg.circle(0, 0, 40);
            pbg.fill();
            pbg.strokeColor = new Color(PALETTE.outline);
            pbg.lineWidth = 4;
            pbg.circle(0, 0, 38);
            pbg.stroke();
        }
        const prevCandyNode = this.createUINode('NextCandy', prevBubble, 4, 6, 54, 54);
        if (this.candyStrawberry) this._nextPreviewSprite = this.addSprite(prevCandyNode, this.candyStrawberry, 52, 52);
        else {
            this._nextPreviewGfx = prevCandyNode.addComponent(Graphics);
            drawCandyShape(this._nextPreviewGfx, CandyType.Strawberry, 21, false);
        }

        // 5. Right-side trash bin button
        this._trashNode = this.createUINode('TrashButton', root, 265, GAME_RULES.sortZoneY, 132, 150);
        this.applyCardVisual(this._trashNode, 132, 150, 24);
        const binBodyNode = this.createUINode('TrashBody', this._trashNode, 0, -4, 72, 72);
        if (this.trashBinBody) this.addSprite(binBodyNode, this.trashBinBody, 72, 68);
        else {
            const bg2 = binBodyNode.addComponent(Graphics);
            bg2.fillColor = new Color(PALETTE.trashBody);
            bg2.roundRect(-28, -24, 56, 54, 10);
            bg2.fill();
            bg2.strokeColor = new Color(PALETTE.outline);
            bg2.lineWidth = 4;
            bg2.roundRect(-28, -24, 56, 54, 10);
            bg2.stroke();
        }
        this._trashLidNode = this.createUINode('TrashLid', this._trashNode, 0, 30, 80, 30);
        if (this.trashBinLid) this.addSprite(this._trashLidNode, this.trashBinLid, 80, 30);
        else {
            const tlg = this._trashLidNode.addComponent(Graphics);
            tlg.fillColor = new Color(PALETTE.trashLid);
            tlg.roundRect(-34, -8, 68, 16, 6);
            tlg.fill();
            tlg.strokeColor = new Color(PALETTE.outline);
            tlg.lineWidth = 4;
            tlg.roundRect(-34, -8, 68, 16, 6);
            tlg.stroke();
        }
        const trashLbl = this.createLabel(this._trashNode, 'TrashLabel', '丢弃', 0, -52, 110, 32, 22, PALETTE.outline, true);
        this.applyCandyTextStyle(trashLbl, '#FFFFFF', 3, true);
        const trashBtn = this._trashNode.addComponent(Button);
        trashBtn.transition = Button.Transition.SCALE;
        trashBtn.zoomScale = 0.92;
        this._trashNode.on(Button.EventType.CLICK, this.onTrashClicked, this);

        // 6. Bottom 3 modular CandyJar nodes
        const jarConfigs: { type: CandyType; x: number; fill: SpriteFrame | null; icon: SpriteFrame | null }[] = [
            { type: CandyType.Strawberry, x: -215, fill: this.jarFillStrawberry, icon: this.candyStrawberry },
            { type: CandyType.Lemon, x: 0, fill: this.jarFillLemon, icon: this.candyLemon },
            { type: CandyType.Mint, x: 215, fill: this.jarFillMint, icon: this.candyMint },
        ];
        jarConfigs.forEach((cfg, idx) => {
            const jarNode = new Node(`Jar_${idx}`);
            root.addChild(jarNode);
            const jar = jarNode.addComponent(CandyJar);
            const sprites: JarSprites = {
                bodyBack: this.jarBodyBack,
                glassFront: this.jarGlassFront,
                lidGold: this.jarLidGold,
                labelCard: this.jarLabelCard,
                fill: cfg.fill,
                candyIcon: cfg.icon,
                font: this.gameFont,
            };
            jar.init(cfg.type, cfg.x, -495, () => this.onJarClicked(idx), sprites);
            this._jars.push(jar);
        });

        // 7. Fever border glow, hurt red flash & VFX layer
        const feverFrame = this.createUINode('FeverFrame', root, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        this._feverFrameGfx = feverFrame.addComponent(Graphics);

        const hurtNode = this.createUINode('HurtFlash', root, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        this._hurtFlashGfx = hurtNode.addComponent(Graphics);
        this._hurtFlashGfx.strokeColor = new Color(255, 56, 76, 220);
        this._hurtFlashGfx.lineWidth = 28;
        this._hurtFlashGfx.rect(-DESIGN_WIDTH / 2 + 14, -DESIGN_HEIGHT / 2 + 14, DESIGN_WIDTH - 28, DESIGN_HEIGHT - 28);
        this._hurtFlashGfx.stroke();
        this._hurtFlashOpacity = hurtNode.addComponent(UIOpacity);
        this._hurtFlashOpacity.opacity = 0;

        this._vfxLayer = this.createUINode('VfxLayer', root, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

        // 8. Top HUD
        const hud = this.createUINode('HudLayer', root, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

        const scoreCard = this.createUINode('ScoreCard', hud, -225, 578, 240, 82);
        this.applyCardVisual(scoreCard, 240, 82, 28);
        if (this.iconStarCoin) {
            const coinNode = this.createUINode('CoinIcon', scoreCard, -78, 0, 50, 50);
            this.addSprite(coinNode, this.iconStarCoin, 50, 50);
        } else {
            const scTitle = this.createLabel(scoreCard, 'ScoreTitle', '分数', -72, 0, 80, 36, 22, '#8D7265', true);
            this.applyCandyTextStyle(scTitle, '#FFFFFF', 2, false);
        }
        this._scoreLabel = this.createLabel(scoreCard, 'ScoreVal', '0', 26, 2, 148, 52, 38, PALETTE.outline, true);
        this.applyCandyTextStyle(this._scoreLabel, '#FFFFFF', 3, true);

        this._comboNode = this.createUINode('ComboBurst', hud, 0, 578, 196, 106);
        if (this.uiComboBurst) {
            this._comboBurstSprite = this.addSprite(this._comboNode, this.uiComboBurst, 196, 108);
        } else {
            this._comboBurstGfx = this._comboNode.addComponent(Graphics);
        }
        this._comboLabel = this.createLabel(this._comboNode, 'ComboLabel', '', 0, 2, 180, 54, 32, '#FFFFFF', true);
        this.applyCandyTextStyle(this._comboLabel, PALETTE.outline, 4, true);
        this._comboNode.active = false;

        const hpCard = this.createUINode('HpCard', hud, 215, 578, 250, 82);
        this.applyCardVisual(hpCard, 250, 82, 28);
        for (let i = 0; i < GAME_RULES.initialHp; i++) {
            const hn = this.createUINode(`Heart_${i}`, hpCard, -72 + i * 48, 0, 42, 42);
            if (this.iconHeartFull) this._heartSprites.push(this.addSprite(hn, this.iconHeartFull, 40, 40));
            else this._heartGfxNodes.push(hn.addComponent(Graphics));
        }
        this.updateHearts();

        // Mute & Pause
        const muteBtn = this.createUINode('MuteBtn', hpCard, 84, 0, 54, 54);
        if (this.iconSoundOn) this._soundSprite = this.addSprite(muteBtn, this.iconSoundOn, 46, 46);
        else {
            const mg = muteBtn.addComponent(Graphics);
            mg.fillColor = new Color('#F7E3CE');
            mg.circle(0, 0, 24);
            mg.fill();
            this._soundLabel = this.createLabel(muteBtn, 'SoundIcon', '音', 0, 0, 44, 44, 22, PALETTE.outline, true);
        }
        muteBtn.addComponent(Button);
        muteBtn.on(Button.EventType.CLICK, () => {
            CandyAudio.muted = !CandyAudio.muted;
            if (this._soundSprite) {
                const sf = CandyAudio.muted ? this.iconSoundOff : this.iconSoundOn;
                if (sf) this._soundSprite.spriteFrame = sf;
            }
            if (this._soundLabel) this._soundLabel.string = CandyAudio.muted ? '静' : '音';
        }, this);

        const pauseBtn = this.createUINode('PauseBtn', hud, -318, 505, 66, 66);
        if (this.iconPause) {
            this.addSprite(pauseBtn, this.iconPause, 62, 62);
        } else {
            this.applyCardVisual(pauseBtn, 68, 52, 16);
            const pauseLbl = this.createLabel(pauseBtn, 'PauseTxt', '暂停', 0, 2, 60, 36, 18, PALETTE.outline, true);
            this.applyCandyTextStyle(pauseLbl, '#FFFFFF', 2.5, false);
        }
        const pb = pauseBtn.addComponent(Button);
        pb.transition = Button.Transition.SCALE;
        pb.zoomScale = 0.9;
        pauseBtn.on(Button.EventType.CLICK, this.togglePause, this);

        // Stage mode order HUD bar
        this._stageHudNode = this.createUINode('StageHud', hud, 20, 508, 490, 48);
        this.applyCardVisual(this._stageHudNode, 490, 48, 20);
        this._stageOrderLabel = this.createLabel(this._stageHudNode, 'OrderTxt', '', 0, 2, 470, 38, 22, PALETTE.outline, true);
        this.applyCandyTextStyle(this._stageOrderLabel, '#FFFFFF', 2.5, false);
        this._stageHudNode.active = false;

        // Endless mode Fever bar
        this._feverBarNode = this.createUINode('FeverBar', hud, 0, 514, 380, 30);
        if (this.uiFeverBarBg) this.addSprite(this._feverBarNode, this.uiFeverBarBg, 380, 30);
        else {
            const fbg = this._feverBarNode.addComponent(Graphics);
            fbg.fillColor = new Color('#E8D4BE');
            fbg.roundRect(-190, -12, 380, 24, 12);
            fbg.fill();
        }
        if (this.uiFeverBarFill) {
            const maskN = this.createUINode('FeverMask', this._feverBarNode, -184, 0, 0, 20);
            const mtf = maskN.getComponent(UITransform)!;
            mtf.setAnchorPoint(0, 0.5);
            maskN.addComponent(Mask).type = Mask.Type.GRAPHICS_RECT;
            this._feverMaskTf = mtf;
            const fillImg = this.createUINode('FeverImg', maskN, 184, 0, 368, 20);
            this.addSprite(fillImg, this.uiFeverBarFill, 368, 20);
        } else {
            const feverFill = this.createUINode('FeverFill', this._feverBarNode, 0, 0, 372, 16);
            this._feverFillGfx = feverFill.addComponent(Graphics);
        }
        this._feverBarNode.active = false;

        this._feverBanner = this.createUINode('FeverBanner', hud, 0, 470, 320, 48);
        this._feverBannerLabel = this.createLabel(this._feverBanner, 'FeverTxt', 'FEVER ×2!', 0, 0, 300, 44, 32, '#FFD13B', true);
        this.applyCandyTextStyle(this._feverBannerLabel, PALETTE.outline, 4, true);
        this._feverBanner.active = false;

        // 9. Title Overlay (Two Modes!)
        this._titleOverlay = this.createUINode('TitleOverlay', this.node, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        const tog = this._titleOverlay.addComponent(Graphics);
        tog.fillColor = new Color(74, 52, 46, 130);
        tog.rect(-375, -667, 750, 1334);
        tog.fill();

        const tCard = this.createUINode('TitleCard', this._titleOverlay, 0, 20, 600, 560);
        this._titleCardNode = tCard;
        this.applyPanelVisual(tCard, 600, 560);
        if (this.uiLogoTitle) {
            const logoNode = this.createUINode('LogoImg', tCard, 0, 175, 420, 145);
            this.addSprite(logoNode, this.uiLogoTitle, 420, 145);
        } else {
            const logoLbl = this.createLabel(tCard, 'Logo', '糖果工厂', 0, 175, 460, 86, 62, '#FF5A79', true);
            this.applyCandyTextStyle(logoLbl, PALETTE.outline, 5, true);
        }

        const stageBtn = this.createUINode('StageModeBtn', tCard, 0, 26, 380, 102);
        this.applyBtnVisual(stageBtn, 380, 102, this.uiBtnPink, '#FF5A79');
        if (this.iconModeStage) {
            const ic = this.createUINode('StageIcon', stageBtn, -122, 4, 58, 58);
            this.addSprite(ic, this.iconModeStage, 58, 58);
        }
        const stLbl = this.createLabel(stageBtn, 'StageTxt', '闯关模式', this.iconModeStage ? 20 : 0, 18, 280, 44, 34, '#FFFFFF', true);
        this.applyCandyTextStyle(stLbl, '#B32445', 3, true);
        this._titleStageSub = this.createLabel(stageBtn, 'StageSub', '第 1 关 / 共 10 关', this.iconModeStage ? 20 : 0, -16, 280, 28, 19, '#FFF5EC', false);
        this.applyCandyTextStyle(this._titleStageSub, '#B32445', 2, false);
        const sb1 = stageBtn.addComponent(Button);
        sb1.transition = Button.Transition.SCALE;
        sb1.zoomScale = 0.92;
        stageBtn.on(Button.EventType.CLICK, this.startStageMode, this);

        const endlessBtn = this.createUINode('EndlessModeBtn', tCard, 0, -96, 380, 102);
        this.applyBtnVisual(endlessBtn, 380, 102, this.uiBtnGreen, '#4CD38A');
        if (this.iconModeEndless) {
            const ic2 = this.createUINode('EndlessIcon', endlessBtn, -122, 4, 56, 56);
            this.addSprite(ic2, this.iconModeEndless, 56, 56);
        }
        const endLbl = this.createLabel(endlessBtn, 'EndlessTxt', '无限火力', this.iconModeEndless ? 20 : 0, 18, 280, 44, 34, '#FFFFFF', true);
        this.applyCandyTextStyle(endLbl, '#1E7A48', 3, true);
        this._titleEndlessSub = this.createLabel(endlessBtn, 'EndlessSub', '最高分 0', this.iconModeEndless ? 20 : 0, -16, 280, 28, 19, '#FFF5EC', false);
        this.applyCandyTextStyle(this._titleEndlessSub, '#1E7A48', 2, false);
        const sb2 = endlessBtn.addComponent(Button);
        sb2.transition = Button.Transition.SCALE;
        sb2.zoomScale = 0.92;
        endlessBtn.on(Button.EventType.CLICK, this.startEndlessMode, this);

        const legendLbl = this.createLabel(tCard, 'Legend', '点同色罐分拣 · 彩虹糖+2 · 坏糖点丢弃', 0, -196, 480, 34, 20, PALETTE.outline, true);
        this.applyCandyTextStyle(legendLbl, '#FFFFFF', 2.5, false);

        // 10. Pause Overlay
        this._pauseOverlay = this.createUINode('PauseOverlay', this.node, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        const pog = this._pauseOverlay.addComponent(Graphics);
        pog.fillColor = new Color(74, 52, 46, 140);
        pog.rect(-375, -667, 750, 1334);
        pog.fill();

        const pCard = this.createUINode('PauseCard', this._pauseOverlay, 0, 20, 480, 410);
        this._pauseCardNode = pCard;
        this.applyPanelVisual(pCard, 480, 410);
        const pauseTitleLbl = this.createLabel(pCard, 'PauseTitle', '已暂停', 0, 122, 300, 60, 44, PALETTE.outline, true);
        this.applyCandyTextStyle(pauseTitleLbl, '#FFFFFF', 3, true);

        const resumeBtn = this.createUINode('ResumeBtn', pCard, 0, 16, 280, 84);
        this.applyBtnVisual(resumeBtn, 280, 84, this.uiBtnGreen, '#4CD38A');
        const resumeTxt = this.createLabel(resumeBtn, 'ResumeTxt', '继续生产', 0, 7, 220, 50, 32, '#FFFFFF', true);
        this.applyCandyTextStyle(resumeTxt, '#1E7A48', 3, true);
        const rsb = resumeBtn.addComponent(Button);
        rsb.transition = Button.Transition.SCALE;
        rsb.zoomScale = 0.92;
        resumeBtn.on(Button.EventType.CLICK, this.togglePause, this);

        const homeBtnP = this.createUINode('HomeBtnP', pCard, 0, -86, 260, 76);
        this.applyBtnVisual(homeBtnP, 260, 76, this.uiBtnPink, '#FF5A79');
        const homeTxtP = this.createLabel(homeBtnP, 'HomeTxtP', '返回首页', 0, 6, 220, 48, 28, '#FFFFFF', true);
        this.applyCandyTextStyle(homeTxtP, '#B32445', 3, true);
        const hbp = homeBtnP.addComponent(Button);
        hbp.transition = Button.Transition.SCALE;
        hbp.zoomScale = 0.92;
        homeBtnP.on(Button.EventType.CLICK, this.showTitle, this);
        this._pauseOverlay.active = false;

        // 11. Result / GameOver Overlay (generous bottom padding inside panel!)
        this._gameOverOverlay = this.createUINode('GameOverOverlay', this.node, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);
        const gog = this._gameOverOverlay.addComponent(Graphics);
        gog.fillColor = new Color(74, 52, 46, 155);
        gog.rect(-375, -667, 750, 1334);
        gog.fill();

        const gCard = this.createUINode('GameOverCard', this._gameOverOverlay, 0, 20, 590, 560);
        this._gameOverCardNode = gCard;
        this.applyPanelVisual(gCard, 590, 560);
        this._resultTitleLabel = this.createLabel(gCard, 'GOTitle', '本轮结束', 0, 186, 460, 68, 46, '#E04F3E', true);
        this.applyCandyTextStyle(this._resultTitleLabel, '#FFFFFF', 4, true);

        // 3 star indicators for Stage victory
        for (let i = 0; i < 3; i++) {
            const sn = this.createUINode(`Star_${i}`, gCard, -78 + i * 78, 120, 62, 62);
            if (this.iconStarGold || this.iconStarEmpty) {
                const sp = sn.addComponent(Sprite);
                sp.sizeMode = Sprite.SizeMode.CUSTOM;
                sp.spriteFrame = this.iconStarGold || this.iconStarEmpty;
            } else {
                sn.addComponent(Graphics);
            }
            sn.active = false;
            this._starNodes.push(sn);
        }

        this._finalScoreLabel = this.createLabel(gCard, 'FinalScore', '本局得分：0', 0, 48, 500, 54, 34, PALETTE.outline, true);
        this.applyCandyTextStyle(this._finalScoreLabel, '#FFFFFF', 3, false);
        this._statsLabel = this.createLabel(gCard, 'Stats', '', 0, -4, 520, 40, 22, '#8D7265', false);

        const retryBtn = this.createUINode('RetryBtn', gCard, 0, -88, 320, 88);
        this.applyBtnVisual(retryBtn, 320, 88, this.uiBtnGreen, '#4CD38A');
        this._resultPrimaryLabel = this.createLabel(retryBtn, 'RetryTxt', '再来一局', 0, 7, 260, 56, 34, '#FFFFFF', true);
        this.applyCandyTextStyle(this._resultPrimaryLabel, '#1E7A48', 3, true);
        const rb = retryBtn.addComponent(Button);
        rb.transition = Button.Transition.SCALE;
        rb.zoomScale = 0.92;
        retryBtn.on(Button.EventType.CLICK, this.onResultPrimaryClick, this);

        const homeBtnG = this.createUINode('HomeBtnG', gCard, 0, -182, 260, 74);
        this.applyBtnVisual(homeBtnG, 260, 74, this.uiBtnPink, '#FF5A79');
        const homeTxtG = this.createLabel(homeBtnG, 'HomeTxtG', '返回首页', 0, 6, 220, 44, 28, '#FFFFFF', true);
        this.applyCandyTextStyle(homeTxtG, '#B32445', 3, true);
        const hbg = homeBtnG.addComponent(Button);
        hbg.transition = Button.Transition.SCALE;
        hbg.zoomScale = 0.92;
        homeBtnG.on(Button.EventType.CLICK, this.showTitle, this);

        this._gameOverOverlay.active = false;
    }

    // ---------- Visual Helpers ----------

    private applyCardVisual(node: Node, w: number, h: number, r: number): void {
        if (this.uiCardPill) this.addSprite(node, this.uiCardPill, w, h);
        else this.drawCard(node.addComponent(Graphics), w, h, r);
    }

    private applyPanelVisual(node: Node, w: number, h: number): void {
        if (this.uiPopupPanel) this.addSprite(node, this.uiPopupPanel, w, h);
        else this.drawCard(node.addComponent(Graphics), w, h, 34);
    }

    private applyBtnVisual(node: Node, w: number, h: number, sf: SpriteFrame | null, fallbackColor: string): void {
        if (sf) this.addSprite(node, sf, w, h);
        else this.drawButton(node.addComponent(Graphics), w, h, fallbackColor);
    }

    private drawCard(g: Graphics, w: number, h: number, r: number): void {
        g.clear();
        g.fillColor = new Color(PALETTE.cardShadow);
        g.roundRect(-w / 2, -h / 2 - 5, w, h, r);
        g.fill();
        g.fillColor = new Color(PALETTE.cardBg);
        g.roundRect(-w / 2, -h / 2, w, h, r);
        g.fill();
        g.strokeColor = new Color(PALETTE.outline);
        g.lineWidth = 5;
        g.roundRect(-w / 2, -h / 2, w, h, r);
        g.stroke();
    }

    private drawButton(g: Graphics, w: number, h: number, colorHex: string): void {
        g.clear();
        g.fillColor = new Color(colorHex);
        g.roundRect(-w / 2, -h / 2, w, h, 24);
        g.fill();
        g.strokeColor = new Color(PALETTE.outline);
        g.lineWidth = 6;
        g.roundRect(-w / 2, -h / 2, w, h, 24);
        g.stroke();
    }

    private drawBeltStripes(): void {
        if (!this._beltStripesGfx) return;
        const g = this._beltStripesGfx;
        g.clear();
        const hw = GAME_RULES.beltWidth / 2 - 8;
        g.strokeColor = new Color(PALETTE.beltStripe);
        g.lineWidth = 10;
        for (let y = GAME_RULES.beltTopY - this._beltOffset; y > GAME_RULES.beltBottomY + 12; y -= 56) {
            g.moveTo(-hw, y + 10);
            g.lineTo(0, y - 14);
            g.lineTo(hw, y + 10);
        }
        g.stroke();
    }

    private drawSortZone(tier: number): void {
        if (this._sortZoneSprite) {
            this._sortZoneSprite.color =
                tier >= 2
                    ? new Color(PALETTE.superPink)
                    : tier === 1
                        ? new Color(PALETTE.feverGold)
                        : new Color('#FFFFFF');
            return;
        }
        if (!this._sortZoneGfx) return;
        const g = this._sortZoneGfx;
        g.clear();
        const hw = GAME_RULES.beltWidth / 2 - 14;
        g.strokeColor =
            tier >= 2
                ? new Color(PALETTE.superPink)
                : tier === 1
                    ? new Color(PALETTE.feverGold)
                    : new Color(255, 255, 255, 195);
        g.lineWidth = tier > 0 ? 6 : 4;
        g.roundRect(-hw, -58, hw * 2, 116, 18);
        g.stroke();
    }

    private drawFeverFrame(tier: number): void {
        if (this._feverBgOpacity) {
            tween(this._feverBgOpacity)
                .stop()
                .to(0.28, { opacity: tier > 0 ? 225 : 0 })
                .start();
        }
        if (!this._feverFrameGfx) return;
        const g = this._feverFrameGfx;
        g.clear();
        if (tier <= 0) return;
        g.strokeColor = tier >= 2 ? new Color(255, 90, 121, 210) : new Color(255, 224, 102, 200);
        g.lineWidth = tier >= 2 ? 20 : 16;
        g.rect(-DESIGN_WIDTH / 2 + 8, -DESIGN_HEIGHT / 2 + 8, DESIGN_WIDTH - 16, DESIGN_HEIGHT - 16);
        g.stroke();
    }

    private drawNextPreview(): void {
        if (this._nextPreviewSprite) {
            const sf = this.getCandySprite(this._nextCandyType);
            if (sf) this._nextPreviewSprite.spriteFrame = sf;
        } else if (this._nextPreviewGfx) {
            drawCandyShape(this._nextPreviewGfx, this._nextCandyType, 21, false);
        }
        if (this._nextBubbleNode) {
            tween(this._nextBubbleNode)
                .to(0.07, { scale: new Vec3(1.18, 1.18, 1) })
                .to(0.09, { scale: new Vec3(1, 1, 1) })
                .start();
        }
    }

    private updateStageHud(): void {
        if (!this._stageOrderLabel || this._mode !== GameMode.Stage) return;
        const cfg = this.getCurrentStageCfg();
        const parts: string[] = [];
        for (const k of Object.keys(cfg.orders)) {
            const t = Number(k) as CandyType;
            const done = Math.min(this._orderDone[t] || 0, cfg.orders[t]);
            parts.push(`${CANDY_VISUALS[t].name}${done}/${cfg.orders[t]}`);
        }
        const sec = Math.max(0, Math.ceil(this._stageTimeLeft));
        this._stageOrderLabel.string = `第${cfg.stage}关  ${parts.join(' ')}  ${sec}s`;
    }

    private updateScoreLabel(bounce: boolean): void {
        if (!this._scoreLabel) return;
        this._scoreLabel.string = String(this._score);
        if (bounce) {
            tween(this._scoreLabel.node)
                .to(0.06, { scale: new Vec3(1.18, 1.18, 1) })
                .to(0.08, { scale: new Vec3(1, 1, 1) })
                .start();
        }
    }

    private updateComboLabel(): void {
        if (!this._comboLabel || !this._comboNode || (!this._comboBurstGfx && !this._comboBurstSprite)) return;
        if (this._combo < 3) {
            this._comboNode.active = false;
            return;
        }

        this._comboNode.active = true;
        this._comboLabel.string = `×${this._combo}\n连击`;
        this._comboLabel.fontSize = this._combo >= 15 ? 30 : 27;
        this._comboLabel.lineHeight = this._combo >= 15 ? 28 : 26;

        // Tiered comic explosion colors
        let outerHex = '#FFD13B';
        let innerHex = '#FFF3B0';
        let textHex = '#FF5A79';
        let outlineHex = '#FFFFFF';
        if (this._combo >= 20) {
            outerHex = '#FF4D6D';
            innerHex = '#FFE066';
            textHex = '#FFFFFF';
            outlineHex = PALETTE.outline;
        } else if (this._combo >= 10) {
            outerHex = '#FF5A79';
            innerHex = '#FFD1DC';
            textHex = '#FFFFFF';
            outlineHex = '#A81C3E';
        } else if (this._combo >= 5) {
            outerHex = '#FFA94D';
            innerHex = '#FFE8B8';
            textHex = '#D9381E';
            outlineHex = '#FFFFFF';
        }
        this._comboLabel.color = new Color(textHex);
        this.applyCandyTextStyle(this._comboLabel, outlineHex, 4, true);

        // Draw or tint comic starburst behind text
        if (this._comboBurstSprite) {
            this._comboBurstSprite.color = new Color(outerHex);
        } else if (this._comboBurstGfx) {
            const g = this._comboBurstGfx;
            g.clear();
            const spikes = 12;
            const drawBurst = (rx: number, ry: number, innerRatio: number, fillHex: string, strokeHex?: string) => {
                g.fillColor = new Color(fillHex);
                for (let i = 0; i < spikes * 2; i++) {
                    const ang = (Math.PI / spikes) * i;
                    const factor = i % 2 === 0 ? 1 : innerRatio;
                    const px = Math.cos(ang) * rx * factor;
                    const py = Math.sin(ang) * ry * factor;
                    if (i === 0) g.moveTo(px, py);
                    else g.lineTo(px, py);
                }
                g.close();
                g.fill();
                if (strokeHex) {
                    g.strokeColor = new Color(strokeHex);
                    g.lineWidth = 4;
                    for (let i = 0; i < spikes * 2; i++) {
                        const ang = (Math.PI / spikes) * i;
                        const factor = i % 2 === 0 ? 1 : innerRatio;
                        const px = Math.cos(ang) * rx * factor;
                        const py = Math.sin(ang) * ry * factor;
                        if (i === 0) g.moveTo(px, py);
                        else g.lineTo(px, py);
                    }
                    g.close();
                    g.stroke();
                }
            };
            drawBurst(84, 52, 0.72, outerHex, PALETTE.outline);
            drawBurst(64, 38, 0.75, innerHex);
        }

        // Explosive pop + slight comic tilt
        const tilt = (Math.random() - 0.5) * 14;
        this._comboNode.angle = tilt;
        this._comboNode.setScale(0.35, 0.35, 1);
        tween(this._comboNode)
            .stop()
            .to(0.08, { scale: new Vec3(1.38, 0.88, 1) })
            .to(0.07, { scale: new Vec3(0.94, 1.12, 1) })
            .to(0.08, { scale: new Vec3(1.04, 1.04, 1) })
            .to(0.08, { scale: new Vec3(1, 1, 1) })
            .start();

        // Sparkle burst around badge on milestone combos
        if (this._combo >= 5 && (this._combo % 5 === 0 || this._combo === 3)) {
            this.spawnBurst(0, 578, outerHex, 8, true);
        } else {
            this.spawnBurst(0, 578, innerHex, 4, false);
        }
    }

    private updateHearts(): void {
        if (this._heartSprites.length > 0) {
            this._heartSprites.forEach((sp, idx) => {
                const sf = idx < this._hp ? this.iconHeartFull : this.iconHeartEmpty;
                if (sf) sp.spriteFrame = sf;
            });
            return;
        }
        this._heartGfxNodes.forEach((g, idx) => {
            g.clear();
            const full = idx < this._hp;
            g.fillColor = new Color(full ? PALETTE.heartFull : PALETTE.heartEmpty);
            g.circle(-8, 4, 10);
            g.circle(8, 4, 10);
            g.moveTo(-17, 1);
            g.lineTo(0, -15);
            g.lineTo(17, 1);
            g.close();
            g.fill();
            g.strokeColor = new Color(PALETTE.outline);
            g.lineWidth = 2.5;
            g.moveTo(-17, 1);
            g.lineTo(0, -15);
            g.lineTo(17, 1);
            g.stroke();
        });
    }

    private drawFeverBar(): void {
        if (this._mode !== GameMode.Endless) return;
        const ratio =
            this._feverTier > 0
                ? Math.max(0, this._feverTimer / ENDLESS_RULES.feverDuration)
                : Math.min(1, this._feverMeter / ENDLESS_RULES.feverTriggerCombo);
        if (this._feverMaskTf) {
            this._feverMaskTf.setContentSize(Math.max(0, 368 * ratio), 20);
        } else if (this._feverFillGfx) {
            const g = this._feverFillGfx;
            g.clear();
            if (ratio <= 0.01) return;
            g.fillColor = new Color(this._feverTier >= 2 ? PALETTE.superPink : this._feverTier === 1 ? PALETTE.feverGold : PALETTE.feverOrange);
            g.roundRect(-186, -8, Math.max(16, 372 * ratio), 16, 8);
            g.fill();
        }
    }
}
