// Three.js wrapper — single shared renderer/scene/camera for all 3D fight scenes.
// Mobile-optimized: capped pixel ratio, single light, no AA on slow devices.

import * as THREE from 'three';

let _instance = null;

export function getWorld() {
    if (!_instance) _instance = new World3D();
    return _instance;
}

class World3D {
    constructor() {
        const canvas = document.getElementById('three-canvas');
        const isMobile = window.matchMedia('(pointer: coarse)').matches;

        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: !isMobile,
            alpha: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
        this.renderer.setSize(window.innerWidth, window.innerHeight, false);
        this.renderer.shadowMap.enabled = !isMobile;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;

        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x0a0a1a, 30, 120);
        this.scene.background = null; // transparent so Phaser can show through if needed

        // Camera — closer, more cinematic 2.5D fighter perspective
        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
        this.camera.position.set(0, 5, 17);
        this.camera.lookAt(0, 3.5, 0);

        // Lighting
        this.ambient = new THREE.AmbientLight(0xffffff, 0.55);
        this.scene.add(this.ambient);

        this.dirLight = new THREE.DirectionalLight(0xfff5d6, 1.2);
        this.dirLight.position.set(8, 18, 12);
        if (!isMobile) {
            this.dirLight.castShadow = true;
            this.dirLight.shadow.mapSize.width = 1024;
            this.dirLight.shadow.mapSize.height = 1024;
            this.dirLight.shadow.camera.near = 1;
            this.dirLight.shadow.camera.far = 60;
            this.dirLight.shadow.camera.left = -20;
            this.dirLight.shadow.camera.right = 20;
            this.dirLight.shadow.camera.top = 20;
            this.dirLight.shadow.camera.bottom = -20;
            this.dirLight.shadow.bias = -0.0005;
        }
        this.scene.add(this.dirLight);

        // rim light from behind for character pop
        this.rimLight = new THREE.DirectionalLight(0xffaa66, 0.4);
        this.rimLight.position.set(-10, 8, -10);
        this.scene.add(this.rimLight);

        this.shake = { x: 0, y: 0, intensity: 0, until: 0 };
        this.cameraBase = { x: 0, y: 5, z: 17 };
        this.cameraTarget = { x: 0, y: 3.5, z: 0 };  // where camera looks at
        this.zoomTarget = 1.0;                        // 1=normal, <1=zoom in, >1=zoom out
        this.zoomCurrent = 1.0;

        window.addEventListener('resize', () => this.resize());
    }

    // Track midpoint of two fighters — camera follows the action
    setFollowTargets(fighter1, fighter2) {
        this.followFighters = [fighter1, fighter2];
    }

    cameraZoomIn(amount = 0.7, duration = 600) {
        this.zoomTarget = amount;
        clearTimeout(this._zoomTimer);
        this._zoomTimer = setTimeout(() => { this.zoomTarget = 1.0; }, duration);
    }

    resize() {
        const w = window.innerWidth, h = window.innerHeight;
        this.renderer.setSize(w, h, false);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
    }

    show() {
        const c = document.getElementById('three-canvas');
        if (c) {
            c.classList.add('active');
            // Force resize after display change so renderer picks up correct size
            requestAnimationFrame(() => this.resize());
        }
    }
    hide() {
        const c = document.getElementById('three-canvas');
        if (c) c.classList.remove('active');
    }

    clearScene() {
        // Remove everything except lights
        const keep = [this.ambient, this.dirLight, this.rimLight];
        const toRemove = [];
        this.scene.traverse(obj => {
            if (obj === this.scene) return;
            if (keep.includes(obj)) return;
            if (obj.parent === this.scene) toRemove.push(obj);
        });
        toRemove.forEach(o => {
            this.scene.remove(o);
            this.disposeObject(o);
        });
    }

    disposeObject(obj) {
        obj.traverse(child => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
                else child.material.dispose();
            }
        });
    }

    add(obj) { this.scene.add(obj); }
    remove(obj) { this.scene.remove(obj); }

    triggerShake(intensity, duration) {
        this.shake.intensity = intensity;
        this.shake.until = performance.now() + duration;
    }

    render(time, dt) {
        const now = performance.now();

        // Smooth zoom toward target
        this.zoomCurrent += (this.zoomTarget - this.zoomCurrent) * 0.12;

        // Compute target camera position based on followed fighters
        let targetX = this.cameraBase.x;
        let targetY = this.cameraBase.y;
        let targetZ = this.cameraBase.z * this.zoomCurrent;
        let lookX = this.cameraTarget.x;
        let lookY = this.cameraTarget.y;

        if (this.followFighters && this.followFighters.length === 2) {
            const f1 = this.followFighters[0], f2 = this.followFighters[1];
            const midX = (f1.x + f2.x) * 0.5;
            const dist = Math.abs(f1.x - f2.x);
            // Camera follows midpoint horizontally with slight smoothing
            targetX = midX * 0.5;     // half-pull toward action
            // Pull camera closer when fighters are close, farther when separated
            const distFactor = Math.max(0.7, Math.min(1.4, 0.6 + dist * 0.07));
            targetZ = this.cameraBase.z * distFactor * this.zoomCurrent;
            lookX = midX * 0.7;
        }

        // Apply shake
        let shakeX = 0, shakeY = 0;
        if (this.shake.until > now) {
            const k = this.shake.intensity;
            shakeX = (Math.random() - 0.5) * k;
            shakeY = (Math.random() - 0.5) * k;
        }

        // Smooth camera lerp
        this.camera.position.x += (targetX + shakeX - this.camera.position.x) * 0.15;
        this.camera.position.y += (targetY + shakeY - this.camera.position.y) * 0.15;
        this.camera.position.z += (targetZ - this.camera.position.z) * 0.10;
        this.camera.lookAt(lookX, lookY, 0);

        this.renderer.render(this.scene, this.camera);
    }
}
