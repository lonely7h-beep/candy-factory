import { _decorator, Component, Graphics, Sprite, UITransform, Color, Layers, Node } from 'cc';
import { CANDY_VISUALS, CandyType, GAME_RULES } from './CandyConfig';
import { drawCandyShape } from './CandyDrawer';
import { CandyAssets } from './CandyAssets';

const { ccclass } = _decorator;

@ccclass('CandyItem')
export class CandyItem extends Component {
    public candyId = 0;
    public type: CandyType = CandyType.Strawberry;
    public posY = GAME_RULES.spawnY;
    public isFlying = false;
    public isHighlighted = false;

    private _gfx: Graphics | null = null;
    private _ringGfx: Graphics | null = null;
    private _sprite: Sprite | null = null;
    private _usesSprite = false;

    public init(id: number, type: CandyType, radius = GAME_RULES.candyRadius): void {
        this.candyId = id;
        this.type = type;
        this.posY = GAME_RULES.spawnY;
        this.isFlying = false;
        this.isHighlighted = false;

        const size = radius * 2 + 24;
        const tf = this.node.getComponent(UITransform) || this.node.addComponent(UITransform);
        tf.setContentSize(size, size);

        // Separate highlight ring so sprite mode and graphics mode both get crisp glow
        const ringNode = new Node('HighlightRing');
        ringNode.layer = Layers.Enum.UI_2D;
        this.node.addChild(ringNode);
        this._ringGfx = ringNode.addComponent(Graphics);

        // Soft grounded drop shadow so candies feel thick on top of the belt
        const shadowNode = new Node('DropShadow');
        shadowNode.layer = Layers.Enum.UI_2D;
        shadowNode.setPosition(3, -radius * 0.16, 0);
        const shG = shadowNode.addComponent(Graphics);
        shG.fillColor = new Color(36, 26, 24, 92);
        shG.ellipse(0, 0, radius * 0.92, radius * 0.72);
        shG.fill();
        this.node.addChild(shadowNode);

        const cached = CandyAssets.getCached(CANDY_VISUALS[type].assetKey);
        if (cached) {
            this._usesSprite = true;
            const spriteNode = new Node('Sprite');
            spriteNode.layer = Layers.Enum.UI_2D;
            spriteNode.addComponent(UITransform).setContentSize(radius * 2.1, radius * 2.1);
            this._sprite = spriteNode.addComponent(Sprite);
            this._sprite.spriteFrame = cached;
            this.node.addChild(spriteNode);
        } else {
            this._usesSprite = false;
            const gfxNode = new Node('Gfx');
            gfxNode.layer = Layers.Enum.UI_2D;
            this._gfx = gfxNode.addComponent(Graphics);
            drawCandyShape(this._gfx, type, radius, false);
            this.node.addChild(gfxNode);
        }

        this.setHighlighted(false, radius);
    }

    public setHighlighted(highlighted: boolean, radius = GAME_RULES.candyRadius): void {
        if (this.isHighlighted === highlighted && this._ringGfx) return;
        this.isHighlighted = highlighted;
        if (!this._ringGfx) return;
        this._ringGfx.clear();
        if (highlighted) {
            this._ringGfx.strokeColor = new Color(255, 255, 255, 240);
            this._ringGfx.lineWidth = Math.max(5, radius * 0.14);
            this._ringGfx.circle(0, 0, radius + 9);
            this._ringGfx.stroke();
        }
        if (!this._usesSprite && this._gfx) {
            drawCandyShape(this._gfx, this.type, radius, false);
        }
    }
}
