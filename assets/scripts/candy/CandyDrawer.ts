import { Graphics, Color } from 'cc';
import { CANDY_VISUALS, CandyType } from './CandyConfig';

export function drawCandyShape(g: Graphics, type: CandyType, r: number, highlight = false): void {
    g.clear();
    const v = CANDY_VISUALS[type];
    const lineW = Math.max(3, r * 0.1);

    // Optional soft active-target halo
    if (highlight) {
        g.strokeColor = new Color(255, 255, 255, 235);
        g.lineWidth = Math.max(5, r * 0.14);
        g.circle(0, 0, r + 9);
        g.stroke();
    }

    // Soft drop shadow (bottom-right)
    g.fillColor = new Color(74, 52, 46, 55);
    g.circle(r * 0.08, -r * 0.1, r * 0.96);
    g.fill();

    if (type === CandyType.Strawberry) {
        // Plump round gummy
        g.fillColor = new Color(v.color);
        g.circle(0, 0, r);
        g.fill();
        g.strokeColor = new Color(v.outlineColor);
        g.lineWidth = lineW;
        g.circle(0, 0, r - lineW * 0.4);
        g.stroke();

        // Top-left jelly highlight
        g.fillColor = new Color(255, 255, 255, 190);
        g.ellipse(-r * 0.3, r * 0.32, r * 0.24, r * 0.13);
        g.fill();
        g.fillColor = new Color(255, 255, 255, 170);
        g.circle(-r * 0.06, r * 0.46, r * 0.08);
        g.fill();
        // Cute sugar dots
        g.fillColor = new Color(v.darkColor);
        g.circle(r * 0.26, -r * 0.16, r * 0.06);
        g.circle(r * 0.02, -r * 0.32, r * 0.055);
        g.circle(-r * 0.24, -r * 0.18, r * 0.055);
    } else if (type === CandyType.Lemon) {
        // Rounded square hard candy
        const s = r * 1.72;
        const corner = r * 0.44;
        g.fillColor = new Color(v.color);
        g.roundRect(-s / 2, -s / 2, s, s, corner);
        g.fill();
        g.strokeColor = new Color(v.outlineColor);
        g.lineWidth = lineW;
        g.roundRect(-s / 2 + lineW * 0.3, -s / 2 + lineW * 0.3, s - lineW * 0.6, s - lineW * 0.6, corner);
        g.stroke();

        // Subtle inner cross shine
        g.strokeColor = new Color(v.highlightColor);
        g.lineWidth = Math.max(2, r * 0.1);
        g.moveTo(-r * 0.36, r * 0.36);
        g.lineTo(-r * 0.1, r * 0.1);
        g.stroke();
        g.fillColor = new Color(255, 255, 255, 200);
        g.ellipse(-r * 0.26, r * 0.34, r * 0.24, r * 0.11);
        g.fill();
    } else if (type === CandyType.Mint) {
        // Rounded hexagon candy
        const pts: { x: number; y: number }[] = [];
        for (let i = 0; i < 6; i++) {
            const ang = (Math.PI / 3) * i - Math.PI / 6;
            pts.push({ x: Math.cos(ang) * r * 1.03, y: Math.sin(ang) * r * 1.03 });
        }
        g.fillColor = new Color(v.color);
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < 6; i++) g.lineTo(pts[i].x, pts[i].y);
        g.close();
        g.fill();
        g.strokeColor = new Color(v.outlineColor);
        g.lineWidth = lineW;
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < 6; i++) g.lineTo(pts[i].x, pts[i].y);
        g.close();
        g.stroke();

        // Center leaf-like bright mark
        g.fillColor = new Color(v.highlightColor);
        g.ellipse(0, 0, r * 0.34, r * 0.18);
        g.fill();
        g.fillColor = new Color(255, 255, 255, 200);
        g.circle(-r * 0.26, r * 0.34, r * 0.13);
        g.fill();
    } else if (type === CandyType.Bad) {
        // Jagged burnt cocoa candy with crooked X face
        const spikes = 10;
        g.fillColor = new Color(v.color);
        for (let i = 0; i < spikes * 2; i++) {
            const ang = (Math.PI / spikes) * i;
            const rad = i % 2 === 0 ? r * 1.05 : r * 0.78;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad;
            if (i === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
        }
        g.close();
        g.fill();
        g.strokeColor = new Color(v.outlineColor);
        g.lineWidth = lineW;
        for (let i = 0; i < spikes * 2; i++) {
            const ang = (Math.PI / spikes) * i;
            const rad = i % 2 === 0 ? r * 1.05 : r * 0.78;
            const px = Math.cos(ang) * rad;
            const py = Math.sin(ang) * rad;
            if (i === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
        }
        g.close();
        g.stroke();

        // Warning X
        g.strokeColor = new Color('#FFD1DC');
        g.lineWidth = Math.max(3, r * 0.15);
        g.moveTo(-r * 0.32, -r * 0.3);
        g.lineTo(r * 0.32, r * 0.3);
        g.moveTo(r * 0.32, -r * 0.3);
        g.lineTo(-r * 0.32, r * 0.3);
        g.stroke();
    } else if (type === CandyType.Rainbow) {
        // 5-point sparkling rainbow star
        const outer = r * 1.12;
        const inner = r * 0.56;
        g.fillColor = new Color('#FFE066');
        drawStarPath(g, outer, inner);
        g.fill();
        g.strokeColor = new Color('#FFFFFF');
        g.lineWidth = lineW;
        drawStarPath(g, outer, inner);
        g.stroke();

        // Multi-color core slices
        const sliceColors = ['#FF5A79', '#FFD13B', '#4CD38A', '#4D96FF'];
        sliceColors.forEach((hex, idx) => {
            g.fillColor = new Color(hex);
            g.circle(
                Math.cos((Math.PI / 2) * idx) * r * 0.22,
                Math.sin((Math.PI / 2) * idx) * r * 0.22,
                r * 0.19
            );
            g.fill();
        });
        g.fillColor = new Color('#FFFFFF');
        g.circle(0, 0, r * 0.16);
        g.fill();
    }
}

function drawStarPath(g: Graphics, outer: number, inner: number): void {
    for (let i = 0; i < 10; i++) {
        const ang = Math.PI / 2 + (Math.PI / 5) * i;
        const rad = i % 2 === 0 ? outer : inner;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
    }
    g.close();
}

export function drawGear(g: Graphics, r: number, colorHex: string): void {
    g.clear();
    const teeth = 8;
    g.fillColor = new Color(colorHex);
    for (let i = 0; i < teeth * 2; i++) {
        const ang = (Math.PI / teeth) * i;
        const rad = i % 2 === 0 ? r : r * 0.78;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
    }
    g.close();
    g.fill();
    g.fillColor = new Color('#FFF3E6');
    g.circle(0, 0, r * 0.34);
    g.fill();
}
