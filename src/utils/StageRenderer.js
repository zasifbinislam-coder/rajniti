// Procedural stage renderer with optional real image override.
//
// To use real backgrounds: drop a PNG/JPG at  assets/stages/<STAGE_ID>.png
// (e.g. assets/stages/MANIK_MIA.png). It will be auto-loaded and used.
// If the file is missing, the procedural illustration runs as fallback.

import { GAME_WIDTH, GAME_HEIGHT, FLOOR_Y } from '../constants.js';

export { FLOOR_Y };

export class StageRenderer {
    constructor(scene, stage) {
        this.scene = scene;
        this.stage = stage;
        this.layers = {};
        this.weatherTimer = 0;
        this.realImageLoaded = false;
        this.build();
    }

    build() {
        const { stage, scene } = this;
        const tex = `stage_bg_${stage.id}`;

        // sky gradient (drawn first, behind everything)
        this.layers.sky = scene.add.graphics();
        this.layers.sky.fillGradientStyle(stage.skyTop, stage.skyTop, stage.skyBottom, stage.skyBottom, 1);
        this.layers.sky.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        this.layers.sky.setDepth(-100);

        // Always draw procedural first (instant).
        this.drawProcedural();

        // Real images are opt-in: stage.realImage = true (and a PNG exists at the
        // documented path) — set this in stages.js once you've actually placed art.
        if (!stage.realImage) return;
        if (scene.textures.exists(tex)) {
            this.applyRealImage(tex);
            return;
        }
        const url = `assets/stages/${stage.id}.png`;
        scene.load.once(`filecomplete-image-${tex}`, () => this.applyRealImage(tex));
        scene.load.image(tex, url);
        scene.load.start();
    }

    applyRealImage(tex) {
        this.realImageLoaded = true;
        // remove procedural layers
        ['farBg', 'midBg', 'ground', 'deco'].forEach(k => {
            if (this.layers[k]) { this.layers[k].destroy(); delete this.layers[k]; }
        });
        const img = this.scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, tex)
            .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
            .setDepth(-90);
        this.layers.realImage = img;

        // ground stripe still drawn so floor-line is consistent
        this.layers.ground = this.scene.add.graphics();
        this.drawGround();
        this.layers.ground.setDepth(-50);

        // weather + lighting still apply
        this.ensureFx();
    }

    drawProcedural() {
        const { stage, scene } = this;

        this.layers.farBg = scene.add.graphics();
        this.drawFarBackground();
        this.layers.farBg.setDepth(-90);

        this.layers.midBg = scene.add.graphics();
        this.drawMidBackground();
        this.layers.midBg.setDepth(-80);

        this.layers.ground = scene.add.graphics();
        this.drawGround();
        this.layers.ground.setDepth(-50);

        this.layers.deco = scene.add.graphics();
        this.drawDecorations();
        this.layers.deco.setDepth(-40);

        this.ensureFx();
    }

    ensureFx() {
        if (!this.layers.weather) {
            this.layers.weather = this.scene.add.graphics().setDepth(50);
        }
        if (!this.layers.lighting) {
            this.layers.lighting = this.scene.add.graphics().setDepth(60);
            this.applyLighting();
        }
    }

    drawFarBackground() {
        const g = this.layers.farBg;
        const stage = this.stage;
        const horizon = FLOOR_Y - 220;

        // distant city silhouette (back layer, dark)
        g.fillStyle(this.darken(stage.skyBottom, 0.4), 0.5);
        let x = 0;
        while (x < GAME_WIDTH) {
            const w = 30 + Math.random() * 100;
            const h = 80 + Math.random() * 160;
            g.fillRect(x, horizon - h, w, h);
            // window dots
            g.fillStyle(0xffd700, 0.15);
            for (let wy = horizon - h + 10; wy < horizon - 10; wy += 14) {
                if (Math.random() > 0.7) g.fillRect(x + 4, wy, 4, 6);
            }
            g.fillStyle(this.darken(stage.skyBottom, 0.4), 0.5);
            x += w + 2;
        }

        // mid layer city
        g.fillStyle(this.darken(stage.skyBottom, 0.2), 0.7);
        x = 20;
        while (x < GAME_WIDTH) {
            const w = 50 + Math.random() * 70;
            const h = 60 + Math.random() * 110;
            g.fillRect(x, horizon - h + 60, w, h);
            x += w + 6;
        }

        // sun / moon
        if (stage.time === 'day') {
            g.fillStyle(0xffe066, 0.4);
            g.fillCircle(GAME_WIDTH * 0.78, 130, 80);
            g.fillStyle(0xfff8c4, 1);
            g.fillCircle(GAME_WIDTH * 0.78, 130, 50);
        } else if (stage.time === 'evening') {
            g.fillStyle(0xffa500, 0.4);
            g.fillCircle(GAME_WIDTH * 0.85, 200, 100);
            g.fillStyle(0xff6347, 1);
            g.fillCircle(GAME_WIDTH * 0.85, 200, 60);
        } else {
            g.fillStyle(0xfafafa, 0.25);
            g.fillCircle(GAME_WIDTH * 0.18, 110, 60);
            g.fillStyle(0xfafafa, 1);
            g.fillCircle(GAME_WIDTH * 0.18, 110, 40);
            // crescent shadow
            g.fillStyle(this.darken(stage.skyTop, 0.05), 1);
            g.fillCircle(GAME_WIDTH * 0.18 + 10, 110, 38);
            // stars
            g.fillStyle(0xffffff, 1);
            for (let i = 0; i < 80; i++) {
                g.fillCircle(Math.random() * GAME_WIDTH, Math.random() * 350, Math.random() * 1.5 + 0.3);
            }
        }

        // clouds (day/evening)
        if (stage.time !== 'night') {
            g.fillStyle(0xffffff, 0.5);
            for (let i = 0; i < 6; i++) {
                const cx = ((i / 6) * GAME_WIDTH + Math.random() * 100) % GAME_WIDTH;
                const cy = 60 + i * 14;
                g.fillEllipse(cx, cy, 200, 40);
                g.fillEllipse(cx + 40, cy - 10, 120, 36);
                g.fillEllipse(cx - 40, cy - 5, 130, 30);
            }
        }
    }

    drawMidBackground() {
        const g = this.layers.midBg;
        const stage = this.stage;
        const baseY = FLOOR_Y;
        switch (stage.id) {
            case 'MANIK_MIA': this.drawParliament(g, baseY); break;
            case 'PARLIAMENT': this.drawParliamentInterior(g, baseY); break;
            case 'SHAHBAG': this.drawShahbag(g, baseY); break;
            case 'TSC': this.drawTSC(g, baseY); break;
            case 'PALTAN': this.drawPaltan(g, baseY); break;
            case 'GULSHAN': this.drawGulshan(g, baseY); break;
            case 'BAITUL_MUKARRAM': this.drawMosque(g, baseY); break;
            case 'DUCSU': this.drawDucsu(g, baseY); break;
            case 'DHANMONDI_32': this.drawBhaban(g, baseY); break;
            case 'PRESS_CLUB': this.drawPressClub(g, baseY); break;
            default: this.drawParliament(g, baseY);
        }
    }

    drawParliament(g, baseY) {
        // Iconic Jatiyo Sangsad Bhaban silhouette - more detailed.
        const cx = GAME_WIDTH / 2;
        const top = baseY - 320;

        // water/lake around base
        g.fillStyle(0x4a90e2, 0.6);
        g.fillRect(0, baseY - 16, GAME_WIDTH, 16);
        g.fillStyle(0x88c0f0, 0.4);
        for (let i = 0; i < 20; i++) {
            g.fillRect(Math.random() * GAME_WIDTH, baseY - 10 + Math.random() * 6, 30, 2);
        }

        // plinth
        g.fillStyle(0x707070, 1);
        g.fillRect(cx - 320, baseY - 80, 640, 80);
        g.fillStyle(0x8a8a8a, 1);
        g.fillRect(cx - 320, baseY - 90, 640, 10);

        // main building core
        g.fillStyle(0xb8b8b8, 1);
        g.fillRect(cx - 240, top, 480, 240);
        g.fillStyle(0xc8c8c8, 1);
        g.fillRect(cx - 220, top + 20, 440, 200);

        // Iconic geometric cutouts (windows)
        g.fillStyle(0x000000, 0.9);
        g.fillCircle(cx, top + 100, 60);
        g.fillStyle(0x222222, 1);
        g.fillCircle(cx, top + 100, 56);
        // triangle window
        g.fillStyle(0x000000, 0.9);
        g.fillTriangle(cx - 170, top + 165, cx - 110, top + 60, cx - 50, top + 165);
        // square window
        g.fillStyle(0x000000, 0.9);
        g.fillRect(cx + 60, top + 80, 90, 90);
        g.lineStyle(3, 0x444444, 1);
        g.strokeRect(cx + 60, top + 80, 90, 90);

        // top crown
        g.fillStyle(0xa0a0a0, 1);
        g.fillRect(cx - 260, top - 50, 520, 50);
        g.fillStyle(0x8a8a8a, 1);
        g.fillRect(cx - 280, top - 60, 560, 14);

        // flag pole + flag
        g.fillStyle(0x444444, 1);
        g.fillRect(cx - 2, top - 130, 4, 80);
        g.fillStyle(0x006a4e, 1);
        g.fillRect(cx + 2, top - 130, 50, 32);
        g.fillStyle(0xf42a41, 1);
        g.fillCircle(cx + 22, top - 114, 8);

        // side wings
        g.fillStyle(0x9a9a9a, 1);
        g.fillRect(cx - 380, baseY - 180, 80, 100);
        g.fillRect(cx + 300, baseY - 180, 80, 100);
        // wing windows
        g.fillStyle(0x444466, 1);
        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 4; j++) {
                g.fillRect(cx - 370 + i * 35, baseY - 170 + j * 22, 25, 16);
                g.fillRect(cx + 310 + i * 35, baseY - 170 + j * 22, 25, 16);
            }
        }
    }

    drawParliamentInterior(g, baseY) {
        const top = baseY - 380;
        // back wall / dome
        g.fillStyle(0xd2b48c, 1);
        g.fillRect(0, 0, GAME_WIDTH, baseY);
        // dome arches at top
        g.fillStyle(0xa0826d, 1);
        for (let i = 0; i < 3; i++) {
            const cx = GAME_WIDTH / 2 - 280 + i * 280;
            g.fillEllipse(cx, top - 100, 200, 240);
        }
        // pillars
        g.fillStyle(0xb89070, 1);
        for (let i = 0; i < 7; i++) {
            const x = 100 + i * 170;
            g.fillRect(x, top, 60, baseY - top);
            g.fillStyle(0x8b6f47, 1);
            g.fillRect(x - 4, top - 8, 68, 8);  // capital
            g.fillRect(x - 4, baseY - 20, 68, 8);  // base
            g.fillStyle(0xb89070, 1);
        }
        // speaker chair
        g.fillStyle(0x8b0000, 1);
        g.fillRoundedRect(GAME_WIDTH / 2 - 80, baseY - 220, 160, 220, 12);
        g.fillStyle(0xa00020, 1);
        g.fillRoundedRect(GAME_WIDTH / 2 - 70, baseY - 210, 140, 100, 8);
        g.fillStyle(0xffd700, 1);
        g.fillRect(GAME_WIDTH / 2 - 60, baseY - 60, 120, 6);
        // emblem behind chair
        g.fillStyle(0x006a4e, 0.8);
        g.fillCircle(GAME_WIDTH / 2, top - 40, 50);
    }

    drawShahbag(g, baseY) {
        // National Museum + Jagaran Manch
        g.fillStyle(0x808080, 1);
        g.fillRect(80, baseY - 280, 420, 280); // museum
        g.fillStyle(0x707070, 1);
        g.fillRect(60, baseY - 290, 460, 14);
        // museum windows
        for (let i = 0; i < 6; i++) {
            g.fillStyle(0x202030, 1);
            g.fillRect(110 + i * 60, baseY - 250, 36, 70);
            g.fillStyle(0x404060, 1);
            g.fillRect(110 + i * 60, baseY - 250, 36, 35);
        }
        // entrance
        g.fillStyle(0x301818, 1);
        g.fillRect(280, baseY - 100, 60, 100);
        // protest banners
        const banners = [
            { text: 'ফাঁসি চাই', color: 0xff0000 },
            { text: 'অধিকার', color: 0x00cc44 },
            { text: 'গণজাগরণ', color: 0xff8800 }
        ];
        banners.forEach((b, i) => {
            const x = 580 + i * 200;
            g.fillStyle(b.color, 1);
            g.fillRect(x, baseY - 200, 160, 70);
            g.lineStyle(2, 0x000000);
            g.strokeRect(x, baseY - 200, 160, 70);
        });
        // crowd
        g.fillStyle(0x222222, 1);
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * GAME_WIDTH;
            const y = baseY - 30 - Math.random() * 60;
            g.fillRect(x, y, 14, 24);
            g.fillCircle(x + 7, y - 6, 6);
        }
        // raised hands silhouettes
        g.fillStyle(0x101010, 1);
        for (let i = 0; i < 30; i++) {
            const x = 200 + Math.random() * (GAME_WIDTH - 400);
            const y = baseY - 50 - Math.random() * 30;
            g.fillRect(x, y - 30, 4, 30);
        }
    }

    drawTSC(g, baseY) {
        // TSC modernist building
        g.fillStyle(0xe8d8a8, 1);
        g.fillRect(180, baseY - 280, 920, 280);
        g.fillStyle(0xc8a878, 1);
        g.fillRect(160, baseY - 60, 960, 30);
        // Big TSC sign in red on top
        g.fillStyle(0x8b0000, 1);
        g.fillRect(GAME_WIDTH / 2 - 100, baseY - 290, 200, 20);
        // window grid
        for (let i = 0; i < 13; i++) {
            for (let j = 0; j < 4; j++) {
                g.fillStyle(0x405060, 1);
                g.fillRect(220 + i * 65, baseY - 260 + j * 56, 50, 38);
                g.fillStyle(0xb0c4de, 0.4);
                g.fillRect(220 + i * 65, baseY - 260 + j * 56, 50, 19);
            }
        }
        // banyan tree
        g.fillStyle(0x8b4513, 1);
        g.fillRect(80, baseY - 200, 36, 200);
        g.fillStyle(0x228b22, 1);
        g.fillCircle(98, baseY - 220, 110);
        g.fillCircle(60, baseY - 200, 80);
        g.fillCircle(140, baseY - 200, 80);
        g.fillStyle(0x2e8b57, 0.9);
        g.fillCircle(80, baseY - 250, 60);
        // rickshaw silhouettes
        g.fillStyle(0x101010, 1);
        for (let i = 0; i < 3; i++) {
            const x = 600 + i * 150;
            g.fillRect(x, baseY - 50, 60, 30);
            g.fillCircle(x + 10, baseY - 18, 12);
            g.fillCircle(x + 50, baseY - 18, 12);
        }
    }

    drawPaltan(g, baseY) {
        g.fillStyle(0x4a6a4a, 1);
        g.fillRect(0, baseY - 320, GAME_WIDTH, 320);
        // BNP HQ
        g.fillStyle(0x556b2f, 1);
        g.fillRect(GAME_WIDTH / 2 - 220, baseY - 300, 440, 300);
        // sign
        g.fillStyle(0x004d00, 1);
        g.fillRect(GAME_WIDTH / 2 - 200, baseY - 295, 400, 50);
        g.fillStyle(0xff0000, 1);
        g.fillCircle(GAME_WIDTH / 2 - 160, baseY - 270, 18);
        // text on sign indicator
        g.fillStyle(0xffffff, 1);
        g.fillRect(GAME_WIDTH / 2 - 130, baseY - 282, 270, 24);
        // windows
        g.fillStyle(0xffd700, 0.4);
        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 4; j++) {
                if (Math.random() > 0.3) g.fillRect(GAME_WIDTH / 2 - 200 + i * 50, baseY - 230 + j * 50, 32, 32);
            }
        }
        // flagpoles
        for (let i = 0; i < 6; i++) {
            const x = 100 + i * 200;
            g.fillStyle(0x222222, 1);
            g.fillRect(x, baseY - 220, 4, 220);
            g.fillStyle(0x006400, 1);
            g.fillRect(x + 4, baseY - 220, 70, 35);
            g.fillStyle(0xff0000, 0.7);
            g.fillCircle(x + 30, baseY - 200, 8);
        }
        // crowd with umbrellas (rain)
        g.fillStyle(0x101010, 1);
        for (let i = 0; i < 25; i++) {
            const x = (i / 25) * GAME_WIDTH + Math.random() * 30;
            g.fillRect(x, baseY - 30, 12, 30);
            // umbrella
            g.fillStyle([0x006400, 0xff0000, 0x000080][i % 3], 0.8);
            g.fillTriangle(x - 14, baseY - 60, x + 26, baseY - 60, x + 6, baseY - 80);
            g.fillStyle(0x101010, 1);
        }
    }

    drawGulshan(g, baseY) {
        // luxury mansion at night
        g.fillStyle(0x1a1a4a, 1);
        g.fillRect(0, baseY - 320, GAME_WIDTH, 320);
        // mansion
        g.fillStyle(0x2a2a4a, 1);
        g.fillRect(GAME_WIDTH / 2 - 280, baseY - 240, 560, 240);
        g.fillStyle(0x3a3a5a, 1);
        // tower wings
        g.fillRect(GAME_WIDTH / 2 - 280, baseY - 320, 110, 320);
        g.fillRect(GAME_WIDTH / 2 + 170, baseY - 320, 110, 320);
        // dome on top
        g.fillStyle(0x4a4a6a, 1);
        g.fillEllipse(GAME_WIDTH / 2, baseY - 240, 200, 80);
        // windows lit
        g.fillStyle(0xffd700, 1);
        for (let i = 0; i < 11; i++) {
            for (let j = 0; j < 4; j++) {
                if (Math.random() > 0.3) g.fillRect(GAME_WIDTH / 2 - 270 + i * 50, baseY - 220 + j * 55, 30, 36);
            }
        }
        // gate
        g.fillStyle(0x111111, 1);
        g.fillRect(GAME_WIDTH / 2 - 60, baseY - 120, 120, 120);
        g.fillStyle(0xffd700, 1);
        g.fillRect(GAME_WIDTH / 2 - 64, baseY - 124, 128, 8);
        // security guards (silhouettes)
        g.fillStyle(0x000000, 1);
        for (const sx of [GAME_WIDTH / 2 - 100, GAME_WIDTH / 2 + 80]) {
            g.fillRect(sx, baseY - 60, 14, 30);
            g.fillCircle(sx + 7, baseY - 64, 8);
        }
    }

    drawMosque(g, baseY) {
        const cx = GAME_WIDTH / 2;
        // baitul mukarram
        g.fillStyle(0xe8d8b8, 1);
        g.fillRect(cx - 280, baseY - 360, 560, 360);
        g.fillStyle(0xd0bca0, 1);
        // arched windows
        for (let i = 0; i < 5; i++) {
            const x = cx - 230 + i * 100;
            g.fillStyle(0x2a4a30, 1);
            g.fillRect(x, baseY - 200, 60, 160);
            g.fillCircle(x + 30, baseY - 200, 30);
            // ornament
            g.fillStyle(0xffd700, 0.6);
            g.fillCircle(x + 30, baseY - 220, 6);
        }
        // entrance
        g.fillStyle(0x1a3020, 1);
        g.fillRect(cx - 50, baseY - 120, 100, 120);
        g.fillCircle(cx, baseY - 120, 50);
        // minarets
        g.fillStyle(0xc8b888, 1);
        g.fillRect(cx - 360, baseY - 420, 50, 420);
        g.fillRect(cx + 310, baseY - 420, 50, 420);
        // minaret tops (domes)
        g.fillStyle(0xb8a878, 1);
        g.fillCircle(cx - 335, baseY - 430, 30);
        g.fillCircle(cx + 335, baseY - 430, 30);
        // crescents
        g.fillStyle(0xffd700, 1);
        for (const mx of [cx - 335, cx + 335]) {
            g.fillCircle(mx, baseY - 470, 14);
            g.fillStyle(0xe8d8b8, 1);
            g.fillCircle(mx + 5, baseY - 470, 12);
            g.fillStyle(0xffd700, 1);
        }
        // big central dome
        g.fillStyle(0xc8b888, 1);
        g.fillEllipse(cx, baseY - 380, 300, 100);
    }

    drawDucsu(g, baseY) {
        // DUCSU building - colonial style
        g.fillStyle(0xc88855, 1);
        g.fillRect(180, baseY - 280, 920, 280);
        g.fillStyle(0x8b4513, 1);
        g.fillRect(160, baseY - 300, 960, 30);
        g.fillStyle(0xa07045, 1);
        // pillars
        for (let i = 0; i < 7; i++) {
            g.fillStyle(0xa86640, 1);
            g.fillRect(240 + i * 130, baseY - 270, 36, 240);
            g.fillStyle(0x8b4513, 1);
            g.fillRect(232 + i * 130, baseY - 280, 52, 12);
            g.fillRect(232 + i * 130, baseY - 50, 52, 12);
        }
        // central sign
        g.fillStyle(0xffffff, 1);
        g.fillRect(GAME_WIDTH / 2 - 120, baseY - 290, 240, 36);
        g.fillStyle(0x8b0000, 1);
        g.fillRect(GAME_WIDTH / 2 - 110, baseY - 285, 220, 26);
        // students dots
        g.fillStyle(0x442200, 1);
        for (let i = 0; i < 50; i++) {
            const x = 150 + Math.random() * (GAME_WIDTH - 300);
            const y = baseY - 30 - Math.random() * 50;
            g.fillRect(x, y, 12, 24);
            g.fillCircle(x + 6, y - 6, 6);
        }
    }

    drawBhaban(g, baseY) {
        // Dhanmondi 32 - 2-story house with columns
        const cx = GAME_WIDTH / 2;
        // house
        g.fillStyle(0xfaf0e6, 1);
        g.fillRect(cx - 280, baseY - 280, 560, 280);
        // veranda
        g.fillStyle(0xe6d2b8, 1);
        g.fillRect(cx - 320, baseY - 110, 640, 110);
        // columns
        g.fillStyle(0xfafafa, 1);
        for (let i = 0; i < 5; i++) {
            const x = cx - 280 + i * 130;
            g.fillRect(x, baseY - 110, 24, 110);
        }
        // windows
        g.fillStyle(0x445566, 1);
        for (let i = 0; i < 8; i++) {
            g.fillRect(cx - 260 + i * 60, baseY - 250, 40, 50);
            g.fillStyle(0x556677, 1);
            g.fillRect(cx - 260 + i * 60, baseY - 250, 40, 25);
            g.fillStyle(0x445566, 1);
        }
        // central door
        g.fillStyle(0x4a2a14, 1);
        g.fillRect(cx - 30, baseY - 100, 60, 100);
        g.fillStyle(0x6a3a24, 1);
        g.fillRect(cx - 24, baseY - 94, 48, 94);
        // big banyan tree on side
        g.fillStyle(0x4a3a2a, 1);
        g.fillRect(cx - 410, baseY - 240, 36, 240);
        g.fillStyle(0x2e6e2e, 1);
        g.fillCircle(cx - 392, baseY - 260, 100);
        g.fillCircle(cx - 440, baseY - 240, 75);
        g.fillCircle(cx - 350, baseY - 240, 70);
        // memorial mark
        g.fillStyle(0xffd700, 1);
        g.fillCircle(cx, baseY - 60, 8);
    }

    drawPressClub(g, baseY) {
        g.fillStyle(0x1a1a30, 1);
        g.fillRect(0, baseY - 320, GAME_WIDTH, 320);
        // press club
        g.fillStyle(0x303045, 1);
        g.fillRect(280, baseY - 300, 720, 300);
        // marquee with name
        g.fillStyle(0xffd700, 1);
        g.fillRect(300, baseY - 290, 680, 60);
        g.fillStyle(0x000000, 1);
        g.fillRect(310, baseY - 280, 660, 40);
        g.fillStyle(0xffd700, 1);
        g.fillRect(360, baseY - 275, 30, 30);
        g.fillRect(420, baseY - 275, 30, 30);
        g.fillRect(480, baseY - 275, 30, 30);
        g.fillRect(540, baseY - 275, 30, 30);
        // windows
        g.fillStyle(0x88aacc, 0.4);
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 3; j++) {
                g.fillRect(310 + i * 75, baseY - 220 + j * 50, 50, 36);
            }
        }
        // microphones
        for (let i = 0; i < 12; i++) {
            const x = 80 + i * 100;
            g.fillStyle(0x666666, 1);
            g.fillRect(x, baseY - 100, 4, 100);
            g.fillStyle(0x444444, 1);
            g.fillCircle(x + 2, baseY - 110, 12);
            g.fillStyle(0xff0000, 0.7);
            g.fillCircle(x + 2, baseY - 110, 4);
        }
    }

    drawGround() {
        const g = this.layers.ground;
        g.fillStyle(this.stage.groundColor, 1);
        g.fillRect(0, FLOOR_Y, GAME_WIDTH, GAME_HEIGHT - FLOOR_Y);
        g.fillStyle(this.stage.accentColor, 0.4);
        g.fillRect(0, FLOOR_Y, GAME_WIDTH, 4);
        g.fillStyle(0xffff00, 0.5);
        for (let x = 0; x < GAME_WIDTH; x += 60) {
            g.fillRect(x, FLOOR_Y + 40, 30, 4);
        }
    }

    drawDecorations() {
        const g = this.layers.deco;
        const baseY = FLOOR_Y;
        if (['MANIK_MIA', 'SHAHBAG', 'PALTAN', 'TSC', 'DUCSU'].includes(this.stage.id)) {
            g.fillStyle(0x000000, 0.55);
            for (let i = 0; i < 30; i++) {
                const x = (i / 30) * GAME_WIDTH + (Math.random() - 0.5) * 40;
                g.fillRect(x, baseY - 22, 16, 22);
                g.fillCircle(x + 8, baseY - 26, 7);
            }
        }
    }

    applyLighting() {
        const g = this.layers.lighting;
        g.clear();
        if (this.stage.time === 'night') {
            g.fillStyle(0x000033, 0.35);
            g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        } else if (this.stage.time === 'evening') {
            g.fillStyle(0xff8c00, 0.18);
            g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        }
    }

    update(dt) {
        this.weatherTimer += dt;
        if (!this.layers.weather) return;
        if (this.stage.weather === 'rain') {
            this.layers.weather.clear();
            this.layers.weather.lineStyle(2, 0xaaccff, 0.6);
            for (let i = 0; i < 80; i++) {
                const x = (Math.random() * GAME_WIDTH);
                const y = (this.weatherTimer * 0.7 + i * 30) % GAME_HEIGHT;
                this.layers.weather.beginPath();
                this.layers.weather.moveTo(x, y);
                this.layers.weather.lineTo(x - 6, y + 18);
                this.layers.weather.strokePath();
            }
        } else if (this.stage.weather === 'foggy') {
            this.layers.weather.clear();
            this.layers.weather.fillStyle(0xffffff, 0.07);
            for (let i = 0; i < 8; i++) {
                const x = ((this.weatherTimer * 0.05) + i * 220) % (GAME_WIDTH + 200) - 100;
                this.layers.weather.fillEllipse(x, 200 + i * 50, 320, 70);
            }
        }
    }

    darken(color, amount) {
        const r = Math.floor(((color >> 16) & 0xff) * (1 - amount));
        const gg = Math.floor(((color >> 8) & 0xff) * (1 - amount));
        const b = Math.floor((color & 0xff) * (1 - amount));
        return (r << 16) | (gg << 8) | b;
    }

    destroy() {
        Object.values(this.layers).forEach(l => l && l.destroy && l.destroy());
    }
}
