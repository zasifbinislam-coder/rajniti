// 3D version of FightScene. Same combat logic as FightScene but uses Three.js
// for rendering characters and stage. Phaser canvas stays transparent and only
// renders the HUD on top. Three.js canvas renders the 3D world below.

import * as THREE from 'three';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { CHARACTERS } from '../data/characters.js';
import { STAGES } from '../data/stages.js';
import { AudioManager } from '../audio/AudioManager.js';
import { InputManager } from '../controls/InputManager.js';
import { TouchControls } from '../controls/TouchControls.js';
import { AIController } from '../entities/AIController.js';
import { safeStart } from '../utils/SceneHelper.js';
import { getWorld } from '../3d/World3D.js';
import { Character3D, POSE as POSE3D } from '../3d/Character3D.js';
import { Stage3D } from '../3d/Stage3D.js';
import { VFX3D } from '../3d/VFX3D.js';

// Combat constants — match Fighter.js but in world units (1 unit ≈ 0.04 m)
const FLOOR_X_BOUND = 18;       // characters can't move past ±18 on X
const MOVE_SPEED = 7;           // 3D units / sec
const JUMP_VEL = 18;
const GRAVITY = 50;

const ACTION = {
    IDLE: 'idle', WALK: 'walk', JUMP: 'jump', CROUCH: 'crouch',
    BLOCK: 'block', LIGHT: 'light', MEDIUM: 'medium', HEAVY: 'heavy',
    SPECIAL: 'special', SUPER: 'super', HURT: 'hurt', KO: 'ko'
};

const ATTACK_DATA = {
    light:   { startup: 60, active: 80, recovery: 140, damage: 4,  range: 3.0, hitstun: 200, knockback: 5,  energy: 4 },
    medium:  { startup: 110, active: 100, recovery: 200, damage: 7, range: 3.4, hitstun: 280, knockback: 8,  energy: 6 },
    heavy:   { startup: 200, active: 120, recovery: 320, damage: 12, range: 3.8, hitstun: 360, knockback: 14, energy: 10 },
    special: { startup: 180, active: 140, recovery: 380, damage: 16, range: 5.0, hitstun: 420, knockback: 16, energy: -25 },
    super:   { startup: 300, active: 220, recovery: 500, damage: 28, range: 7.0, hitstun: 700, knockback: 22, energy: -100 }
};

class Fighter3D {
    constructor(scene, x, character, opts = {}) {
        this.scene = scene;
        this.character = character;
        this.facingRight = opts.facingRight ?? true;
        this.controlledByAI = opts.ai ?? false;
        this.aiDifficulty = opts.aiDifficulty ?? 1.0;

        const s = character.stats;
        this.maxHp = 100 + (s.health - 5) * 8;
        this.hp = this.maxHp;
        this.maxEnergy = 100;
        this.energy = 0;
        this.power = 0.6 + s.power * 0.08;
        this.speedMul = 0.7 + s.speed * 0.07;
        this.range = s.range;

        this.x = x;
        this.y = 0;        // height above floor
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;

        this.action = ACTION.IDLE;
        this.actionTimer = 0;
        this.actionPhase = 'idle';
        this.currentAttack = null;
        this.hasHitThisAttack = false;
        this.hurtTimer = 0;
        this.blockStun = 0;
        this.invuln = 0;
        this.comboCount = 0;
        this.comboTimer = 0;

        this.opponent = null;

        // 3D model
        this.model = new Character3D(character, { facingRight: this.facingRight });
        this.model.position.x = x;
        scene.world.add(this.model);
    }

    setOpponent(o) { this.opponent = o; }

    isBusy() {
        return [ACTION.LIGHT, ACTION.MEDIUM, ACTION.HEAVY, ACTION.SPECIAL, ACTION.SUPER, ACTION.HURT, ACTION.KO].includes(this.action);
    }
    isAttacking() {
        return [ACTION.LIGHT, ACTION.MEDIUM, ACTION.HEAVY, ACTION.SPECIAL, ACTION.SUPER].includes(this.action);
    }

    handleInput(input) {
        if (this.action === ACTION.KO) return;
        if (this.hurtTimer > 0) return;
        const { left, right, up, down, light, medium, heavy, special, superMove, block } = input;

        // auto-face opponent
        if (this.opponent && this.onGround && !this.isAttacking()) {
            const should = this.opponent.x > this.x;
            if (should !== this.facingRight) {
                this.facingRight = should;
                this.model.setFacing(should);
            }
        }
        if (this.isBusy()) return;

        if (block) {
            this.action = ACTION.BLOCK;
            this.model.setPose(POSE3D.BLOCK, 100);
            return;
        }
        if (superMove && this.energy >= 100 && this.onGround) { this.startAttack('super'); return; }
        if (special && this.energy >= 25 && this.onGround) { this.startAttack('special'); return; }
        if (heavy && this.onGround) { this.startAttack('heavy'); return; }
        if (medium && this.onGround) { this.startAttack('medium'); return; }
        if (light) { this.startAttack('light'); return; }

        if (up && this.onGround) {
            this.vy = JUMP_VEL;
            this.onGround = false;
            this.action = ACTION.JUMP;
            this.model.setPose(POSE3D.JUMP, 9999);
            AudioManager.sfx('jump');
        }
        if (down && this.onGround) {
            this.action = ACTION.CROUCH;
            this.model.setPose(POSE3D.CROUCH, 100);
            this.vx = 0;
            return;
        }
        if (left) {
            this.vx = -MOVE_SPEED * this.speedMul;
            if (this.onGround) { this.action = ACTION.WALK; this.model.setPose(POSE3D.WALK, 100); }
        } else if (right) {
            this.vx = MOVE_SPEED * this.speedMul;
            if (this.onGround) { this.action = ACTION.WALK; this.model.setPose(POSE3D.WALK, 100); }
        } else {
            this.vx = 0;
            if (this.onGround && !this.isBusy()) {
                this.action = ACTION.IDLE;
                this.model.setPose(POSE3D.IDLE, 100);
            }
        }
    }

    startAttack(kind) {
        const data = ATTACK_DATA[kind];
        if (!data) return;
        if (kind === 'special' && this.energy < 25) return;
        if (kind === 'super' && this.energy < 100) return;
        this.action = ({ light: ACTION.LIGHT, medium: ACTION.MEDIUM, heavy: ACTION.HEAVY,
            special: ACTION.SPECIAL, super: ACTION.SUPER })[kind];
        this.currentAttack = { kind, ...data };
        this.actionTimer = data.startup;
        this.actionPhase = 'startup';
        this.hasHitThisAttack = false;
        this.vx = 0;

        const poseMap = { light: POSE3D.PUNCH, medium: POSE3D.KICK, heavy: POSE3D.HEAVY,
                          special: POSE3D.SPECIAL, super: POSE3D.SUPER };
        this.model.setPose(poseMap[kind], data.startup + data.active + data.recovery);

        if (kind === 'light') AudioManager.sfx('punch');
        else if (kind === 'medium') AudioManager.sfx('kick');
        else if (kind === 'heavy') AudioManager.sfx('heavy');
        else if (kind === 'special') {
            AudioManager.sfx('special');
            this.energy = Math.max(0, this.energy - 25);
            this.scene.events.emit('special-shout', this);
        } else if (kind === 'super') {
            AudioManager.sfx('super');
            this.energy = 0;
            this.scene.events.emit('super-shout', this);
        }
    }

    receiveHit(damage, knockbackDir, knockbackForce, hitstun, attacker, isBlocked) {
        if (this.invuln > 0) return false;
        if (isBlocked) {
            this.hp -= Math.max(1, Math.floor(damage * 0.15));
            this.blockStun = hitstun * 0.4;
            this.energy = Math.min(this.maxEnergy, this.energy + 4);
            this.vx = knockbackDir * (knockbackForce * 0.3);
            AudioManager.sfx('block');
            this.scene.events.emit('block-hit', this, attacker);
            return false;
        }
        this.hp -= damage;
        this.energy = Math.min(this.maxEnergy, this.energy + damage * 0.6);
        attacker.energy = Math.min(attacker.maxEnergy, attacker.energy + damage * 0.4);
        this.vx = knockbackDir * knockbackForce;
        this.vy = 8;
        this.onGround = false;
        this.hurtTimer = hitstun;
        this.action = ACTION.HURT;
        this.model.setPose(POSE3D.HURT, hitstun);
        this.model.flash(0xff4444, 200);
        AudioManager.sfx('hit');
        this.scene.events.emit('hit-landed', attacker, this, damage);
        if (this.hp <= 0) {
            this.hp = 0;
            this.action = ACTION.KO;
            this.model.setPose(POSE3D.KO, 99999);
            AudioManager.sfx('ko');
            this.scene.events.emit('ko', this, attacker);
        }
        return true;
    }

    update(dt) {
        if (this.hurtTimer > 0) {
            this.hurtTimer -= dt;
            if (this.hurtTimer <= 0 && this.action === ACTION.HURT) {
                this.action = ACTION.IDLE;
                this.model.setPose(POSE3D.IDLE);
            }
        }
        if (this.blockStun > 0) this.blockStun -= dt;
        if (this.invuln > 0) this.invuln -= dt;
        if (this.comboTimer > 0) {
            this.comboTimer -= dt;
            if (this.comboTimer <= 0) this.comboCount = 0;
        }

        if (this.isAttacking()) {
            this.actionTimer -= dt;
            const a = this.currentAttack;
            if (this.actionPhase === 'startup' && this.actionTimer <= 0) {
                this.actionPhase = 'active'; this.actionTimer = a.active;
            } else if (this.actionPhase === 'active' && this.actionTimer <= 0) {
                this.actionPhase = 'recovery'; this.actionTimer = a.recovery;
            } else if (this.actionPhase === 'recovery' && this.actionTimer <= 0) {
                this.action = ACTION.IDLE;
                this.actionPhase = 'idle';
                this.currentAttack = null;
                this.hasHitThisAttack = false;
                this.model.setPose(POSE3D.IDLE);
            }
        }

        const dts = dt / 1000;
        this.vy -= GRAVITY * dts;
        this.x += this.vx * dts;
        this.y += this.vy * dts;
        if (this.y <= 0) {
            this.y = 0; this.vy = 0;
            if (!this.onGround) {
                this.onGround = true;
                if (this.action === ACTION.JUMP) {
                    this.action = ACTION.IDLE;
                    this.model.setPose(POSE3D.IDLE);
                }
            }
        } else {
            this.onGround = false;
        }

        this.x = Math.max(-FLOOR_X_BOUND, Math.min(FLOOR_X_BOUND, this.x));
        if (!this.onGround) this.vx *= 0.99;
        else if (this.action !== ACTION.WALK && !this.isAttacking()) this.vx *= 0.6;

        this.model.position.x = this.x;
        this.model.position.y = this.y;
        this.model.update(dt, this.vx, this.vy, this.onGround);
    }

    addCombo() {
        this.comboCount++;
        this.comboTimer = 1500;
    }

    reset(x, facingRight) {
        this.x = x; this.y = 0;
        this.vx = 0; this.vy = 0;
        this.onGround = true;
        this.hp = this.maxHp; this.energy = 0;
        this.action = ACTION.IDLE;
        this.actionTimer = 0; this.actionPhase = 'idle';
        this.currentAttack = null; this.hasHitThisAttack = false;
        this.hurtTimer = 0; this.blockStun = 0; this.invuln = 0;
        this.comboCount = 0; this.comboTimer = 0;
        this.facingRight = facingRight;
        this.model.setFacing(facingRight);
        this.model.setPose(POSE3D.IDLE, 200);
        this.model.position.set(x, 0, 0);
        this.model.rotation.z = 0;
    }

    getAttackHitbox() {
        if (!this.isAttacking() || this.actionPhase !== 'active') return null;
        const f = this.facingRight ? 1 : -1;
        const reach = (this.currentAttack.range + this.range * 0.15);
        return { x: this.x + f * reach * 0.5, range: reach };
    }

    distanceTo(other) { return Math.abs(this.x - other.x); }

    destroy() {
        this.scene.world.remove(this.model);
        this.model.traverse(o => {
            if (o.geometry) o.geometry.dispose();
            if (o.material && !Array.isArray(o.material)) {/* shared, don't dispose */}
        });
    }
}

export class Fight3DScene extends Phaser.Scene {
    constructor() { super('Fight3DScene'); }

    init(data) {
        this.mode = data.mode;
        this.p1Id = data.p1;
        this.p2Id = data.p2;
        this.stageId = data.stage || 'MANIK_MIA';
        this.difficulty = data.difficulty || 1.0;
        this.storyContext = data.storyContext || null;
        this.roundsToWin = this.mode === 'training' ? 99 : 2;
        this.p1Wins = 0;
        this.p2Wins = 0;
        this.round = 1;
        this.matchOver = false;
    }

    create() {
        // Make Phaser canvas transparent so 3D shows through
        this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
        document.getElementById('game-container').classList.add('transparent');

        // 3D world setup
        this.world = getWorld();
        this.world.show();
        this.world.clearScene();
        this.vfx = new VFX3D(this.world);

        // Build stage in 3D
        this.stage3D = new Stage3D(this.stageId);
        this.world.add(this.stage3D);

        // Apply lighting/fog based on stage time
        const stage = STAGES[this.stageId];
        if (stage.time === 'night') {
            this.world.scene.fog = new THREE.Fog(0x000033, 25, 80);
            this.world.ambient.intensity = 0.3;
            this.world.dirLight.intensity = 0.5;
            this.world.dirLight.color.setHex(0x8888ff);
        } else if (stage.time === 'evening') {
            this.world.ambient.intensity = 0.5;
            this.world.dirLight.intensity = 1.0;
            this.world.dirLight.color.setHex(0xffaa66);
        } else {
            this.world.ambient.intensity = 0.6;
            this.world.dirLight.intensity = 1.2;
            this.world.dirLight.color.setHex(0xfff5d6);
        }

        // Build fighters
        const p1Char = CHARACTERS[this.p1Id];
        const p2Char = CHARACTERS[this.p2Id];
        this.p1 = new Fighter3D(this, -6, p1Char, { facingRight: true });
        this.p2 = new Fighter3D(this, 6, p2Char, { facingRight: false, ai: this.mode !== 'vs', aiDifficulty: this.difficulty });
        this.p1.setOpponent(this.p2);
        this.p2.setOpponent(this.p1);

        // Camera follows midpoint — adapts to fighter distance
        this.world.setFollowTargets(this.p1, this.p2);

        this.input1 = new InputManager(this);
        this.p2Keys = this.input.keyboard.addKeys({
            left: 'LEFT', right: 'RIGHT', up: 'UP', down: 'DOWN',
            light: 'NUMPAD_ONE', medium: 'NUMPAD_TWO', heavy: 'NUMPAD_THREE',
            special: 'NUMPAD_FOUR', superMove: 'NUMPAD_FIVE', block: 'NUMPAD_SIX'
        });
        this.touch = new TouchControls(this, this.input1);

        if (this.mode !== 'vs') this.ai2 = new AIController3D(this.p2, this.p1, this.difficulty);

        // Events with VFX
        this.events.on('special-shout', f => {
            try { AudioManager.say(f.character.special.label, { rate: 1.05 }); } catch (e) {}
            this.showShout(f.character.special.label, '#ff8800');
            this.world.triggerShake(0.25, 100);
            // VFX: charge-up burst around fighter + ground impact
            this.vfx.chargeUp(f.x, 4, 0, 0xff8800);
            this.vfx.groundImpact(f.x, 0, 0xff4400, 1.2);
            this.vfx.addAura(f.model, 0xff8800, 800);
        });
        this.events.on('super-shout', f => {
            try { AudioManager.say(f.character.super.label, { rate: 1.0, priority: true }); } catch (e) {}
            this.showShout(f.character.super.label, '#ffd700');
            this.world.triggerShake(0.6, 500);
            this.world.cameraZoomIn(0.6, 1200); // dramatic zoom on super
            this.vfx.lightning(f.x, 0, 0xfff5d6);
            this.vfx.lightning(f.x - 1, 0, 0xffd700);
            this.vfx.lightning(f.x + 1, 0, 0xffaa00);
            this.vfx.addAura(f.model, 0xffd700, 1500);
            this.vfx.groundImpact(f.x, 0, 0xffd700, 2.5);
        });
        this.events.on('hit-landed', (a, v, d) => {
            this.world.triggerShake(0.15, 80);
            a.addCombo();
            this.events.emit('combo-update', a, a.comboCount);
            // VFX: spark burst at victim's chest height
            const intensity = d > 15 ? 1.6 : (d > 8 ? 1.1 : 0.8);
            const color = d > 15 ? 0xff4400 : (d > 8 ? 0xffaa00 : 0xffd700);
            this.vfx.hitSpark(v.x, 4, 0, color, intensity);
            // ground impact for heavy hits
            if (d > 10) this.vfx.groundImpact(v.x, 0, 0xffaa00, 0.8);
            // speed trail along attack direction
            this.vfx.speedTrail(a.x, 4, 0, v.x, 4, 0, 0xffffff);
        });
        this.events.on('block-hit', (defender, attacker) => {
            this.vfx.blockSpark(defender.x, 4, 0);
        });
        this.events.on('ko', (l, w) => {
            this.vfx.koBurst(l.x, 3, 0);
            this.world.triggerShake(0.8, 600);
            this.world.cameraZoomIn(0.5, 2000); // zoom in for KO drama
            this.handleKO(l, w);
        });

        // launch HUD
        this.scene.launch('HUDScene', { fightScene: this });

        // pause / help / mute
        this.input.keyboard.on('keydown-P', () => this.pauseGame());
        this.input.keyboard.on('keydown-ESC', () => this.pauseGame());
        this.input.keyboard.on('keydown-M', () => AudioManager.toggleMute());
        this.input.keyboard.on('keydown-H', () => this.showHelp());

        AudioManager.startBGM(this.stageId);

        AudioManager.preloadTTS([
            p1Char.taunt, p1Char.winQuote, p1Char.loseQuote,
            p1Char.special?.label, p1Char.super?.label,
            p2Char.taunt, p2Char.winQuote, p2Char.loseQuote,
            p2Char.special?.label, p2Char.super?.label,
            'লড়াই!', 'রাউন্ড এক', 'রাউন্ড দুই'
        ]);

        const seenHelp = (() => { try { return localStorage.getItem('rajniti_help_seen') === '1'; } catch (e) { return false; } })();
        if (!seenHelp) {
            try { localStorage.setItem('rajniti_help_seen', '1'); } catch (e) {}
            this.scene.pause();
            this.scene.pause('HUDScene');
            this.scene.launch('ControlsHelpScene', { resumeTarget: 'Fight3DScene' });
            this.events.once('resume', () => {
                this.scene.resume('HUDScene');
                this.startRound();
            });
        } else {
            this.startRound();
        }

        this.events.once('shutdown', () => {
            try {
                AudioManager.stopBGM();
                AudioManager.cancelVoice();
                this.input.keyboard.removeAllListeners();
                this.world.hide();
                document.getElementById('game-container').classList.remove('transparent');
                if (this.vfx) this.vfx.clearAll();
                if (this.stage3D) {
                    this.world.remove(this.stage3D);
                    this.stage3D.dispose();
                }
                if (this.p1) this.p1.destroy();
                if (this.p2) this.p2.destroy();
                // Reset fog so it doesn't stack on next 3D fight
                this.world.scene.fog = null;
            } catch (e) {
                console.warn('shutdown error:', e);
            }
        });
    }

    startRound() {
        this.matchOver = false;
        this.p1.reset(-6, true);
        this.p2.reset(6, false);

        this.events.emit('round-start', this.round);
        const roundLabel = this.round === 1 ? 'রাউন্ড এক' : (this.round === 2 ? 'রাউন্ড দুই' : 'রাউন্ড তিন');
        this.showAnnouncement(`রাউন্ড ${this.round}`, '#ffd700', 1200, () => {
            this.showAnnouncement('লড়াই!', '#ff4444', 600);
            AudioManager.sfx('fight');
            try { AudioManager.say('লড়াই শুরু', { priority: true }); } catch (e) {}
            this.combatLocked = false;
        });
        try { AudioManager.say(roundLabel, { priority: true }); } catch (e) {}
        this.combatLocked = true;
    }

    showAnnouncement(text, color, ms, cb) {
        const t = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, text, {
            fontFamily: 'Anek Bangla, sans-serif', fontSize: '80px',
            color, stroke: '#000', strokeThickness: 8, fontStyle: '800'
        }).setOrigin(0.5).setDepth(100).setScale(0.5);
        this.tweens.add({
            targets: t, scale: 1.2, duration: 200,
            onComplete: () => this.tweens.add({
                targets: t, scale: 1, duration: 100,
                onComplete: () => this.tweens.add({
                    targets: t, alpha: 0, duration: ms - 300,
                    onComplete: () => { t.destroy(); if (cb) cb(); }
                })
            })
        });
    }

    showShout(text, color) {
        const t = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 120, text, {
            fontFamily: 'Anek Bangla, sans-serif', fontSize: '36px',
            color, stroke: '#000', strokeThickness: 5, fontStyle: '800'
        }).setOrigin(0.5).setDepth(80);
        this.tweens.add({
            targets: t, y: GAME_HEIGHT / 2 - 180, alpha: 0, duration: 1200,
            onComplete: () => t.destroy()
        });
    }

    handleKO(loser, winner) {
        if (this.matchOver) return;
        this.matchOver = true;
        this.combatLocked = true;
        if (winner === this.p1) this.p1Wins++;
        else this.p2Wins++;
        this.time.delayedCall(700, () => {
            if (!this.scene.isActive()) return;
            this.showAnnouncement('K.O.!', '#ff0000', 1500);
        });
        this.time.delayedCall(2400, () => {
            if (!this.scene.isActive()) return;
            try { AudioManager.say(winner.character.winQuote, { priority: true }); } catch (e) {}
            if (this.p1Wins >= this.roundsToWin || this.p2Wins >= this.roundsToWin) this.endMatch(winner, loser);
            else { this.round++; this.startRound(); }
        });
    }

    endMatch(winner, loser) {
        AudioManager.stopBGM();
        AudioManager.cancelVoice();
        const isP1Winner = winner === this.p1;
        const data = {
            winnerId: winner.character.id, loserId: loser.character.id,
            mode: this.mode, stageId: this.stageId, storyContext: this.storyContext
        };
        this.scene.stop('HUDScene');
        if (this.mode === 'story' && !isP1Winner) safeStart(this, 'GameOverScene', data);
        else safeStart(this, 'VictoryScene', data);
    }

    pauseGame() {
        if (this.matchOver) return;
        this.scene.pause();
        this.scene.pause('HUDScene');
        this.scene.launch('PauseScene', { fightScene: this });
    }

    showHelp() {
        this.scene.pause();
        this.scene.pause('HUDScene');
        this.scene.launch('ControlsHelpScene', { resumeTarget: 'Fight3DScene' });
        this.events.once('resume', () => this.scene.resume('HUDScene'));
    }

    update(time, delta) {
        const dt = Math.min(delta, 50);

        try {
            if (this.combatLocked) {
                if (this.p1) this.p1.update(dt);
                if (this.p2) this.p2.update(dt);
                if (this.vfx) { this.vfx.update(dt); this.vfx.updateAuras(dt); }
                this.world.render();
                return;
            }

            const i1 = this.input1.poll();
            this.p1.handleInput(i1);

            if (this.mode === 'vs') {
                const k = this.p2Keys;
                this.p2.handleInput({
                    left: k.left.isDown, right: k.right.isDown, up: k.up.isDown, down: k.down.isDown,
                    light: k.light.isDown, medium: k.medium.isDown, heavy: k.heavy.isDown,
                    special: k.special.isDown, superMove: k.superMove.isDown, block: k.block.isDown
                });
            } else if (this.ai2) {
                this.p2.handleInput(this.ai2.update(dt));
            }

            this.p1.update(dt);
            this.p2.update(dt);
            this.checkHitboxes();

            if (this.vfx) { this.vfx.update(dt); this.vfx.updateAuras(dt); }
            if (this.stage3D) this.stage3D.update(dt);
            this.world.render();
        } catch (e) {
            console.warn('Fight3D update error (recovered):', e);
        }
    }

    checkHitboxes() {
        for (const [a, b] of [[this.p1, this.p2], [this.p2, this.p1]]) {
            if (!a.isAttacking()) continue;
            if (a.hasHitThisAttack) continue;
            if (a.actionPhase !== 'active') continue;
            const atk = a.getAttackHitbox();
            if (!atk) continue;
            const dist = a.distanceTo(b);
            if (dist <= atk.range && Math.abs(a.y - b.y) < 3) {
                a.hasHitThisAttack = true;
                const dir = b.x > a.x ? 1 : -1;
                const dmg = Math.floor(a.currentAttack.damage * a.power);
                const isBlocked = b.action === 'block' &&
                    ((b.facingRight && dir < 0) || (!b.facingRight && dir > 0));
                b.receiveHit(dmg, dir, a.currentAttack.knockback, a.currentAttack.hitstun, a, isBlocked);
            }
        }
    }
}

// Lightweight 3D AI — same logic as 2D AIController, distance-based
class AIController3D {
    constructor(fighter, opp, difficulty = 1.0) {
        this.fighter = fighter; this.opp = opp; this.difficulty = difficulty;
        this.thinkTimer = 0; this.action = 'neutral'; this.actionTimer = 0;
    }
    update(dt) {
        const f = this.fighter, o = this.opp;
        if (f.action === 'ko' || o.action === 'ko') {
            return this.input(false, false, false, false, false, false, false, false, false, false);
        }
        this.thinkTimer -= dt; this.actionTimer -= dt;
        if (this.thinkTimer <= 0) {
            this.thinkTimer = Math.max(80, 280 - this.difficulty * 100);
            this.decide();
        }
        const dx = o.x - f.x; const absDx = Math.abs(dx); const dir = dx > 0 ? 1 : -1;
        const inRange = absDx < 3.5; const farRange = absDx < 7;
        let l=false,r=false,u=false,d=false,li=false,me=false,he=false,sp=false,sup=false,bl=false;
        switch (this.action) {
            case 'approach': if (dir > 0) r = true; else l = true; if (this.actionTimer <= 0) this.action = 'neutral'; break;
            case 'retreat': if (dir > 0) l = true; else r = true; if (this.actionTimer <= 0) this.action = 'neutral'; break;
            case 'jump_in': u = true; if (dir > 0) r = true; else l = true; this.action = 'aerial'; this.actionTimer = 400; break;
            case 'aerial': if (!f.onGround) { if (dir > 0) r = true; else l = true; if (inRange) me = true; } else this.action = 'neutral'; break;
            case 'attack_light': if (inRange) li = true; this.action = 'recover'; this.actionTimer = 240; break;
            case 'attack_medium': if (inRange) me = true; this.action = 'recover'; this.actionTimer = 360; break;
            case 'attack_heavy': if (inRange) he = true; this.action = 'recover'; this.actionTimer = 540; break;
            case 'attack_special': if (farRange && f.energy >= 25) sp = true; this.action = 'recover'; this.actionTimer = 600; break;
            case 'attack_super': if (farRange && f.energy >= 100) sup = true; this.action = 'recover'; this.actionTimer = 800; break;
            case 'block': bl = true; if (this.actionTimer <= 0) this.action = 'neutral'; break;
            case 'recover': if (this.actionTimer <= 0) this.action = 'neutral'; break;
        }
        return this.input(l, r, u, d, li, me, he, sp, sup, bl);
    }
    decide() {
        const f = this.fighter, o = this.opp;
        const absDx = Math.abs(o.x - f.x);
        const inRange = absDx < 3.5; const farRange = absDx < 8;
        const lowHp = f.hp / f.maxHp < 0.3; const oppLow = o.hp / o.maxHp < 0.3;
        const aggr = this.difficulty;
        if (o.isAttacking() && o.actionPhase !== 'recovery' && Math.random() < 0.3 + aggr * 0.3 && inRange) {
            this.action = 'block'; this.actionTimer = 280; return;
        }
        if (f.energy >= 100 && (oppLow || Math.random() < 0.2 * aggr) && farRange) { this.action = 'attack_super'; return; }
        if (f.energy >= 25 && Math.random() < 0.18 * aggr && farRange) { this.action = 'attack_special'; return; }
        if (inRange) {
            const r = Math.random();
            if (r < 0.5) this.action = 'attack_light';
            else if (r < 0.8) this.action = 'attack_medium';
            else this.action = 'attack_heavy';
            return;
        }
        if (farRange) {
            if (Math.random() < 0.15 * aggr) { this.action = 'jump_in'; return; }
            this.action = 'approach'; this.actionTimer = 280 + Math.random() * 200; return;
        }
        if (lowHp && Math.random() < 0.4) { this.action = 'retreat'; this.actionTimer = 200; }
        else { this.action = 'approach'; this.actionTimer = 380; }
    }
    input(left, right, up, down, light, medium, heavy, special, superMove, block) {
        return { left, right, up, down, light, medium, heavy, special, superMove, block };
    }
}

