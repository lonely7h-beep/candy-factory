# 《糖果工厂》第二批精修美术素材清单与统一提示词

> **用途**：补齐当前仍用代码绘制的 UI 细节、模式图标、Fever 氛围背景与第 4 色蓝莓填充，使全游戏 **100% 统一为 Q 弹奶油糖果风**。
> **放置目录**：生成后放入 `assets/textures/ui/`、`assets/textures/jar/` 或 `assets/textures/scene/` 对应文件夹即可（无需改动已有 39 张素材）。

---

## 全局统一风格锁（每张图出图必带）

### `[STYLE_PREFIX]`
```text
Q-cute glossy casual mobile game art asset, soft candy factory toy aesthetic, thick rounded warm cocoa-brown outlines (#4A342E, no pure black), unified top-left 45-degree soft studio lighting, smooth jelly/gummy cel-shading with crisp white specular highlights, pastel macaron warm color palette, clean vector-like crisp edges
```

### `[STYLE_SUFFIX]`
```text
front view, centered composition, generous padding around object, isolated on pure solid flat white background (#FFFFFF), no floor shadow extending far, no text, no watermark, high readability WeChat mini-game UI style, 2D game sprite
```

### `[NEGATIVE_PROMPT]`
```text
pure black outline, photorealistic, harsh shadows, gritty texture, noise, blur, cropped, cut off, extra objects, text, letters, numbers, watermark, signature, complex background, busy details, skewed perspective
```

---

## 第二批素材清单（共 10 张，全部高性价比）

| # | 文件名 | 放入目录 | 建议尺寸 | 替换/新增位置 |
| :-: | :--- | :--- | :---: | :--- |
| 1 | `icon_pause.png` | `assets/textures/ui/` | `96 × 96` | 左上角【暂停】按钮图标 |
| 2 | `ui_bubble_next.png` | `assets/textures/ui/` | `140 × 140` | 出糖口右侧“下一颗”思考气泡框 |
| 3 | `icon_star_gold.png` | `assets/textures/ui/` | `128 × 128` | 闯关结算评星（亮金星） |
| 4 | `icon_star_empty.png` | `assets/textures/ui/` | `128 × 128` | 闯关结算评星（空灰星） |
| 5 | `icon_mode_stage.png` | `assets/textures/ui/` | `96 × 96` | 首页【闯关模式】左侧奖杯/小旗图标 |
| 6 | `icon_mode_endless.png` | `assets/textures/ui/` | `96 × 96` | 首页【无限火力】左侧火焰图标 |
| 7 | `ui_combo_burst.png` | `assets/textures/ui/` | `256 × 140` | 顶部连击漫画爆炸底框（纯白可染色） |
| 8 | `ui_sort_frame.png` | `assets/textures/ui/` | `360 × 140` | 传送带底部分拣虚线高亮框 + 四角星芒 |
| 9 | `jar_fill_blueberry.png` | `assets/textures/jar/` | `180 × 180` | 第 4 色蓝莓罐内部糖果填充 |
| 10 | `bg_factory_fever.png` | `assets/textures/scene/` | `750 × 1334` | `FEVER ×2 / SUPER ×3` 狂热金光背景 |

---

## 逐项 AI 提示词

### 1. `icon_pause.png`
```text
[STYLE_PREFIX], single cute chunky pause button icon consisting of two rounded vertical pill bars side by side in warm cream-brown (#4A342E) inside a soft peach-cream circular frame (#F7E3CE), clean minimal high-contrast game UI icon, [STYLE_SUFFIX]
```

### 2. `ui_bubble_next.png`
```text
[STYLE_PREFIX], single cute fluffy rounded cloud-shaped thought bubble frame in warm cream-white (#FFFBF5) with two tiny trailing round bubble dots pointing toward the bottom-left, thick cocoa-brown outline (#4A342E), completely empty smooth center for placing a candy icon inside, [STYLE_SUFFIX]
```

### 3. `icon_star_gold.png`
```text
[STYLE_PREFIX], single plump glossy golden 5-point victory star icon (#FFD13B) with warm orange-gold bevel (#FFA94D), bright top-left white jelly highlight, joyful game reward rating star, [STYLE_SUFFIX]
```

### 4. `icon_star_empty.png`
```text
[STYLE_PREFIX], single plump rounded 5-point star icon in muted warm grey-beige (#D8CFC6), subtle inner shadow, clean inactive un-earned game rating star matching a gold star silhouette, [STYLE_SUFFIX]
```

### 5. `icon_mode_stage.png`
```text
[STYLE_PREFIX], single cute chunky golden mini trophy cup icon (#FFD13B) with rounded handles and a small star emblem on the cup, compact adorable casual game mode icon, [STYLE_SUFFIX]
```

### 6. `icon_mode_endless.png`
```text
[STYLE_PREFIX], single cute plump stylized cartoon flame icon with smooth rounded curves, bright yellow inner core (#FFE066) transitioning to coral-orange outer flame (#FF5A5F), energetic playful casual game icon, [STYLE_SUFFIX]
```

### 7. `ui_combo_burst.png`
```text
[STYLE_PREFIX], single wide comic-book jagged 12-point starburst explosion badge shape, pure flat white inner fill (#FFFFFF) for runtime color tinting, thick warm cocoa-brown outer outline (#4A342E), completely blank empty smooth center with no text, [STYLE_SUFFIX]
```

### 8. `ui_sort_frame.png`（*注：纯黑底出图方便扣透明，或直接要透明底*）
```text
flat clean 2D game UI glowing horizontal rounded-rectangle dashed outline frame (#FFFFFF), thick smooth rounded dashes, 4 tiny cute sparkling 4-point stars on the four corners, soft subtle outer white glow, completely empty hollow center, centered on pure solid dark slate background (#495264) for easy cutout, no text, no candy
```

### 9. `jar_fill_blueberry.png`
```text
[STYLE_PREFIX], tight pile texture of glossy cute blueberry-blue (#4D96FF) rounded diamond and oval gummy candies packed closely together, flat front view, seamless fill block for inside a glass jar, bright sky-blue specular highlights (#CBE0FF), no jar outline, no text
```

### 10. `bg_factory_fever.png`（*注：整图竖屏，不加 `isolated on white background`*）
```text
Q-cute casual mobile game background illustration, 9:16 vertical portrait 750x1334, festive golden warm candy factory wall (#FFF0C2) with soft glowing diagonal sunburst stripes (#FFE082), pastel golden and coral decorative gears softly placed along the far left and right edges, shimmering tiny floating starlight dust, completely open empty clean center space for conveyor belt and UI, no characters, no text, joyous fever bonus mode atmosphere
```

---

## 生成完后的接入步骤

把生成的 PNG 按上面文件名放到对应目录后告诉我，我会一次性帮你：
1. 刷新资产并绑定全部新 `SpriteFrame` 到 `CandyFactory.scene`；
2. 同步补上 **糖果接地投影、盖子“啪”砸落动画、`5/6` 瓶口冒星、扣血闪红边、Fever 切换金光背景与齿轮加速**。
