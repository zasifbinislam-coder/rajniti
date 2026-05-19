// VFX particle + effect system for 3D fight scene.
// All effects auto-cleanup after duration.
// Optimized: shared geometries, additive blending, capped active particles.

import * as THREE from 'three';

const MAX_ACTIVE = 20; // particles concurrent (cap for perf)

const _sphereGeo = new THREE.SphereGeometry(0.15, 6, 6);
const _ringGeo = new THREE.RingGeometry(0.5, 0.7, 16);
const _planeGeo = new THREE.PlaneGeometry(1, 1);

let _sparkTex = null;
function getSparkTexture() {
    if (_sparkTex) return _sparkTex;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.3, 'rgba(255,200,0,0.9)');
    grd.addColorStop(0.7, 'rgba(255,100,0,0.4)');
    grd.addColorStop(1, 'rgba(255,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 64, 64);
    _sparkTex = new THREE.CanvasTexture(c);
    return _sparkTex;
}

let _smokeTex = null;
function getSmokeTexture() {
    if (_smokeTex) return _smokeTex;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,0.6)');
    grd.addColorStop(0.5, 'rgba(200,200,200,0.3)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 64, 64);
    _smokeTex = new THREE.CanvasTexture(c);
    return _smokeTex;
}

export class VFX3D {
    constructor(world) {
        this.world = world;
        this.active = [];
        this.activeAuras = new Map(); // fighter id -> aura object
    }

    update(dt) {
        const dts = dt / 1000;
        for (let i = this.active.length - 1; i >= 0; i--) {
            const fx = this.active[i];
            fx.life -= dt;
            if (fx.update) fx.update(dts);
            if (fx.life <= 0) {
                this.world.remove(fx.obj);
                this.disposeMesh(fx.obj);
                this.active.splice(i, 1);
            }
        }
    }

    disposeMesh(obj) {
        obj.traverse(c => {
            if (c.geometry && !c.geometry.__shared) c.geometry.dispose();
            if (c.material && !c.material.__shared) {
                if (Array.isArray(c.material)) c.material.forEach(m => m.dispose());
                else c.material.dispose();
            }
        });
    }

    // ============================================================
    // Hit Spark — explosion of sparks at hit point
    // ============================================================
    hitSpark(x, y, z, color = 0xffaa00, intensity = 1) {
        if (this.active.length >= MAX_ACTIVE * 1.5) return; // cap

        const group = new THREE.Group();
        group.position.set(x, y, z);

        // Center flash
        const flashMat = new THREE.MeshBasicMaterial({
            map: getSparkTexture(),
            color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
        });
        const flash = new THREE.Sprite(flashMat);
        flash.scale.setScalar(2 * intensity);
        group.add(flash);

        // Spark particles flying out
        const sparkCount = Math.floor(8 * intensity);
        const sparks = [];
        for (let i = 0; i < sparkCount; i++) {
            const sm = new THREE.Sprite(new THREE.SpriteMaterial({
                map: getSparkTexture(), color: 0xffd700,
                transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
            }));
            sm.scale.setScalar(0.6 * intensity);
            const angle = (i / sparkCount) * Math.PI * 2 + Math.random() * 0.3;
            const speed = 6 + Math.random() * 4;
            sm.userData = {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed + 2,
                vz: (Math.random() - 0.5) * 2
            };
            group.add(sm);
            sparks.push(sm);
        }

        this.world.add(group);
        const fx = {
            obj: group, life: 400, maxLife: 400,
            update: (dts) => {
                const t = fx.life / fx.maxLife;
                flash.scale.setScalar((2 * intensity) * (0.5 + t * 0.5));
                flashMat.opacity = t;
                sparks.forEach(s => {
                    s.position.x += s.userData.vx * dts;
                    s.position.y += s.userData.vy * dts;
                    s.position.z += s.userData.vz * dts;
                    s.userData.vy -= 12 * dts; // gravity
                    s.material.opacity = t;
                });
            }
        };
        this.active.push(fx);
    }

    // ============================================================
    // Ground Impact — shockwave ring on floor
    // ============================================================
    groundImpact(x, z, color = 0xffd700, scale = 1) {
        const ringMat = new THREE.MeshBasicMaterial({
            color, transparent: true, opacity: 0.9, side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        const ring = new THREE.Mesh(_ringGeo, ringMat);
        ring.position.set(x, 0.05, z);
        ring.rotation.x = -Math.PI / 2;
        ring.scale.setScalar(scale);
        this.world.add(ring);

        const fx = {
            obj: ring, life: 600, maxLife: 600,
            update: (dts) => {
                const t = fx.life / fx.maxLife;
                ring.scale.setScalar(scale * (1 + (1 - t) * 3));
                ringMat.opacity = t * 0.9;
            }
        };
        this.active.push(fx);

        // dust particles
        const dustCount = 8;
        for (let i = 0; i < dustCount; i++) {
            const dm = new THREE.Sprite(new THREE.SpriteMaterial({
                map: getSmokeTexture(), color: 0xa08868,
                transparent: true, opacity: 0.7, depthWrite: false
            }));
            dm.scale.setScalar(0.5);
            dm.position.set(x, 0.3, z);
            const a = (i / dustCount) * Math.PI * 2;
            dm.userData = { vx: Math.cos(a) * 2.5, vy: 1.5, vz: Math.sin(a) * 2.5 };
            this.world.add(dm);
            const dustFx = {
                obj: dm, life: 700, maxLife: 700,
                update: (dts) => {
                    const tt = dustFx.life / dustFx.maxLife;
                    dm.position.x += dm.userData.vx * dts;
                    dm.position.y += dm.userData.vy * dts;
                    dm.position.z += dm.userData.vz * dts;
                    dm.userData.vy -= 4 * dts;
                    dm.scale.setScalar(0.5 + (1 - tt) * 1.5);
                    dm.material.opacity = tt * 0.6;
                }
            };
            this.active.push(dustFx);
        }
    }

    // ============================================================
    // Lightning Strike — vertical zigzag bolt for super moves
    // ============================================================
    lightning(x, z, color = 0xfff5d6) {
        const points = [];
        const segments = 10;
        const top = 12;
        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const yy = top * (1 - t);
            const offX = (Math.random() - 0.5) * 1.2 * (i > 0 && i < segments ? 1 : 0);
            const offZ = (Math.random() - 0.5) * 1.2 * (i > 0 && i < segments ? 1 : 0);
            points.push(new THREE.Vector3(x + offX, yy, z + offZ));
        }
        const geo = new THREE.BufferGeometry().setFromPoints(points);
        const mat = new THREE.LineBasicMaterial({
            color, transparent: true, opacity: 1,
            blending: THREE.AdditiveBlending
        });
        const bolt = new THREE.Line(geo, mat);
        this.world.add(bolt);

        const fx = {
            obj: bolt, life: 500, maxLife: 500,
            update: (dts) => {
                const t = fx.life / fx.maxLife;
                mat.opacity = t;
            }
        };
        this.active.push(fx);

        // ground impact at base
        this.groundImpact(x, z, color, 1.5);
    }

    // ============================================================
    // Energy Aura — persistent glowing aura on a target object
    // ============================================================
    addAura(target, color = 0xffd700, durationMs = 2000) {
        if (this.activeAuras.has(target.uuid)) {
            this.removeAura(target);
        }
        const auraGeo = new THREE.SphereGeometry(1.5, 12, 12);
        const auraMat = new THREE.MeshBasicMaterial({
            color, transparent: true, opacity: 0.35,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        const aura = new THREE.Mesh(auraGeo, auraMat);
        aura.position.y = 4;
        target.add(aura);

        const auraData = {
            mesh: aura, target, life: durationMs, maxLife: durationMs,
            update: (dts) => {
                auraData.life -= dts * 1000;
                const t = auraData.life / auraData.maxLife;
                aura.scale.setScalar(1 + Math.sin(performance.now() * 0.01) * 0.1);
                auraMat.opacity = 0.35 * t;
                if (auraData.life <= 0) {
                    target.remove(aura);
                    aura.geometry.dispose();
                    auraMat.dispose();
                    this.activeAuras.delete(target.uuid);
                }
            }
        };
        this.activeAuras.set(target.uuid, auraData);
    }

    removeAura(target) {
        const a = this.activeAuras.get(target.uuid);
        if (!a) return;
        target.remove(a.mesh);
        a.mesh.geometry.dispose();
        a.mesh.material.dispose();
        this.activeAuras.delete(target.uuid);
    }

    updateAuras(dt) {
        const dts = dt / 1000;
        this.activeAuras.forEach(a => a.update(dts));
    }

    // ============================================================
    // Rising Energy Particles (charge-up effect for super)
    // ============================================================
    chargeUp(x, y, z, color = 0xffd700) {
        const count = 12;
        for (let i = 0; i < count; i++) {
            const sm = new THREE.Sprite(new THREE.SpriteMaterial({
                map: getSparkTexture(), color,
                transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
            }));
            sm.scale.setScalar(0.4);
            const angle = Math.random() * Math.PI * 2;
            const r = 1.2;
            sm.position.set(x + Math.cos(angle) * r, y, z + Math.sin(angle) * r);
            sm.userData = { startY: y, vy: 4 + Math.random() * 2 };
            this.world.add(sm);
            const fx = {
                obj: sm, life: 700, maxLife: 700,
                update: (dts) => {
                    sm.position.y += sm.userData.vy * dts;
                    const t = fx.life / fx.maxLife;
                    sm.material.opacity = t;
                    sm.scale.setScalar(0.4 * t);
                }
            };
            this.active.push(fx);
        }
    }

    // ============================================================
    // Speed Trail — trailing afterimage along an attack arc
    // ============================================================
    speedTrail(fromX, fromY, fromZ, toX, toY, toZ, color = 0xffffff) {
        const steps = 6;
        for (let i = 0; i < steps; i++) {
            const t = i / steps;
            const x = fromX + (toX - fromX) * t;
            const y = fromY + (toY - fromY) * t;
            const z = fromZ + (toZ - fromZ) * t;
            const sm = new THREE.Sprite(new THREE.SpriteMaterial({
                map: getSparkTexture(), color,
                transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
                opacity: 0.8 - t * 0.5
            }));
            sm.scale.setScalar(0.8 - t * 0.4);
            sm.position.set(x, y, z);
            this.world.add(sm);
            const fx = {
                obj: sm, life: 200 - i * 20, maxLife: 200,
                update: (dts) => {
                    sm.material.opacity *= 0.9;
                }
            };
            this.active.push(fx);
        }
    }

    // ============================================================
    // KO Burst — large finishing blow effect
    // ============================================================
    koBurst(x, y, z) {
        // big white flash
        this.hitSpark(x, y, z, 0xffffff, 3);
        // shockwave
        this.groundImpact(x, z, 0xffd700, 2);
        this.groundImpact(x, z, 0xff4400, 2.5);
        // flying chunks
        for (let i = 0; i < 16; i++) {
            const sm = new THREE.Sprite(new THREE.SpriteMaterial({
                map: getSparkTexture(),
                color: i % 2 === 0 ? 0xffaa00 : 0xff4400,
                transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
            }));
            sm.scale.setScalar(1);
            sm.position.set(x, y, z);
            const a = (i / 16) * Math.PI * 2;
            const sp = 8 + Math.random() * 4;
            sm.userData = {
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp + 4,
                vz: (Math.random() - 0.5) * 4
            };
            this.world.add(sm);
            const fx = {
                obj: sm, life: 800, maxLife: 800,
                update: (dts) => {
                    sm.position.x += sm.userData.vx * dts;
                    sm.position.y += sm.userData.vy * dts;
                    sm.position.z += sm.userData.vz * dts;
                    sm.userData.vy -= 14 * dts;
                    const tt = fx.life / fx.maxLife;
                    sm.material.opacity = tt;
                }
            };
            this.active.push(fx);
        }
    }

    // ============================================================
    // Block spark — small contained burst
    // ============================================================
    blockSpark(x, y, z) {
        this.hitSpark(x, y, z, 0x88ccff, 0.6);
    }

    clearAll() {
        this.active.forEach(fx => {
            this.world.remove(fx.obj);
            this.disposeMesh(fx.obj);
        });
        this.active = [];
        this.activeAuras.forEach((a, id) => {
            if (a.target) a.target.remove(a.mesh);
            a.mesh.geometry.dispose();
            a.mesh.material.dispose();
        });
        this.activeAuras.clear();
    }
}
