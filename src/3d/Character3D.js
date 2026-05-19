// Low-poly procedural 3D character — built from BoxGeometry/SphereGeometry/etc.
// Reads appearance data so each character has iconic outfit (saree/jersey/kurta/suit).
// Optimized: shared materials by color, simple geometry, no skeletons.

import * as THREE from 'three';
import { getAppearance, getSkinColor, getHairColor } from '../data/appearances.js';

// material cache — share materials across characters with same color
const _matCache = new Map();
function mat(color, opts = {}) {
    const key = color + '_' + (opts.metalness ?? 0) + '_' + (opts.roughness ?? 0.8);
    if (_matCache.has(key)) return _matCache.get(key);
    const m = new THREE.MeshLambertMaterial({ color, ...opts });
    _matCache.set(key, m);
    return m;
}

const POSE = {
    IDLE: 'idle', WALK: 'walk', JUMP: 'jump', CROUCH: 'crouch',
    PUNCH: 'punch', KICK: 'kick', HEAVY: 'heavy',
    SPECIAL: 'special', SUPER: 'super', BLOCK: 'block', HURT: 'hurt', KO: 'ko'
};

export { POSE };

export class Character3D extends THREE.Group {
    constructor(character, opts = {}) {
        super();
        this.character = character;
        this.appearance = getAppearance(character.id);
        this.facingRight = opts.facingRight ?? true;
        this.pose = POSE.IDLE;
        this.poseTimer = 0;
        this.idleTime = 0;
        this.flashTimer = 0;
        this.heightOffset = 0;

        const a = this.appearance;
        const skin = getSkinColor(a.skin);
        const bodyW = a.body === 'heavy' ? 1.4 : (a.body === 'slim' ? 1.0 : 1.2);
        this.bodyW = bodyW;
        this.skin = skin;

        // ----- Group structure -----
        this.lower = new THREE.Group();   // legs + hips
        this.upper = new THREE.Group();   // torso, arms, head (rotates as a unit on hits)
        this.add(this.lower);
        this.add(this.upper);

        this.buildLegs();
        this.buildTorso();
        this.buildArms();
        this.buildHead();

        // shadow plane (cheap fake shadow on floor)
        const shadowGeo = new THREE.CircleGeometry(1.5, 16);
        const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4 });
        this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
        this.shadowMesh.rotation.x = -Math.PI / 2;
        this.shadowMesh.position.y = 0.01;
        this.add(this.shadowMesh);

        if (this.facingRight === false) this.scale.x = -1;
    }

    buildLegs() {
        const a = this.appearance;
        const pantsColor = this.getPantsColor();
        const legGeo = new THREE.CylinderGeometry(0.3, 0.32, 2.6, 10);

        this.legBack = new THREE.Mesh(legGeo, mat(pantsColor));
        this.legBack.position.set(-0.4, 1.3, 0);
        this.legBack.castShadow = true;
        this.lower.add(this.legBack);

        this.legFront = new THREE.Mesh(legGeo, mat(pantsColor));
        this.legFront.position.set(0.4, 1.3, 0.1);
        this.legFront.castShadow = true;
        this.lower.add(this.legFront);

        // shoes
        const shoeGeo = new THREE.BoxGeometry(0.6, 0.25, 0.9);
        const shoeMat = mat(0x222222);
        this.shoeBack = new THREE.Mesh(shoeGeo, shoeMat);
        this.shoeBack.position.set(-0.4, 0.13, 0.15);
        this.lower.add(this.shoeBack);
        this.shoeFront = new THREE.Mesh(shoeGeo, shoeMat);
        this.shoeFront.position.set(0.4, 0.13, 0.25);
        this.lower.add(this.shoeFront);

        // For saree, drape skirt around legs (cylinder)
        if (a.outfit === 'saree') {
            const skirtGeo = new THREE.CylinderGeometry(0.9, 1.4, 2.6, 12, 1, true);
            const skirtMat = new THREE.MeshLambertMaterial({ color: a.outfitColor, side: THREE.DoubleSide });
            this.skirt = new THREE.Mesh(skirtGeo, skirtMat);
            this.skirt.position.y = 1.3;
            this.lower.add(this.skirt);
            // border at hem
            if (a.sareeBorder) {
                const borderGeo = new THREE.RingGeometry(1.35, 1.45, 24);
                const borderMat = new THREE.MeshBasicMaterial({ color: a.sareeBorder, side: THREE.DoubleSide });
                this.skirtBorder = new THREE.Mesh(borderGeo, borderMat);
                this.skirtBorder.position.y = 0.05;
                this.skirtBorder.rotation.x = -Math.PI / 2;
                this.lower.add(this.skirtBorder);
            }
        }
    }

    buildTorso() {
        const a = this.appearance;
        const w = this.bodyW;
        const h = 2.4;
        const d = 0.7;

        // Torso shell
        const torsoGeo = new THREE.BoxGeometry(w, h, d);
        const torsoMat = mat(a.outfitColor || 0x666666);
        this.torso = new THREE.Mesh(torsoGeo, torsoMat);
        this.torso.position.y = 3.8;
        this.torso.castShadow = true;
        this.upper.add(this.torso);

        // Outfit-specific accents
        if (a.outfit === 'suit') {
            // White shirt strip
            const shirtGeo = new THREE.BoxGeometry(0.4, h * 0.9, 0.05);
            const shirt = new THREE.Mesh(shirtGeo, mat(0xffffff));
            shirt.position.set(0, 3.8, d / 2 + 0.01);
            this.upper.add(shirt);
            // Tie
            const tieGeo = new THREE.BoxGeometry(0.2, h * 0.8, 0.02);
            const tie = new THREE.Mesh(tieGeo, mat(a.outfitAccent || 0xc41e3a));
            tie.position.set(0, 3.7, d / 2 + 0.04);
            this.upper.add(tie);
            // Lapels
            const lapelGeo = new THREE.BoxGeometry(0.3, 0.8, 0.05);
            const lapelMat = mat(this.darken(a.outfitColor || 0x444444, 0.2));
            const lapelL = new THREE.Mesh(lapelGeo, lapelMat);
            lapelL.position.set(-0.3, 4.5, d / 2 + 0.02);
            lapelL.rotation.z = -0.2;
            this.upper.add(lapelL);
            const lapelR = new THREE.Mesh(lapelGeo, lapelMat);
            lapelR.position.set(0.3, 4.5, d / 2 + 0.02);
            lapelR.rotation.z = 0.2;
            this.upper.add(lapelR);
        } else if (a.outfit === 'jersey') {
            // chest stripe
            const stripeGeo = new THREE.BoxGeometry(w + 0.02, 0.25, d + 0.02);
            const stripe = new THREE.Mesh(stripeGeo, mat(a.outfitAccent || 0xffffff));
            stripe.position.set(0, 4.4, 0);
            this.upper.add(stripe);
            // collar V
            const collarGeo = new THREE.ConeGeometry(0.2, 0.4, 4);
            const collar = new THREE.Mesh(collarGeo, mat(a.outfitAccent || 0xffffff));
            collar.position.set(0, 4.7, d / 2 + 0.01);
            collar.rotation.x = Math.PI;
            this.upper.add(collar);
            // jersey number
            if (a.jerseyNumber) {
                this.addJerseyNumber(a.jerseyNumber, a.outfitAccent || 0xffffff);
            }
        } else if (a.outfit === 'panjabi' || a.outfit === 'kurta_pajama' || a.outfit === 'kurta_cap' || a.outfit === 'kurta_jeans') {
            // collar accent strip
            const collarGeo = new THREE.BoxGeometry(0.3, 0.3, 0.05);
            const collar = new THREE.Mesh(collarGeo, mat(a.outfitAccent || 0x444444));
            collar.position.set(0, 4.85, d / 2 + 0.01);
            this.upper.add(collar);
            // button line for panjabi
            if (a.outfit === 'panjabi') {
                for (let i = 0; i < 4; i++) {
                    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), mat(a.outfitAccent || 0xffd700));
                    btn.position.set(0, 4.5 - i * 0.2, d / 2 + 0.02);
                    this.upper.add(btn);
                }
            }
        } else if (a.outfit === 'doctor') {
            // lab coat overlay - actually just lighten torso
            this.torso.material = mat(0xffffff);
            // stethoscope
            const stethGeo = new THREE.TorusGeometry(0.18, 0.04, 6, 16, Math.PI);
            const steth = new THREE.Mesh(stethGeo, mat(0x222222));
            steth.position.set(0, 4.7, d / 2);
            steth.rotation.x = Math.PI;
            this.upper.add(steth);
            const tipGeo = new THREE.SphereGeometry(0.08, 8, 8);
            const tip = new THREE.Mesh(tipGeo, mat(0xc0c0c0));
            tip.position.set(0, 4.4, d / 2 + 0.05);
            this.upper.add(tip);
        } else if (a.outfit === 'saree') {
            // Pallu drape — angled cloth across torso from one shoulder
            const palluGeo = new THREE.BoxGeometry(0.15, 2.0, 0.05);
            const palluMat = mat(this.darken(a.outfitColor, 0.05));
            this.pallu = new THREE.Mesh(palluGeo, palluMat);
            this.pallu.position.set(-0.2, 3.8, d / 2 + 0.04);
            this.pallu.rotation.z = 0.3;
            this.upper.add(this.pallu);
            if (a.sareeBorder) {
                const borderGeo = new THREE.BoxGeometry(0.04, 2.0, 0.06);
                const border = new THREE.Mesh(borderGeo, mat(a.sareeBorder));
                border.position.set(-0.28, 3.8, d / 2 + 0.05);
                border.rotation.z = 0.3;
                this.upper.add(border);
            }
        }
    }

    addJerseyNumber(num, color) {
        // Use a small canvas texture for the number
        const canvas = document.createElement('canvas');
        canvas.width = 128; canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#' + color.toString(16).padStart(6, '0');
        ctx.font = 'bold 80px "Bebas Neue", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 6;
        ctx.strokeText(num, 64, 64);
        ctx.fillText(num, 64, 64);
        const tex = new THREE.CanvasTexture(canvas);
        const numGeo = new THREE.PlaneGeometry(0.8, 0.8);
        const numMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
        const numMesh = new THREE.Mesh(numGeo, numMat);
        numMesh.position.set(0, 4.0, 0.36);
        this.upper.add(numMesh);
    }

    buildArms() {
        const a = this.appearance;
        const skin = this.skin;
        const sleeveColor = a.outfitColor || 0x666666;

        const sleeveLen = (a.outfit === 'jersey' || a.outfit === 'tshirt') ? 0.5 :
                          (a.outfit === 'kurta_jeans' ? 0.9 : 1.4);

        // Arm = sleeve + bare forearm if short sleeves
        for (const side of ['back', 'front']) {
            const isFront = side === 'front';
            const armGroup = new THREE.Group();

            const sleeveGeo = new THREE.CylinderGeometry(0.22, 0.22, sleeveLen, 8);
            const sleeve = new THREE.Mesh(sleeveGeo, mat(sleeveColor));
            sleeve.position.y = -sleeveLen / 2;
            sleeve.castShadow = true;
            armGroup.add(sleeve);

            if (sleeveLen < 1.4) {
                const foreLen = 1.4 - sleeveLen;
                const foreGeo = new THREE.CylinderGeometry(0.18, 0.18, foreLen, 8);
                const fore = new THREE.Mesh(foreGeo, mat(skin));
                fore.position.y = -sleeveLen - foreLen / 2;
                armGroup.add(fore);
            }

            // hand
            const handGeo = new THREE.SphereGeometry(0.22, 10, 10);
            const hand = new THREE.Mesh(handGeo, mat(skin));
            hand.position.y = -1.4;
            armGroup.add(hand);

            // anchor at shoulder
            armGroup.position.set(isFront ? 0.7 : -0.7, 4.8, isFront ? 0.1 : -0.1);
            this.upper.add(armGroup);
            if (isFront) this.armFront = armGroup;
            else this.armBack = armGroup;
        }
    }

    buildHead() {
        const a = this.appearance;
        const skin = this.skin;

        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 5.5, 0);
        this.upper.add(this.headGroup);

        // head sphere
        const headGeo = new THREE.SphereGeometry(0.55, 14, 14);
        this.head = new THREE.Mesh(headGeo, mat(skin));
        this.head.castShadow = true;
        this.headGroup.add(this.head);

        // hair
        if (getHairColor(a.hair) !== null) {
            const hairColor = getHairColor(a.hair);
            const hairGeo = new THREE.SphereGeometry(0.57, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2);
            const hair = new THREE.Mesh(hairGeo, mat(hairColor));
            hair.position.y = -0.05;
            this.headGroup.add(hair);
        }

        // facial hair
        if (a.facial !== 'clean') {
            const beardColor = a.facial.includes('white') ? 0xdddddd : (getHairColor('short_black') || 0x222222);
            if (a.facial === 'mustache') {
                const mGeo = new THREE.BoxGeometry(0.3, 0.05, 0.1);
                const m = new THREE.Mesh(mGeo, mat(beardColor));
                m.position.set(0, -0.1, 0.5);
                this.headGroup.add(m);
            } else if (a.facial === 'beard_short') {
                const bGeo = new THREE.SphereGeometry(0.45, 8, 8, 0, Math.PI * 2, Math.PI / 2.2, Math.PI / 3);
                const b = new THREE.Mesh(bGeo, mat(beardColor));
                b.position.set(0, -0.05, 0);
                this.headGroup.add(b);
            } else if (a.facial === 'beard_long' || a.facial === 'beard_white_long') {
                const bGeo = new THREE.ConeGeometry(0.5, 0.9, 8);
                const b = new THREE.Mesh(bGeo, mat(beardColor));
                b.position.set(0, -0.55, 0.1);
                this.headGroup.add(b);
                // mustache too
                const mGeo = new THREE.BoxGeometry(0.3, 0.04, 0.1);
                const m = new THREE.Mesh(mGeo, mat(beardColor));
                m.position.set(0, -0.05, 0.5);
                this.headGroup.add(m);
            }
        }

        // accessory
        if (a.accessory === 'cap') {
            // skull cap
            const capGeo = new THREE.SphereGeometry(0.55, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2.5);
            const cap = new THREE.Mesh(capGeo, mat(0xffffff));
            cap.position.y = 0.15;
            this.headGroup.add(cap);
        } else if (a.accessory === 'turban') {
            const tGeo = new THREE.SphereGeometry(0.7, 14, 14, 0, Math.PI * 2, 0, Math.PI / 2.2);
            const t = new THREE.Mesh(tGeo, mat(0xfafafa));
            t.position.y = 0.2;
            this.headGroup.add(t);
        } else if (a.accessory === 'headband') {
            const hbGeo = new THREE.TorusGeometry(0.55, 0.07, 6, 18);
            const hb = new THREE.Mesh(hbGeo, mat(0xff0000));
            hb.position.y = 0.15;
            hb.rotation.x = Math.PI / 2;
            this.headGroup.add(hb);
        } else if (a.accessory === 'glasses' || a.accessory === 'sunglasses') {
            const isShades = a.accessory === 'sunglasses';
            const lensColor = isShades ? 0x111111 : 0x88ccff;
            const frameGeo = new THREE.TorusGeometry(0.13, 0.025, 6, 16);
            const frameMat = mat(0x222222);
            const lensMat = mat(lensColor, { transparent: !isShades, opacity: isShades ? 1 : 0.4 });

            const leftFrame = new THREE.Mesh(frameGeo, frameMat);
            leftFrame.position.set(-0.18, 0.05, 0.5);
            leftFrame.rotation.y = -0.2;
            this.headGroup.add(leftFrame);

            const rightFrame = new THREE.Mesh(frameGeo, frameMat);
            rightFrame.position.set(0.18, 0.05, 0.5);
            rightFrame.rotation.y = 0.2;
            this.headGroup.add(rightFrame);

            const lensGeo = new THREE.CircleGeometry(0.13, 12);
            const leftLens = new THREE.Mesh(lensGeo, lensMat);
            leftLens.position.set(-0.18, 0.05, 0.51);
            leftLens.rotation.y = -0.2;
            this.headGroup.add(leftLens);
            const rightLens = new THREE.Mesh(lensGeo, lensMat);
            rightLens.position.set(0.18, 0.05, 0.51);
            rightLens.rotation.y = 0.2;
            this.headGroup.add(rightLens);
        }

        // hijab covering
        if (a.hair === 'covered_hijab') {
            const hGeo = new THREE.SphereGeometry(0.7, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.7);
            const h = new THREE.Mesh(hGeo, mat(this.darken(a.outfitColor || 0x444444, 0.1)));
            h.position.y = -0.05;
            this.headGroup.add(h);
        }

        // pallu over head (covered_pallu)
        if (a.hair === 'covered_pallu') {
            const pGeo = new THREE.SphereGeometry(0.72, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.6);
            const p = new THREE.Mesh(pGeo, mat(a.outfitColor || 0x888888));
            p.position.y = 0;
            this.headGroup.add(p);
        }

        // Eyes (small spheres) — simple visual
        const eyeGeo = new THREE.SphereGeometry(0.04, 6, 6);
        const eyeMat = mat(0x000000);
        const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
        eyeL.position.set(-0.18, 0.05, 0.52);
        this.headGroup.add(eyeL);
        const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
        eyeR.position.set(0.18, 0.05, 0.52);
        this.headGroup.add(eyeR);
    }

    setFacing(right) {
        this.facingRight = right;
        // rotate group around Y to face other direction
        this.rotation.y = right ? 0 : Math.PI;
    }

    setPose(pose, durationMs = 300) {
        this.pose = pose;
        this.poseTimer = durationMs;
    }

    flash(color, ms) {
        this.flashTimer = ms;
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
            this.torso.material.emissive = new THREE.Color(0xff4444);
            this.torso.material.emissiveIntensity = (this.flashTimer % 60) > 30 ? 0.6 : 0;
        } else if (this.torso.material.emissive) {
            this.torso.material.emissiveIntensity = 0;
        }

        const t = this.idleTime / 1000;
        let armFrontRot = 0, armBackRot = 0;
        let legFrontRot = 0, legBackRot = 0;
        let upperY = 0, upperRotZ = 0;

        if (this.pose === POSE.IDLE) {
            // Fighting stance — slight bob + arms up + knees bent + body lean toward opponent
            const bob = Math.sin(t * 3) * 0.04;
            upperY = bob;
            // arms in guard position (raised toward opponent)
            armFrontRot = -0.7;       // front arm raised forward
            armBackRot = -0.4;        // back arm guard
            // legs bent slightly (knees forward)
            legFrontRot = -0.15;
            legBackRot = 0.1;
            // body lean
            upperRotZ = -0.05;
        } else if (this.pose === POSE.WALK) {
            // Walking with arms up in guard — fighter shuffle
            const swing = Math.sin(t * 14) * 0.3;
            armFrontRot = -0.7 - swing * 0.2;     // front arm stays up but moves
            armBackRot = -0.4 + swing * 0.2;
            legFrontRot = swing * 0.5;
            legBackRot = -swing * 0.5;
            upperY = Math.abs(Math.sin(t * 14)) * 0.08;   // slight up-down bounce
        } else if (this.pose === POSE.JUMP) {
            armFrontRot = -1.0;
            armBackRot = -0.7;
            legFrontRot = 0.5;
            legBackRot = 0.8;
        } else if (this.pose === POSE.CROUCH) {
            upperY = -0.6;
            legFrontRot = 0.6;
            legBackRot = -0.6;
        } else if (this.pose === POSE.PUNCH) {
            armFrontRot = -1.6;
            upperRotZ = -0.1;
        } else if (this.pose === POSE.KICK) {
            legFrontRot = -1.5;
            upperY = -0.1;
        } else if (this.pose === POSE.HEAVY) {
            armFrontRot = -1.4;
            armBackRot = 0.7;
            upperRotZ = -0.2;
        } else if (this.pose === POSE.SPECIAL || this.pose === POSE.SUPER) {
            armFrontRot = -1.2;
            armBackRot = -1.2;
            upperY = 0.2;
        } else if (this.pose === POSE.BLOCK) {
            armFrontRot = -1.5;
            armBackRot = -1.5;
        } else if (this.pose === POSE.HURT) {
            upperY = -0.2;
            upperRotZ = 0.3;
            armFrontRot = 0.7;
            armBackRot = 0.9;
        } else if (this.pose === POSE.KO) {
            this.rotation.z = -Math.PI / 2;
            return;
        }

        if (this.pose !== POSE.KO) this.rotation.z = 0;

        // apply rotations
        this.armFront.rotation.x = armFrontRot;
        this.armBack.rotation.x = armBackRot;
        // pivot legs at hip — set rotation around their top
        this.legFront.rotation.x = legFrontRot;
        this.legFront.position.y = 1.3 + (legFrontRot < 0 ? Math.abs(legFrontRot) * 0.3 : 0);
        this.legBack.rotation.x = legBackRot;

        this.upper.position.y = upperY;
        this.upper.rotation.z = upperRotZ;

        // shadow scaling based on height
        if (this.shadowMesh) {
            this.shadowMesh.scale.set(onGround ? 1 : 0.6, onGround ? 1 : 0.6, 1);
            this.shadowMesh.material.opacity = onGround ? 0.4 : 0.15;
        }
    }

    getPantsColor() {
        const a = this.appearance;
        switch (a.outfit) {
            case 'saree': return 0x111111;
            case 'panjabi': return a.outfitColor;
            case 'kurta_pajama': case 'kurta_cap': return 0xeeeeee;
            case 'suit': return this.darken(a.outfitColor || 0x333333, 0.1);
            case 'jersey': case 'tshirt': return 0x222222;
            case 'kurta_jeans': return 0x2a3a55;
            case 'doctor': return 0xeeeeee;
            default: return 0x444444;
        }
    }

    darken(color, amount) {
        const r = Math.floor(((color >> 16) & 0xff) * (1 - amount));
        const g = Math.floor(((color >> 8) & 0xff) * (1 - amount));
        const b = Math.floor((color & 0xff) * (1 - amount));
        return (r << 16) | (g << 8) | b;
    }
}
