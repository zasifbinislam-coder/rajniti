// Procedural 3D stages — low-poly geometry, optimized.
import * as THREE from 'three';
import { STAGES } from '../data/stages.js';

export class Stage3D extends THREE.Group {
    constructor(stageId) {
        super();
        this.stage = STAGES[stageId] || STAGES.MANIK_MIA;
        this.build();
    }

    build() {
        // Sky
        this.buildSky();
        // Floor
        this.buildFloor();
        // Stage-specific backdrop
        switch (this.stage.id) {
            case 'MANIK_MIA': this.buildParliament(); break;
            case 'PARLIAMENT': this.buildParliamentInterior(); break;
            case 'SHAHBAG': this.buildShahbag(); break;
            case 'TSC': this.buildTSC(); break;
            case 'PALTAN': this.buildPaltan(); break;
            case 'GULSHAN': this.buildGulshan(); break;
            case 'BAITUL_MUKARRAM': this.buildMosque(); break;
            case 'DUCSU': this.buildDucsu(); break;
            case 'DHANMONDI_32': this.buildDhanmondi(); break;
            case 'PRESS_CLUB': this.buildPressClub(); break;
            default: this.buildParliament();
        }
        // Far city skyline backdrop (shared)
        this.buildSkyline();
    }

    buildSky() {
        const skyTop = this.stage.skyTop;
        const skyBottom = this.stage.skyBottom;
        // Gradient sky as a large cylinder around the scene
        const canvas = document.createElement('canvas');
        canvas.width = 16; canvas.height = 256;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, '#' + skyTop.toString(16).padStart(6, '0'));
        grad.addColorStop(1, '#' + skyBottom.toString(16).padStart(6, '0'));
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 16, 256);
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;

        const skyGeo = new THREE.CylinderGeometry(80, 80, 60, 24, 1, true);
        const skyMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false });
        const sky = new THREE.Mesh(skyGeo, skyMat);
        sky.position.y = 25;
        this.add(sky);

        // Sun / Moon
        if (this.stage.time === 'day') {
            const sunGeo = new THREE.SphereGeometry(3, 16, 16);
            const sun = new THREE.Mesh(sunGeo, new THREE.MeshBasicMaterial({ color: 0xfff8c4 }));
            sun.position.set(15, 22, -40);
            this.add(sun);
        } else if (this.stage.time === 'evening') {
            const sunGeo = new THREE.SphereGeometry(4, 16, 16);
            const sun = new THREE.Mesh(sunGeo, new THREE.MeshBasicMaterial({ color: 0xff6347 }));
            sun.position.set(20, 14, -40);
            this.add(sun);
        } else if (this.stage.time === 'night') {
            const moonGeo = new THREE.SphereGeometry(2.5, 16, 16);
            const moon = new THREE.Mesh(moonGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
            moon.position.set(-15, 22, -40);
            this.add(moon);
            // stars
            const starsGeo = new THREE.BufferGeometry();
            const starsArr = [];
            for (let i = 0; i < 200; i++) {
                const a = Math.random() * Math.PI * 2;
                const r = 60 + Math.random() * 10;
                starsArr.push(Math.cos(a) * r, 15 + Math.random() * 30, Math.sin(a) * r - 30);
            }
            starsGeo.setAttribute('position', new THREE.Float32BufferAttribute(starsArr, 3));
            const stars = new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.3 }));
            this.add(stars);
        }
    }

    buildFloor() {
        const floorGeo = new THREE.PlaneGeometry(60, 30);
        const floorMat = new THREE.MeshLambertMaterial({ color: this.stage.groundColor });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.add(floor);

        // Yellow road dashes (Manik Mia style)
        if (['MANIK_MIA', 'PARLIAMENT', 'PALTAN'].includes(this.stage.id)) {
            const dashMat = new THREE.MeshBasicMaterial({ color: 0xffdd00 });
            for (let x = -28; x <= 28; x += 4) {
                const dashGeo = new THREE.PlaneGeometry(2, 0.3);
                const dash = new THREE.Mesh(dashGeo, dashMat);
                dash.rotation.x = -Math.PI / 2;
                dash.position.set(x, 0.02, 4);
                this.add(dash);
            }
        }
    }

    buildSkyline() {
        // Distant low-poly buildings in the far background
        const buildingMat = new THREE.MeshLambertMaterial({ color: 0x444455 });
        const group = new THREE.Group();
        for (let i = 0; i < 18; i++) {
            const w = 2 + Math.random() * 3;
            const h = 6 + Math.random() * 12;
            const d = 2 + Math.random() * 2;
            const geo = new THREE.BoxGeometry(w, h, d);
            const m = new THREE.Mesh(geo, buildingMat);
            m.position.set(-30 + i * 3.5, h / 2, -25 - Math.random() * 8);
            group.add(m);
        }
        this.add(group);
    }

    buildParliament() {
        // Iconic Sangsad Bhaban silhouette
        const cx = 0, cz = -16;

        // Main building plinth
        const plinthGeo = new THREE.BoxGeometry(20, 4, 5);
        const plinthMat = new THREE.MeshLambertMaterial({ color: 0x707070 });
        const plinth = new THREE.Mesh(plinthGeo, plinthMat);
        plinth.position.set(cx, 2, cz - 3);
        plinth.receiveShadow = true;
        plinth.castShadow = true;
        this.add(plinth);

        // Main building cube
        const mainGeo = new THREE.BoxGeometry(16, 12, 5);
        const mainMat = new THREE.MeshLambertMaterial({ color: 0xb8b8b8 });
        const main = new THREE.Mesh(mainGeo, mainMat);
        main.position.set(cx, 10, cz - 2.5);
        main.castShadow = true;
        this.add(main);

        // Geometric cutouts (windows)
        const winMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
        // Circle window
        const circWin = new THREE.Mesh(new THREE.CircleGeometry(2.5, 24), winMat);
        circWin.position.set(cx, 11, cz - 0.04);
        this.add(circWin);
        // Triangle window
        const triShape = new THREE.Shape();
        triShape.moveTo(-2.5, 0); triShape.lineTo(2.5, 0); triShape.lineTo(0, 4); triShape.closePath();
        const triGeo = new THREE.ShapeGeometry(triShape);
        const triWin = new THREE.Mesh(triGeo, winMat);
        triWin.position.set(cx - 6, 9, cz - 0.04);
        this.add(triWin);
        // Square window
        const sqWin = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), winMat);
        sqWin.position.set(cx + 6, 11, cz - 0.04);
        this.add(sqWin);

        // Flag pole
        const poleGeo = new THREE.CylinderGeometry(0.05, 0.05, 4, 6);
        const pole = new THREE.Mesh(poleGeo, new THREE.MeshLambertMaterial({ color: 0x444444 }));
        pole.position.set(cx, 18, cz - 2.5);
        this.add(pole);
        // Flag (Bangladesh)
        const flagGeo = new THREE.PlaneGeometry(2, 1.2);
        const flagCanvas = document.createElement('canvas');
        flagCanvas.width = 100; flagCanvas.height = 60;
        const fCtx = flagCanvas.getContext('2d');
        fCtx.fillStyle = '#006a4e'; fCtx.fillRect(0, 0, 100, 60);
        fCtx.fillStyle = '#f42a41'; fCtx.beginPath(); fCtx.arc(45, 30, 18, 0, Math.PI * 2); fCtx.fill();
        const flagTex = new THREE.CanvasTexture(flagCanvas);
        const flag = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ map: flagTex, side: THREE.DoubleSide }));
        flag.position.set(cx + 1, 19, cz - 2.5);
        this.add(flag);

        // Side wings
        const wingGeo = new THREE.BoxGeometry(4, 6, 4);
        const wingL = new THREE.Mesh(wingGeo, mainMat);
        wingL.position.set(cx - 12, 5, cz - 1);
        wingL.castShadow = true;
        this.add(wingL);
        const wingR = new THREE.Mesh(wingGeo, mainMat);
        wingR.position.set(cx + 12, 5, cz - 1);
        wingR.castShadow = true;
        this.add(wingR);

        // Lake water in front
        const waterGeo = new THREE.PlaneGeometry(40, 6);
        const waterMat = new THREE.MeshLambertMaterial({
            color: 0x4a90e2, transparent: true, opacity: 0.6
        });
        const water = new THREE.Mesh(waterGeo, waterMat);
        water.rotation.x = -Math.PI / 2;
        water.position.set(0, 0.05, cz + 4);
        this.add(water);
    }

    buildShahbag() {
        // Museum building
        const m = new THREE.MeshLambertMaterial({ color: 0x808080 });
        const museum = new THREE.Mesh(new THREE.BoxGeometry(14, 10, 5), m);
        museum.position.set(-8, 5, -12);
        this.add(museum);
        // Banners
        const banners = [
            { text: 'অধিকার', color: 0xff0000 },
            { text: 'সমর্থন', color: 0x00cc44 }
        ];
        banners.forEach((b, i) => {
            const c = document.createElement('canvas');
            c.width = 200; c.height = 80;
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#' + b.color.toString(16).padStart(6, '0');
            ctx.fillRect(0, 0, 200, 80);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 30px "Anek Bangla", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(b.text, 100, 50);
            const tex = new THREE.CanvasTexture(c);
            const banner = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.4),
                new THREE.MeshBasicMaterial({ map: tex }));
            banner.position.set(5 + i * 6, 6, -10);
            this.add(banner);
        });
    }

    buildTSC() {
        // Long modernist building
        const tsc = new THREE.Mesh(new THREE.BoxGeometry(28, 10, 5),
            new THREE.MeshLambertMaterial({ color: 0xe8d8a8 }));
        tsc.position.set(0, 5, -14);
        tsc.castShadow = true;
        this.add(tsc);
        // window grid (instanced for perf)
        const winGeo = new THREE.PlaneGeometry(1.4, 1.2);
        const winMat = new THREE.MeshBasicMaterial({ color: 0x405060 });
        for (let x = -12; x <= 12; x += 2.5) {
            for (let y = 1; y <= 8; y += 2) {
                const w = new THREE.Mesh(winGeo, winMat);
                w.position.set(x, y + 1, -11.46);
                this.add(w);
            }
        }
        // Banyan tree
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 6, 8),
            new THREE.MeshLambertMaterial({ color: 0x8b4513 }));
        trunk.position.set(-15, 3, -8);
        this.add(trunk);
        const foliage = new THREE.Mesh(new THREE.SphereGeometry(3, 12, 12),
            new THREE.MeshLambertMaterial({ color: 0x228b22 }));
        foliage.position.set(-15, 7, -8);
        this.add(foliage);
    }

    buildPaltan() {
        const m = new THREE.MeshLambertMaterial({ color: 0x556b2f });
        const office = new THREE.Mesh(new THREE.BoxGeometry(14, 12, 5), m);
        office.position.set(0, 6, -14);
        office.castShadow = true;
        this.add(office);
        // Sign
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.5),
            new THREE.MeshBasicMaterial({ color: 0x004d00 }));
        sign.position.set(0, 11, -11.45);
        this.add(sign);
        // Flagpoles with green flags
        for (let i = 0; i < 4; i++) {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5, 6),
                new THREE.MeshLambertMaterial({ color: 0x222222 }));
            pole.position.set(-12 + i * 8, 2.5, -8);
            this.add(pole);
            const flag = new THREE.Mesh(new THREE.PlaneGeometry(2, 1),
                new THREE.MeshBasicMaterial({ color: 0x006400, side: THREE.DoubleSide }));
            flag.position.set(-11 + i * 8, 4, -8);
            this.add(flag);
        }
    }

    buildGulshan() {
        // Mansion at night
        const mansion = new THREE.Mesh(new THREE.BoxGeometry(18, 10, 6),
            new THREE.MeshLambertMaterial({ color: 0x2a2a4a }));
        mansion.position.set(0, 5, -14);
        mansion.castShadow = true;
        this.add(mansion);
        // Lit windows
        for (let x = -7; x <= 7; x += 2) {
            for (let y = 2; y <= 7; y += 2) {
                if (Math.random() > 0.4) {
                    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1),
                        new THREE.MeshBasicMaterial({ color: 0xffd700 }));
                    win.position.set(x, y, -10.95);
                    this.add(win);
                }
            }
        }
    }

    buildMosque() {
        // Baitul Mukarram
        const m = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 5),
            new THREE.MeshLambertMaterial({ color: 0xe8d8b8 }));
        m.position.set(0, 6, -14);
        m.castShadow = true;
        this.add(m);
        // Big dome on top
        const dome = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshLambertMaterial({ color: 0xc8b888 }));
        dome.position.set(0, 12, -14);
        this.add(dome);
        // Two minarets
        const mGeo = new THREE.CylinderGeometry(0.6, 0.7, 16, 12);
        const mMat = new THREE.MeshLambertMaterial({ color: 0xc8b888 });
        const mn1 = new THREE.Mesh(mGeo, mMat);
        mn1.position.set(-13, 8, -13);
        this.add(mn1);
        const mn2 = new THREE.Mesh(mGeo, mMat);
        mn2.position.set(13, 8, -13);
        this.add(mn2);
        // Minaret tops
        const mTopGeo = new THREE.SphereGeometry(0.8, 12, 12);
        for (const x of [-13, 13]) {
            const top = new THREE.Mesh(mTopGeo, mMat);
            top.position.set(x, 16.5, -13);
            this.add(top);
            // crescent
            const cresGeo = new THREE.TorusGeometry(0.4, 0.08, 6, 12);
            const cres = new THREE.Mesh(cresGeo, new THREE.MeshBasicMaterial({ color: 0xffd700 }));
            cres.position.set(x, 18, -13);
            this.add(cres);
        }
        // Arched windows (planes)
        const archMat = new THREE.MeshBasicMaterial({ color: 0x2a4a30 });
        for (let i = -8; i <= 8; i += 4) {
            const arch = new THREE.Mesh(new THREE.PlaneGeometry(2, 4), archMat);
            arch.position.set(i, 4, -11.45);
            this.add(arch);
        }
    }

    buildDucsu() {
        // DUCSU colonial building
        const m = new THREE.Mesh(new THREE.BoxGeometry(26, 10, 5),
            new THREE.MeshLambertMaterial({ color: 0xc88855 }));
        m.position.set(0, 5, -14);
        m.castShadow = true;
        this.add(m);
        // pillars
        for (let i = 0; i < 6; i++) {
            const p = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 8, 8),
                new THREE.MeshLambertMaterial({ color: 0xa86640 }));
            p.position.set(-10 + i * 4, 4, -11);
            this.add(p);
        }
    }

    buildDhanmondi() {
        // 2-story house
        const house = new THREE.Mesh(new THREE.BoxGeometry(16, 10, 5),
            new THREE.MeshLambertMaterial({ color: 0xfaf0e6 }));
        house.position.set(0, 5, -14);
        house.castShadow = true;
        this.add(house);
        // veranda
        const veranda = new THREE.Mesh(new THREE.BoxGeometry(20, 1, 2),
            new THREE.MeshLambertMaterial({ color: 0xe6d2b8 }));
        veranda.position.set(0, 0.5, -10);
        this.add(veranda);
        // tree
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 7, 8),
            new THREE.MeshLambertMaterial({ color: 0x4a3a2a }));
        trunk.position.set(-13, 3.5, -8);
        this.add(trunk);
        const fol = new THREE.Mesh(new THREE.SphereGeometry(3.5, 12, 12),
            new THREE.MeshLambertMaterial({ color: 0x2e6e2e }));
        fol.position.set(-13, 8, -8);
        this.add(fol);
    }

    buildPressClub() {
        const m = new THREE.Mesh(new THREE.BoxGeometry(22, 10, 5),
            new THREE.MeshLambertMaterial({ color: 0x303045 }));
        m.position.set(0, 5, -14);
        this.add(m);
        // Marquee
        const marq = new THREE.Mesh(new THREE.PlaneGeometry(20, 2),
            new THREE.MeshBasicMaterial({ color: 0xffd700 }));
        marq.position.set(0, 9, -11.45);
        this.add(marq);
    }

    buildParliamentInterior() {
        // simple pillars + speaker chair
        const wallMat = new THREE.MeshLambertMaterial({ color: 0xd2b48c });
        const wall = new THREE.Mesh(new THREE.BoxGeometry(60, 14, 0.5), wallMat);
        wall.position.set(0, 7, -16);
        this.add(wall);
        const colMat = new THREE.MeshLambertMaterial({ color: 0xb89070 });
        for (let i = -25; i <= 25; i += 5) {
            const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 12, 10), colMat);
            c.position.set(i, 6, -14);
            this.add(c);
        }
        // chair
        const chair = new THREE.Mesh(new THREE.BoxGeometry(3, 5, 1.5),
            new THREE.MeshLambertMaterial({ color: 0x8b0000 }));
        chair.position.set(0, 2.5, -13);
        this.add(chair);
    }

    update(dt) { /* per-frame stage updates if any */ }

    dispose() {
        this.traverse(o => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) {
                if (Array.isArray(o.material)) o.material.forEach(m => m.dispose());
                else o.material.dispose();
            }
        });
    }
}
