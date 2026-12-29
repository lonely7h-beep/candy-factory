import { _decorator, Component, Graphics, Label, Node, Sprite, UITransform, Color, Layers, Button, Vec3, tween, SpriteFrame, Mask, Font } from 'cc';
import { CANDY_VISUALS, CandyType, GAME_RULES, PALETTE } from './CandyConfig';

const { ccclass } = _decorator;

export interface JarSprites {
    bodyBack: SpriteFrame | null;
    glassFront: SpriteFrame | null;
    lidGold: SpriteFrame | null;
    labelCard: SpriteFrame | null;
    fill: SpriteFrame | null;
    candyIcon: SpriteFrame | null;
    font?: Font | null;
}

@ccclass('CandyJar')
export class CandyJar extends Component {
    public type: CandyType = CandyType.Strawberry;
    public count = 0;
    public isAnimating = false;
    public baseX = 0;
    public baseY = 0;

    private _fillGfx: Graphics | null = null;
    private _fillMaskTf: UITransform | null = null;
    private _lidNode: Node | null = null;
    private _countLabel: Label | null = null;
    private _onClick: (() => void) | null = null;

    public init(type: CandyType, x: number, y: number, onClick: () => void, sprites?: JarSprites): void {
        this.type = type;
        this.baseX = x;
        this.baseY = y;
        this.count = 0;
        this.isAnimating = false;
        this._onClick = onClick;

        this.node.layer = Layers.Enum.UI_2D;
        this.node.setPosition(x, y, 0);
        const tf = this.node.getComponent(UITransform) || this.node.addComponent(UITransform);
        tf.setContentSize(196, 224);

        const v = CANDY_VISUALS[type];

        // 1. Back wall
        if (sprites?.bodyBack) {
            const backNode = new Node('BodyBack');
            backNode.layer = Layers.Enum.UI_2D;
            backNode.addComponent(UITransform).setContentSize(196, 220);
            const sp = backNode.addComponent(Sprite);
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = sprites.bodyBack;
            this.node.addChild(backNode);
        } else {
            const backG = this.node.getComponent(Graphics) || this.node.addComponent(Graphics);
            backG.clear();
            backG.fillColor = new Color(PALETTE.cardBg);
            backG.roundRect(-84, -95, 168, 178, 30);
            backG.fill();
        }

        // 2. Dynamic fill layer (masked sprite or Graphics rect)
        if (sprites?.fill) {
            const maskNode = new Node('FillMask');
            maskNode.layer = Layers.Enum.UI_2D;
            maskNode.setPosition(0, -82, 0);
            const mtf = maskNode.addComponent(UITransform);
            mtf.setAnchorPoint(0.5, 0);
            mtf.setContentSize(152, 0);
            maskNode.addComponent(Mask).type = Mask.Type.GRAPHICS_RECT;
            this._fillMaskTf = mtf;

            const fillImg = new Node('FillImg');
            fillImg.layer = Layers.Enum.UI_2D;
            fillImg.setPosition(0, 74, 0);
            fillImg.addComponent(UITransform).setContentSize(152, 148);
            const sp = fillImg.addComponent(Sprite);
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = sprites.fill;
            maskNode.addChild(fillImg);
            this.node.addChild(maskNode);
        } else {
            const fillNode = new Node('Fill');
            fillNode.layer = Layers.Enum.UI_2D;
            fillNode.addComponent(UITransform).setContentSize(160, 160);
            this._fillGfx = fillNode.addComponent(Graphics);
            this.node.addChild(fillNode);
        }

        // 3. Front glass highlight
        const frontNode = new Node('Front');
        frontNode.layer = Layers.Enum.UI_2D;
        frontNode.addComponent(UITransform).setContentSize(196, 220);
        if (sprites?.glassFront) {
            const sp = frontNode.addComponent(Sprite);
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = sprites.glassFront;
        } else {
            const fg = frontNode.addComponent(Graphics);
            fg.strokeColor = new Color(PALETTE.outline);
            fg.lineWidth = 6;
            fg.roundRect(-84, -95, 168, 178, 30);
            fg.stroke();
            fg.fillColor = new Color(v.color);
            fg.roundRect(-68, 72, 136, 26, 12);
            fg.fill();
            fg.strokeColor = new Color(PALETTE.outline);
            fg.lineWidth = 5;
            fg.roundRect(-68, 72, 136, 26, 12);
            fg.stroke();
            fg.fillColor = new Color(255, 255, 255, 165);
            fg.ellipse(-54, 18, 12, 34);
            fg.fill();
        }
        this.node.addChild(frontNode);

        // 4. Sticker label card
        const stickerNode = new Node('LabelCard');
        stickerNode.layer = Layers.Enum.UI_2D;
        stickerNode.setPosition(0, -34, 0);
        stickerNode.addComponent(UITransform).setContentSize(112, 92);
        if (sprites?.labelCard) {
            const sp = stickerNode.addComponent(Sprite);
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = sprites.labelCard;
        } else {
            const sg = stickerNode.addComponent(Graphics);
            sg.fillColor = new Color(255, 251, 245, 235);
            sg.roundRect(-56, -44, 112, 88, 16);
            sg.fill();
            sg.strokeColor = new Color(PALETTE.cardShadow);
            sg.lineWidth = 3;
            sg.roundRect(-56, -44, 112, 88, 16);
            sg.stroke();
        }
        this.node.addChild(stickerNode);

        // Icon or name on sticker
        if (sprites?.candyIcon) {
            const iconNode = new Node('CandyIcon');
            iconNode.layer = Layers.Enum.UI_2D;
            iconNode.setPosition(0, -14, 0);
            iconNode.addComponent(UITransform).setContentSize(42, 42);
            const sp = iconNode.addComponent(Sprite);
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = sprites.candyIcon;
            this.node.addChild(iconNode);
        } else {
            const nameNode = new Node('JarName');
            nameNode.layer = Layers.Enum.UI_2D;
            nameNode.setPosition(0, -16, 0);
            nameNode.addComponent(UITransform).setContentSize(100, 32);
            const nameLbl = nameNode.addComponent(Label);
            nameLbl.string = v.name;
            nameLbl.fontSize = 24;
            nameLbl.lineHeight = 28;
            nameLbl.color = new Color(PALETTE.outline);
            nameLbl.isBold = true;
            if (sprites?.font) nameLbl.font = sprites.font;
            nameLbl.horizontalAlign = Label.HorizontalAlign.CENTER;
            nameLbl.verticalAlign = Label.VerticalAlign.CENTER;
            this.node.addChild(nameNode);
        }

        // Count text
        const countNode = new Node('JarCount');
        countNode.layer = Layers.Enum.UI_2D;
        countNode.setPosition(0, -56, 0);
        countNode.addComponent(UITransform).setContentSize(120, 34);
        this._countLabel = countNode.addComponent(Label);
        this._countLabel.fontSize = 26;
        this._countLabel.lineHeight = 30;
        this._countLabel.color = new Color(PALETTE.outline);
        this._countLabel.isBold = true;
        if (sprites?.font) this._countLabel.font = sprites.font;
        this._countLabel.enableOutline = true;
        this._countLabel.outlineColor = new Color('#FFFFFF');
        this._countLabel.outlineWidth = 2;
        this._countLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        this._countLabel.verticalAlign = Label.VerticalAlign.CENTER;
        this.node.addChild(countNode);

        // 5. Gold lid (shown on full animation)
        this._lidNode = new Node('Lid');
        this._lidNode.layer = Layers.Enum.UI_2D;
        this._lidNode.setPosition(0, 96, 0);
        if (sprites?.lidGold) {
            this._lidNode.addComponent(UITransform).setContentSize(166, 54);
            const sp = this._lidNode.addComponent(Sprite);
            sp.sizeMode = Sprite.SizeMode.CUSTOM;
            sp.spriteFrame = sprites.lidGold;
        } else {
            this._lidNode.addComponent(UITransform).setContentSize(154, 34);
            const lg = this._lidNode.addComponent(Graphics);
            lg.fillColor = new Color(PALETTE.feverGold);
            lg.roundRect(-74, -14, 148, 28, 10);
            lg.fill();
            lg.strokeColor = new Color(PALETTE.outline);
            lg.lineWidth = 5;
            lg.roundRect(-74, -14, 148, 28, 10);
            lg.stroke();
        }
        this._lidNode.active = false;
        this.node.addChild(this._lidNode);

        const btn = this.node.addComponent(Button);
        btn.transition = Button.Transition.SCALE;
        btn.zoomScale = 0.93;
        this.node.on(Button.EventType.CLICK, () => this._onClick?.(), this);

        this.updateVisual();
    }

    public reset(): void {
        this.count = 0;
        this.isAnimating = false;
        this.node.setScale(1, 1, 1);
        this.node.setPosition(this.baseX, this.baseY, 0);
        if (this._lidNode) this._lidNode.active = false;
        this.updateVisual();
    }

    public updateVisual(): void {
        const ratio = this.count / GAME_RULES.jarCapacity;
        if (this._fillMaskTf) {
            this._fillMaskTf.setContentSize(152, Math.max(0, 148 * ratio));
        } else if (this._fillGfx) {
            this._fillGfx.clear();
            if (ratio > 0) {
                const fillH = Math.max(22, 152 * ratio);
                this._fillGfx.fillColor = new Color(CANDY_VISUALS[this.type].color);
                this._fillGfx.roundRect(-78, -89, 156, fillH, 22);
                this._fillGfx.fill();
            }
        }
        if (this._countLabel) {
            this._countLabel.string = `${this.count}/${GAME_RULES.jarCapacity}`;
        }
    }

    public pulseWarning(pulseTime: number): void {
        if (this.isAnimating) return;
        if (this.count >= GAME_RULES.jarCapacity - 1) {
            const s = 1.0 + Math.sin(pulseTime * 9) * 0.045;
            this.node.setScale(s, s, 1);
        }
    }

    public playPressBounce(): void {
        tween(this.node)
            .to(0.05, { scale: new Vec3(0.92, 0.92, 1) })
            .to(0.09, { scale: new Vec3(1, 1, 1) })
            .start();
    }

    public playReceiveBounce(): void {
        tween(this.node)
            .to(0.06, { scale: new Vec3(1.12, 0.88, 1) })
            .to(0.09, { scale: new Vec3(1, 1, 1) })
            .start();
    }

    public playWrongShake(): void {
        tween(this.node)
            .to(0.045, { position: new Vec3(this.baseX - 12, this.baseY, 0) })
            .to(0.045, { position: new Vec3(this.baseX + 12, this.baseY, 0) })
            .to(0.045, { position: new Vec3(this.baseX, this.baseY, 0) })
            .start();
    }

    public addProgress(amount: number, onFull: () => void): void {
        this.count = Math.min(GAME_RULES.jarCapacity, this.count + amount);
        this.updateVisual();
        this.playReceiveBounce();

        if (this.count >= GAME_RULES.jarCapacity && !this.isAnimating) {
            this.isAnimating = true;
            if (this._lidNode) {
                this._lidNode.active = true;
                this._lidNode.setPosition(0, 178, 0);
                this._lidNode.setScale(1.15, 0.85, 1);
                tween(this._lidNode)
                    .to(0.11, { position: new Vec3(0, 96, 0), scale: new Vec3(1.06, 0.92, 1) })
                    .to(0.06, { scale: new Vec3(1, 1, 1) })
                    .start();
            }
            onFull();

            tween(this.node)
                .delay(0.16)
                .to(0.12, { scale: new Vec3(1.16, 1.16, 1) })
                .to(0.22, { position: new Vec3(this.baseX, this.baseY + 120, 0), scale: new Vec3(0.75, 0.75, 1) })
                .call(() => {
                    this.count = 0;
                    if (this._lidNode) {
                        this._lidNode.active = false;
                        this._lidNode.setPosition(0, 96, 0);
                    }
                    this.updateVisual();
                    this.node.setPosition(this.baseX, this.baseY - 90, 0);
                    this.node.setScale(0.7, 0.7, 1);
                })
                .to(0.18, { position: new Vec3(this.baseX, this.baseY, 0), scale: new Vec3(1, 1, 1) })
                .call(() => {
                    this.isAnimating = false;
                })
                .start();
        }
    }
}
