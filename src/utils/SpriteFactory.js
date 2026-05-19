// Detailed procedural fighter sprite — composed of layered body parts.
// Renders iconic outfits (saree, jersey, kurta, suit, etc.) + face details
// (beard, glasses, hijab, cap, headband) so each character is recognisable.

import { getAppearance, getSkinColor, getHairColor } from '../data/appearances.js';

export const POSE = {
    IDLE: 'idle', WALK: 'walk', JUMP: 'jump', CROUCH: 'crouch',
    PUNCH: 'punch', KICK: 'kick', HEAVY: 'heavy',
    SPECIAL: 'special', SUPER: 'super', BLOCK: 'block', HURT: 'hurt', KO: 'ko'
};

// Geometry constants (in local sprite coords, sprite anchor at hip-line)
const HEAD_R = 24;
const TORSO_W = 44;
const TORSO_H = 64;
const LIMB_W = 14;
const ARM_L = 42;
const LEG_L = 52;

export class FighterSprite extends Phaser.GameObjects.Container {
    constructor(scene, x, y, character, facingRight = true) {
        super(scene, x, y);
        scene.add.existing(this);

        this.character = character;
        this.appearance = getAppearance(character.id);
        this.facingRight = facingRight;
        this.pose = POSE.IDLE;
        this.poseTimer = 0;
        this.idleTime = 0;
        this.flashTimer = 0;

        const a = this.appearance;
        const skin = getSkinColor(a.skin);
        const bodyW = a.body === 'heavy' ? TORSO_W + 8 : (a.body === 'slim' ? TORSO_W - 6 : TORSO_W);

        // shadow at the feet
        this.shadow = scene.add.ellipse(0, LEG_L + LEG_L / 2 - 4, 90, 16, 0x000000, 0.5);
        this.add(this.shadow);

        // ---- LEGS (back + front) ----
        // Pants color depends on outfit
        const pantsColor = this.getPantsColor();
        this.legBack = this.makeLeg(LIMB_W, LEG_L, pantsColor);
        this.legFront = this.makeLeg(LIMB_W, LEG_L, pantsColor);
        this.add([this.legBack, this.legFront]);

        // Shoes
        this.shoeBack = scene.add.ellipse(0, 0, LIMB_W + 6, 8, 0x222222, 1).setStrokeStyle(1, 0x000, 0.5);
        this.shoeFront = scene.add.ellipse(0, 0, LIMB_W + 6, 8, 0x222222, 1).setStrokeStyle(1, 0x000, 0.5);
        this.add([this.shoeBack, this.shoeFront]);

        // ---- TORSO + OUTFIT ----
        this.torso = scene.add.graphics();
        this.drawTorso(bodyW);
        this.add(this.torso);

        // For saree: extra pallu layer drapes from shoulder
        if (a.outfit === 'saree') {
            this.pallu = scene.add.graphics();
            this.drawPallu();
            this.add(this.pallu);
        }

        // ---- ARMS ----
        const sleeveColor = this.getSleeveColor();
        this.armBack = this.makeArm(LIMB_W, ARM_L, sleeveColor, skin);
        this.armFront = this.makeArm(LIMB_W, ARM_L, sleeveColor, skin);
        this.add([this.armBack, this.armFront]);

        // Fists / hands
        this.fistBack = scene.add.circle(0, 0, 8, skin, 1).setStrokeStyle(1.5, 0x000, 0.6);
        this.fistFront = scene.add.circle(0, 0, 8, skin, 1).setStrokeStyle(1.5, 0x000, 0.6);
        this.add([this.fistBack, this.fistFront]);

        // ---- HEAD ----
        this.headContainer = scene.add.container(0, -TORSO_H / 2 - HEAD_R + 4);
        this.add(this.headContainer);

        this.head = scene.add.graphics();
        this.drawHead(skin);
        this.headContainer.add(this.head);

        this.hair = scene.add.graphics();
        this.drawHair();
        this.headContainer.add(this.hair);

        this.facialHair = scene.add.graphics();
        this.drawFacialHair();
        this.headContainer.add(this.facialHair);

        this.face = scene.add.graphics();
        this.drawFace(0);
        this.headContainer.add(this.face);

        this.accessory = scene.add.graphics();
        this.drawAccessory();
        this.headContainer.add(this.accessory);

        // gender marker (subtle nose / lip differentiation already in face)

        // ---- NAME TAG ----
        this.nameTag = scene.add.text(0, LEG_L + 30, character.name, {
            fontFamily: 'Anek Bangla, Noto Sans Bengali, sans-serif',
            fontSize: '15px', color: '#ffffff',
            stroke: '#000', strokeThickness: 3, fontStyle: '600'
        }).setOrigin(0.5);
        this.add(this.nameTag);
        this.nameTag.setVisible(false);

        this.bodyW = bodyW;
        this.skin = skin;
        this.setSize(100, 150);
        this.setFacing(facingRight);
    }

    getPantsColor() {
        const a = this.appearance;
        switch (a.outfit) {
            case 'saree': return 0x111111; // not really visible, saree drapes
            case 'panjabi': return a.outfitColor;
            case 'kurta_pajama': case 'kurta_cap': return 0xeeeeee;
            case 'suit': return this.darken(a.outfitColor, 0.05);
            case 'jersey': case 'tshirt': return 0x222222; // shorts/jeans
            case 'kurta_jeans': return 0x2a3a55; // jeans blue
            case 'doctor': return 0xeeeeee;
            default: return a.outfitColor || 0x444444;
        }
    }

    getSleeveColor() {
        const a = this.appearance;
        if (a.outfit === 'jersey' || a.outfit === 'tshirt') return a.outfitColor;
        if (a.outfit === 'suit') return a.outfitColor;
        return a.outfitColor;
    }

    drawTorso(w) {
        const g = this.torso;
        const a = this.appearance;
        const c = a.outfitColor;

        g.clear();
        const h = TORSO_H;

        if (a.outfit === 'suit') {
            // Suit jacket with lapels + tie
            g.fillStyle(c, 1);
            g.fillRoundedRect(-w / 2, -h / 2, w, h, 4);
            // shirt under
            g.fillStyle(0xffffff, 1);
            g.fillRect(-6, -h / 2 + 8, 12, h - 16);
            // tie
            g.fillStyle(a.outfitAccent || 0xc41e3a, 1);
            g.fillTriangle(-5, -h / 2 + 8, 5, -h / 2 + 8, 0, -h / 2 + 18);
            g.fillRect(-3, -h / 2 + 18, 6, h - 30);
            // lapels
            g.fillStyle(this.darken(c, 0.2), 1);
            g.fillTriangle(-w / 2, -h / 2 + 4, -w / 2 + 14, -h / 2 + 4, -w / 2 + 4, -h / 2 + 24);
            g.fillTriangle(w / 2, -h / 2 + 4, w / 2 - 14, -h / 2 + 4, w / 2 - 4, -h / 2 + 24);
        } else if (a.outfit === 'jersey') {
            // Sports jersey with number
            g.fillStyle(c, 1);
            g.fillRoundedRect(-w / 2, -h / 2, w, h, 6);
            // chest stripe
            g.fillStyle(a.outfitAccent || 0xffffff, 1);
            g.fillRect(-w / 2, -h / 2 + 14, w, 6);
            // collar
            g.fillStyle(a.outfitAccent || 0xffffff, 1);
            g.fillTriangle(-7, -h / 2, 7, -h / 2, 0, -h / 2 + 10);
        } else if (a.outfit === 'tshirt') {
            g.fillStyle(c, 1);
            g.fillRoundedRect(-w / 2, -h / 2, w, h, 6);
            // small accent v-neck
            g.fillStyle(this.darken(c, 0.3), 1);
            g.fillTriangle(-5, -h / 2, 5, -h / 2, 0, -h / 2 + 8);
        } else if (a.outfit === 'panjabi') {
            // Bangladeshi panjabi - long shirt
            g.fillStyle(c, 1);
            g.fillRoundedRect(-w / 2, -h / 2, w, h + 8, 5);
            // collar accent
            g.fillStyle(a.outfitAccent || 0x444444, 1);
            g.fillRect(-2, -h / 2, 4, 12);
            // button line
            g.fillStyle(this.darken(c, 0.25), 1);
            g.fillRect(-1, -h / 2 + 12, 2, h);
            // embroidery dots
            g.fillStyle(a.outfitAccent || 0xffd700, 1);
            for (let i = 0; i < 4; i++) g.fillCircle(0, -h / 2 + 18 + i * 8, 1.2);
        } else if (a.outfit === 'kurta_cap' || a.outfit === 'kurta_pajama') {
            g.fillStyle(c, 1);
            g.fillRoundedRect(-w / 2, -h / 2, w, h + 8, 5);
            // collar
            g.fillStyle(a.outfitAccent || 0x004225, 1);
            g.fillRect(-w / 2, -h / 2, w, 6);
            // pocket on chest
            g.fillStyle(this.darken(c, 0.1), 1);
            g.fillRect(w / 2 - 14, -h / 2 + 14, 10, 12);
        } else if (a.outfit === 'kurta_jeans') {
            g.fillStyle(c, 1);
            g.fillRoundedRect(-w / 2, -h / 2, w, h, 5);
            // collar V
            g.fillStyle(this.darken(c, 0.2), 1);
            g.fillTriangle(-5, -h / 2, 5, -h / 2, 0, -h / 2 + 10);
            // accent stripe
            g.fillStyle(a.outfitAccent || 0xffd700, 1);
            g.fillRect(-w / 2, -h / 2 + h - 8, w, 4);
        } else if (a.outfit === 'doctor') {
            // Lab coat over kurta
            g.fillStyle(0xfaf0e6, 1); // inner kurta
            g.fillRoundedRect(-w / 2 + 6, -h / 2, w - 12, h, 5);
            g.fillStyle(0xffffff, 1); // lab coat over
            g.fillRect(-w / 2, -h / 2, w / 2, h);
            g.fillRect(0, -h / 2, w / 2, h);
            // stethoscope
            g.lineStyle(2, 0x222222, 1);
            g.beginPath();
            g.arc(0, -h / 2 + 10, 8, 0, Math.PI, false);
            g.strokePath();
            g.fillStyle(0xc0c0c0, 1);
            g.fillCircle(0, -h / 2 + 22, 3);
        } else if (a.outfit === 'saree') {
            // Saree blouse + base — pallu is drawn separately
            g.fillStyle(c, 1);
            g.fillRoundedRect(-w / 2, -h / 2, w, h, 4);
            // blouse separation line
            g.fillStyle(this.darken(c, 0.25), 1);
            g.fillRect(-w / 2, -h / 2 + h * 0.4, w, 2);
            // border
            if (a.sareeBorder) {
                g.fillStyle(a.sareeBorder, 1);
                g.fillRect(-w / 2, h / 2 - 4, w, 4);
            }
        } else {
            g.fillStyle(c, 1);
            g.fillRoundedRect(-w / 2, -h / 2, w, h, 5);
        }

        // border outline
        g.lineStyle(2, 0x000000, 0.5);
        g.strokeRoundedRect(-w / 2, -h / 2, w, h, 5);

        // top-side highlight (pseudo-3D)
        g.fillStyle(0xffffff, 0.12);
        g.fillRoundedRect(-w / 2, -h / 2, w * 0.5, h, { tl: 5, tr: 0, bl: 5, br: 0 });

        // jersey number
        if (a.outfit === 'jersey' && a.jerseyNumber) {
            const num = this.scene.add.text(0, 4, a.jerseyNumber, {
                fontFamily: '"Bebas Neue", "Press Start 2P", monospace',
                fontSize: '24px',
                color: '#' + (a.outfitAccent || 0xffffff).toString(16).padStart(6, '0'),
                stroke: '#000', strokeThickness: 2
            }).setOrigin(0.5);
            // remove old jersey number if any
            if (this.jerseyNumberTxt) this.jerseyNumberTxt.destroy();
            this.jerseyNumberTxt = num;
            this.add(num);
        }
    }

    drawPallu() {
        const a = this.appearance;
        const w = this.bodyW;
        const g = this.pallu;
        g.clear();
        // pallu drapes from left shoulder over body — semi-transparent darker shade
        g.fillStyle(a.outfitColor, 0.85);
        // shoulder draping
        g.fillTriangle(-w / 2, -TORSO_H / 2, w / 2 + 10, -TORSO_H / 2 + 8, w / 2 - 4, TORSO_H / 4);
        g.fillRect(-w / 2 + 2, -TORSO_H / 2, 16, TORSO_H);
        // border on the pallu edge
        if (a.sareeBorder) {
            g.fillStyle(a.sareeBorder, 1);
            g.fillRect(-w / 2 + 2, -TORSO_H / 2, 4, TORSO_H);
        }
    }

    makeLeg(w, h, color) {
        const g = this.scene.add.graphics();
        g.fillStyle(color, 1);
        g.fillRoundedRect(-w / 2, 0, w, h, 4);
        // crease shading
        g.fillStyle(this.darken(color, 0.2), 1);
        g.fillRect(-w / 2, 0, 2, h);
        g.lineStyle(1.5, 0x000000, 0.5);
        g.strokeRoundedRect(-w / 2, 0, w, h, 4);
        return g;
    }

    makeArm(w, h, sleeveColor, skinColor) {
        const a = this.appearance;
        const g = this.scene.add.graphics();
        // sleeve length depends on outfit
        let sleeveLen = h;
        if (a.outfit === 'jersey' || a.outfit === 'tshirt') sleeveLen = h * 0.4;
        else if (a.outfit === 'kurta_jeans') sleeveLen = h * 0.7;

        // sleeve part
        g.fillStyle(sleeveColor, 1);
        g.fillRoundedRect(-w / 2, 0, w, sleeveLen, 4);
        // forearm (bare skin if short sleeve)
        if (sleeveLen < h) {
            g.fillStyle(skinColor, 1);
            g.fillRoundedRect(-w / 2 + 1, sleeveLen, w - 2, h - sleeveLen, 4);
        }
        // outline
        g.lineStyle(1.5, 0x000000, 0.5);
        g.strokeRoundedRect(-w / 2, 0, w, h, 4);
        return g;
    }

    drawHead(skin) {
        const g = this.head;
        g.clear();
        g.fillStyle(skin, 1);
        g.fillCircle(0, 0, HEAD_R);
        // neck shadow
        g.fillStyle(this.darken(skin, 0.1), 1);
        g.fillRect(-8, HEAD_R - 4, 16, 8);
        // jaw shadow
        g.fillStyle(this.darken(skin, 0.05), 1);
        g.fillEllipse(0, 4, HEAD_R * 1.6, HEAD_R * 0.4);
        g.lineStyle(1.5, 0x000000, 0.5);
        g.strokeCircle(0, 0, HEAD_R);
    }

    drawHair() {
        const a = this.appearance;
        const g = this.hair;
        g.clear();
        const color = getHairColor(a.hair);
        if (color === null) {
            // covered head — pallu/hijab is drawn as accessory
            return;
        }
        g.fillStyle(color, 1);
        if (a.hair === 'long_black') {
            // Long hair: extends below ears
            g.fillCircle(0, -8, HEAD_R + 2);
            g.fillRect(-HEAD_R - 2, -2, HEAD_R * 2 + 4, HEAD_R + 8);
        } else {
            // Short hair: top of head
            g.fillCircle(0, -8, HEAD_R - 1);
            g.fillRect(-HEAD_R, -8, HEAD_R * 2, HEAD_R / 2 + 4);
        }
        // skin showing on lower face
        const skin = getSkinColor(a.skin);
        g.fillStyle(skin, 1);
        g.fillRect(-HEAD_R, 0, HEAD_R * 2, HEAD_R);
    }

    drawFacialHair() {
        const a = this.appearance;
        const g = this.facialHair;
        g.clear();
        const c = getHairColor(a.hair === 'covered_pallu' || a.hair === 'covered_hijab' ? 'short_black' : a.hair) || 0x222222;
        // beard/mustache color matches hair color generally; for white-bearded characters use white
        const beardColor = a.facial.includes('white') ? 0xdddddd : c;

        if (a.facial === 'mustache') {
            g.fillStyle(beardColor, 1);
            g.fillEllipse(0, 8, 20, 5);
        } else if (a.facial === 'beard_short') {
            g.fillStyle(beardColor, 1);
            // chin + sides
            g.fillEllipse(0, 14, 22, 8);
            // mustache
            g.fillEllipse(0, 8, 18, 4);
            // sideburns
            g.fillRect(-HEAD_R + 4, 0, 4, 12);
            g.fillRect(HEAD_R - 8, 0, 4, 12);
        } else if (a.facial === 'beard_long' || a.facial === 'beard_white_long') {
            g.fillStyle(beardColor, 1);
            // big beard hanging below chin
            g.fillEllipse(0, 16, 32, 22);
            g.fillRect(-12, 14, 24, 18);
            // mustache
            g.fillEllipse(0, 8, 22, 5);
            // covers cheeks
            g.fillRect(-HEAD_R + 2, 0, 6, 18);
            g.fillRect(HEAD_R - 8, 0, 6, 18);
        } else if (a.facial === 'goatee') {
            g.fillStyle(beardColor, 1);
            g.fillEllipse(0, 16, 10, 8);
            g.fillEllipse(0, 8, 16, 4);
        }
    }

    drawFace(emotion) {
        const a = this.appearance;
        const g = this.face;
        g.clear();
        // Eyes (drawn behind glasses)
        g.fillStyle(0x000000, 1);
        g.fillCircle(-7, -2, 1.8);
        g.fillCircle(7, -2, 1.8);

        // Mouth
        g.lineStyle(2, 0x000000, 1);
        if (emotion === 1) {
            // angry / fighting
            g.beginPath();
            g.moveTo(-7, 9);
            g.lineTo(7, 9);
            g.strokePath();
        } else if (emotion === 2) {
            // hurt — open mouth
            g.beginPath();
            g.arc(0, 11, 4, Math.PI, 0, false);
            g.strokePath();
        } else {
            g.beginPath();
            g.arc(0, 8, 4, 0, Math.PI, false);
            g.strokePath();
        }

        // Lips (more prominent for women)
        if (a.gender === 'f') {
            g.fillStyle(0xc41e3a, 0.6);
            g.fillEllipse(0, 9, 8, 2);
        }

        // Subtle nose mark
        g.fillStyle(0x000000, 0.3);
        g.fillCircle(0, 4, 0.7);
    }

    drawAccessory() {
        const a = this.appearance;
        const g = this.accessory;
        g.clear();

        // Headwear that goes ON TOP of head
        if (a.accessory === 'cap') {
            // Skull cap (taqiyah) — small fitted white cap
            g.fillStyle(0xffffff, 1);
            g.fillEllipse(0, -HEAD_R + 4, HEAD_R * 1.4, 14);
            g.fillRect(-HEAD_R * 0.7, -HEAD_R + 4, HEAD_R * 1.4, 6);
            g.lineStyle(1.5, 0x444444, 0.6);
            g.strokeEllipse(0, -HEAD_R + 4, HEAD_R * 1.4, 14);
            // pattern dots
            g.fillStyle(0x004225, 0.5);
            for (let i = -2; i <= 2; i++) g.fillCircle(i * 6, -HEAD_R + 4, 0.8);
        } else if (a.accessory === 'turban') {
            // Wrapped turban
            g.fillStyle(0xfafafa, 1);
            g.fillEllipse(0, -HEAD_R + 2, HEAD_R * 1.8, 22);
            g.fillRect(-HEAD_R * 0.9, -HEAD_R + 2, HEAD_R * 1.8, 14);
            g.lineStyle(2, 0xcccccc, 0.6);
            // wrap lines
            for (let i = 0; i < 3; i++) {
                g.beginPath();
                g.moveTo(-HEAD_R, -HEAD_R + 6 + i * 4);
                g.lineTo(HEAD_R, -HEAD_R + 4 + i * 4);
                g.strokePath();
            }
        } else if (a.accessory === 'headband') {
            g.fillStyle(0xff0000, 1);
            g.fillRect(-HEAD_R - 2, -HEAD_R + 4, HEAD_R * 2 + 4, 6);
            // knot at side
            g.fillCircle(HEAD_R + 2, -HEAD_R + 7, 4);
        } else if (a.accessory === 'glasses') {
            // Two rectangular frames
            g.lineStyle(2.5, 0x222222, 1);
            g.strokeRect(-12, -5, 10, 8);
            g.strokeRect(2, -5, 10, 8);
            // bridge
            g.beginPath();
            g.moveTo(-2, -1);
            g.lineTo(2, -1);
            g.strokePath();
            // temple arms
            g.beginPath();
            g.moveTo(-22, -3);
            g.lineTo(-12, -3);
            g.moveTo(12, -3);
            g.lineTo(22, -3);
            g.strokePath();
        } else if (a.accessory === 'sunglasses') {
            g.fillStyle(0x111111, 1);
            g.fillRoundedRect(-13, -6, 11, 9, 2);
            g.fillRoundedRect(2, -6, 11, 9, 2);
            // frame
            g.lineStyle(2, 0x000000, 1);
            g.strokeRoundedRect(-13, -6, 11, 9, 2);
            g.strokeRoundedRect(2, -6, 11, 9, 2);
            // bridge
            g.beginPath();
            g.moveTo(-2, -2);
            g.lineTo(2, -2);
            g.strokePath();
            // tiny reflection
            g.fillStyle(0xffffff, 0.4);
            g.fillRect(-11, -5, 3, 2);
            g.fillRect(4, -5, 3, 2);
        } else if (a.accessory === 'scarf') {
            g.fillStyle(0xff6b6b, 1);
            g.fillRect(-HEAD_R, HEAD_R - 4, HEAD_R * 2, 8);
        }

        // Hijab (head covering for women)
        if (a.hair === 'covered_hijab') {
            g.fillStyle(this.darken(a.outfitColor || 0x444444, 0.1), 1);
            // wrap around head + neck
            g.fillCircle(0, -2, HEAD_R + 4);
            g.fillRect(-HEAD_R - 4, -2, HEAD_R * 2 + 8, HEAD_R + 16);
            // face oval cutout (skin)
            g.fillStyle(getSkinColor(a.skin), 1);
            g.fillEllipse(0, 2, HEAD_R * 1.1, HEAD_R * 1.4);
            // border
            g.lineStyle(1.5, 0x000, 0.5);
            g.strokeEllipse(0, 2, HEAD_R * 1.1, HEAD_R * 1.4);
        }

        // Pallu over head (saree-covered women like Khaleda)
        if (a.hair === 'covered_pallu' && a.gender === 'f') {
            const c = a.outfitColor || 0x888888;
            g.fillStyle(c, 0.95);
            // half oval over top of head
            g.fillEllipse(0, -8, HEAD_R * 1.8, HEAD_R + 4);
            g.fillRect(-HEAD_R * 0.9, -8, HEAD_R * 1.8, HEAD_R + 8);
            // face cutout
            g.fillStyle(getSkinColor(a.skin), 1);
            g.fillEllipse(0, 4, HEAD_R * 1.1, HEAD_R * 1.2);
            if (a.sareeBorder) {
                g.lineStyle(2, a.sareeBorder, 1);
                g.strokeEllipse(0, -8, HEAD_R * 1.8, HEAD_R + 4);
            }
        }
    }

    setFacing(right) {
        this.facingRight = right;
        const flip = right ? 1 : -1;
        this.torso.scaleX = flip;
        if (this.pallu) this.pallu.scaleX = flip;
        this.headContainer.scaleX = flip;
        if (this.jerseyNumberTxt) this.jerseyNumberTxt.scaleX = flip;
    }

    setPose(pose, durationMs = 300) {
        this.pose = pose;
        this.poseTimer = durationMs;
    }

    flash(color = 0xffffff, ms = 100) {
        this.flashTimer = ms;
        this.flashColor = color;
    }

    update(dt, vx = 0, vy = 0, onGround = true) {
        this.idleTime += dt;
        if (this.poseTimer > 0) {
            this.poseTimer -= dt;
            if (this.poseTimer <= 0) {
                this.pose = onGround ? POSE.IDLE : POSE.JUMP;
            }
        }

        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            this.torso.alpha = (this.flashTimer % 60) > 30 ? 0.4 : 1;
        } else {
            this.torso.alpha = 1;
        }

        const f = this.facingRight ? 1 : -1;
        const t = this.idleTime / 1000;

        let armFrontX = 14 * f, armFrontY = -10, armFrontA = 0;
        let armBackX = -8 * f, armBackY = -10, armBackA = 0;
        let legFrontX = 8 * f, legFrontY = TORSO_H / 2 - 6, legFrontA = 0;
        let legBackX = -8 * f, legBackY = TORSO_H / 2 - 6, legBackA = 0;
        let headY = -TORSO_H / 2 - HEAD_R + 4;
        let torsoY = 0;
        let emotion = 0;

        if (this.pose === POSE.IDLE) {
            const bob = Math.sin(t * 3) * 1.2;
            torsoY = bob;
            headY += bob;
        } else if (this.pose === POSE.WALK) {
            const swing = Math.sin(t * 12) * 18;
            armFrontA = -swing * 0.02;
            armBackA = swing * 0.02;
            legFrontA = swing * 0.02;
            legBackA = -swing * 0.02;
        } else if (this.pose === POSE.JUMP) {
            armFrontA = -0.6 * f;
            armBackA = -0.4 * f;
            legFrontA = 0.3 * f;
            legBackA = 0.5 * f;
        } else if (this.pose === POSE.CROUCH) {
            torsoY = 14;
            headY += 14;
            legFrontA = 0.6 * f;
            legBackA = -0.6 * f;
            legFrontY -= 10;
            legBackY -= 10;
        } else if (this.pose === POSE.PUNCH) {
            armFrontX = 32 * f;
            armFrontA = (Math.PI / 2) * f;
            armFrontY = -8;
            emotion = 1;
        } else if (this.pose === POSE.KICK) {
            legFrontA = (Math.PI / 2) * f;
            legFrontY = -10;
            legFrontX = 32 * f;
            torsoY = -4;
            emotion = 1;
        } else if (this.pose === POSE.HEAVY) {
            armFrontX = 28 * f;
            armFrontA = (Math.PI / 2.5) * f;
            armBackA = -(Math.PI / 4) * f;
            torsoY = -6;
            emotion = 1;
        } else if (this.pose === POSE.SPECIAL || this.pose === POSE.SUPER) {
            armFrontX = 24 * f;
            armFrontA = (Math.PI / 3) * f;
            armBackX = -24 * f;
            armBackA = -(Math.PI / 3) * f;
            torsoY = -8;
            emotion = 1;
        } else if (this.pose === POSE.BLOCK) {
            armFrontX = 14 * f;
            armFrontA = (Math.PI / 2.5) * f;
            armBackX = 8 * f;
            armBackA = (Math.PI / 2.5) * f;
        } else if (this.pose === POSE.HURT) {
            torsoY = -4;
            armFrontA = -0.5 * f;
            armBackA = -0.7 * f;
            emotion = 2;
        } else if (this.pose === POSE.KO) {
            this.rotation = -Math.PI / 2 * (this.facingRight ? 1 : -1);
        }

        if (this.pose !== POSE.KO) {
            this.rotation = 0;
        }

        this.armFront.setPosition(armFrontX, armFrontY);
        this.armFront.rotation = armFrontA;
        this.armBack.setPosition(armBackX, armBackY);
        this.armBack.rotation = armBackA;

        const fwLen = ARM_L - 4;
        this.fistFront.setPosition(armFrontX + Math.sin(armFrontA) * fwLen, armFrontY + Math.cos(armFrontA) * fwLen);
        this.fistBack.setPosition(armBackX + Math.sin(armBackA) * fwLen, armBackY + Math.cos(armBackA) * fwLen);

        this.legFront.setPosition(legFrontX, legFrontY);
        this.legFront.rotation = legFrontA;
        this.legBack.setPosition(legBackX, legBackY);
        this.legBack.rotation = legBackA;

        // shoes positioned at end of legs
        const lfL = LEG_L - 2;
        this.shoeFront.setPosition(legFrontX + Math.sin(legFrontA) * lfL, legFrontY + Math.cos(legFrontA) * lfL);
        this.shoeBack.setPosition(legBackX + Math.sin(legBackA) * lfL, legBackY + Math.cos(legBackA) * lfL);

        this.headContainer.y = headY;
        this.torso.y = torsoY;
        if (this.pallu) this.pallu.y = torsoY;
        if (this.jerseyNumberTxt) this.jerseyNumberTxt.y = torsoY + 4;
        this.shadow.y = LEG_L + LEG_L / 2 - 4;
        this.shadow.scaleX = onGround ? 1 : 0.6;
        this.shadow.alpha = onGround ? 0.45 : 0.2;
        this.drawFace(emotion);
    }

    darken(color, amount) {
        const r = Math.floor(((color >> 16) & 0xff) * (1 - amount));
        const g = Math.floor(((color >> 8) & 0xff) * (1 - amount));
        const b = Math.floor((color & 0xff) * (1 - amount));
        return (r << 16) | (g << 8) | b;
    }
}
