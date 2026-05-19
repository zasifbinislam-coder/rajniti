import { FighterSprite, POSE } from '../utils/SpriteFactory.js';
import { AudioManager } from '../audio/AudioManager.js';
import { FLOOR_Y } from '../utils/StageRenderer.js';
import { GAME_WIDTH } from '../constants.js';

export const ACTION = {
    IDLE: 'idle',
    WALK: 'walk',
    JUMP: 'jump',
    CROUCH: 'crouch',
    BLOCK: 'block',
    LIGHT: 'light',
    MEDIUM: 'medium',
    HEAVY: 'heavy',
    SPECIAL: 'special',
    SUPER: 'super',
    HURT: 'hurt',
    KO: 'ko'
};

const ATTACK_DATA = {
    light:   { startup: 60, active: 80, recovery: 140, damage: 4,  range: 70,  hitstun: 200, knockback: 120, energy: 4 },
    medium:  { startup: 110, active: 100, recovery: 200, damage: 7, range: 78, hitstun: 280, knockback: 200, energy: 6 },
    heavy:   { startup: 200, active: 120, recovery: 320, damage: 12, range: 88, hitstun: 360, knockback: 360, energy: 10 },
    special: { startup: 180, active: 140, recovery: 380, damage: 16, range: 130, hitstun: 420, knockback: 420, energy: -25 },
    super:   { startup: 300, active: 220, recovery: 500, damage: 28, range: 200, hitstun: 700, knockback: 600, energy: -100 }
};

const MOVE_SPEED = 240;
const JUMP_VEL = -780;
const MAX_HP = 100;
const MAX_ENERGY = 100;

export class Fighter {
    constructor(scene, x, y, character, opts = {}) {
        this.scene = scene;
        this.character = character;
        this.facingRight = opts.facingRight ?? true;
        this.controlledByAI = opts.ai ?? false;
        this.aiDifficulty = opts.aiDifficulty ?? 1.0;
        this.isPlayer1 = opts.isPlayer1 ?? false;

        // stats
        const s = character.stats;
        this.maxHp = MAX_HP + (s.health - 5) * 8;
        this.hp = this.maxHp;
        this.energy = 0;
        this.maxEnergy = MAX_ENERGY;
        this.power = 0.6 + s.power * 0.08;
        this.speedMul = 0.7 + s.speed * 0.07;
        this.techMul = 0.7 + s.technique * 0.06;
        this.range = s.range;

        // physics-friendly body
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;
        this.width = 70;
        this.height = 130;

        this.action = ACTION.IDLE;
        this.actionTimer = 0;
        this.actionPhase = 'idle'; // 'startup' | 'active' | 'recovery'
        this.currentAttack = null;
        this.attackHitFrames = 0;
        this.hasHitThisAttack = false;
        this.hurtTimer = 0;
        this.blockStun = 0;
        this.invuln = 0;

        // combo
        this.comboCount = 0;
        this.comboTimer = 0;

        // sprite
        this.sprite = new FighterSprite(scene, x, y, character, this.facingRight);
        this.sprite.setDepth(10);

        // hitbox debug rectangle (invisible normally)
        this.debugBox = null;

        this.opponent = null;
    }

    setOpponent(other) {
        this.opponent = other;
    }

    isBusy() {
        return [ACTION.LIGHT, ACTION.MEDIUM, ACTION.HEAVY, ACTION.SPECIAL, ACTION.SUPER, ACTION.HURT, ACTION.KO].includes(this.action);
    }

    isAttacking() {
        return [ACTION.LIGHT, ACTION.MEDIUM, ACTION.HEAVY, ACTION.SPECIAL, ACTION.SUPER].includes(this.action);
    }

    canAct() {
        return !this.isBusy() && this.action !== ACTION.KO;
    }

    canMove() {
        return this.canAct() || this.action === ACTION.IDLE || this.action === ACTION.WALK || this.action === ACTION.JUMP;
    }

    handleInput(input) {
        if (this.action === ACTION.KO) return;
        if (this.hurtTimer > 0) return;

        const { left, right, up, down, light, medium, heavy, special, superMove, block } = input;

        // facing flip towards opponent (auto)
        if (this.opponent && this.onGround && !this.isAttacking()) {
            const shouldFaceRight = this.opponent.x > this.x;
            if (shouldFaceRight !== this.facingRight) {
                this.facingRight = shouldFaceRight;
                this.sprite.setFacing(shouldFaceRight);
            }
        }

        if (this.isBusy()) return;

        // Block
        if (block) {
            this.action = ACTION.BLOCK;
            this.sprite.setPose(POSE.BLOCK, 100);
            return;
        }

        // Super move
        if (superMove && this.energy >= 100 && this.onGround) {
            this.startAttack('super');
            return;
        }
        if (special && this.energy >= 25 && this.onGround) {
            this.startAttack('special');
            return;
        }
        if (heavy && this.onGround) { this.startAttack('heavy'); return; }
        if (medium && this.onGround) { this.startAttack('medium'); return; }
        if (light) { this.startAttack('light'); return; }

        // movement
        if (up && this.onGround) {
            this.vy = JUMP_VEL;
            this.onGround = false;
            this.action = ACTION.JUMP;
            this.sprite.setPose(POSE.JUMP, 9999);
            AudioManager.sfx('jump');
        }

        if (down && this.onGround) {
            this.action = ACTION.CROUCH;
            this.sprite.setPose(POSE.CROUCH, 100);
            this.vx = 0;
            return;
        }

        if (left) {
            this.vx = -MOVE_SPEED * this.speedMul;
            if (this.onGround) {
                this.action = ACTION.WALK;
                this.sprite.setPose(POSE.WALK, 100);
            }
        } else if (right) {
            this.vx = MOVE_SPEED * this.speedMul;
            if (this.onGround) {
                this.action = ACTION.WALK;
                this.sprite.setPose(POSE.WALK, 100);
            }
        } else {
            this.vx = 0;
            if (this.onGround && !this.isBusy()) {
                this.action = ACTION.IDLE;
                this.sprite.setPose(POSE.IDLE, 100);
            }
        }
    }

    startAttack(kind) {
        const data = ATTACK_DATA[kind];
        if (!data) return;
        if (kind === 'special' && this.energy < 25) return;
        if (kind === 'super' && this.energy < 100) return;

        this.action = ({
            light: ACTION.LIGHT, medium: ACTION.MEDIUM, heavy: ACTION.HEAVY,
            special: ACTION.SPECIAL, super: ACTION.SUPER
        })[kind];
        this.currentAttack = { kind, ...data };
        this.actionTimer = data.startup;
        this.actionPhase = 'startup';
        this.hasHitThisAttack = false;
        this.vx = 0;

        const poseMap = { light: POSE.PUNCH, medium: POSE.KICK, heavy: POSE.HEAVY, special: POSE.SPECIAL, super: POSE.SUPER };
        this.sprite.setPose(poseMap[kind], data.startup + data.active + data.recovery);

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
        this.vy = -200;
        this.onGround = false;
        this.hurtTimer = hitstun;
        this.action = ACTION.HURT;
        this.sprite.setPose(POSE.HURT, hitstun);
        this.sprite.flash(0xff4444, 200);
        AudioManager.sfx('hit');
        this.scene.events.emit('hit-landed', attacker, this, damage);
        if (this.hp <= 0) {
            this.hp = 0;
            this.action = ACTION.KO;
            this.sprite.setPose(POSE.KO, 99999);
            AudioManager.sfx('ko');
            this.scene.events.emit('ko', this, attacker);
        }
        return true;
    }

    getAttackHitbox() {
        if (!this.isAttacking() || this.actionPhase !== 'active') return null;
        const f = this.facingRight ? 1 : -1;
        const reach = (this.currentAttack.range + this.range * 4);
        return {
            x: this.x + f * (10 + reach / 2),
            y: this.y - 50,
            w: reach,
            h: 60
        };
    }

    getBodyHitbox() {
        return {
            x: this.x,
            y: this.y - 60,
            w: 50,
            h: 110
        };
    }

    update(dt) {
        // timers
        if (this.hurtTimer > 0) {
            this.hurtTimer -= dt;
            if (this.hurtTimer <= 0 && this.action === ACTION.HURT) {
                this.action = ACTION.IDLE;
                this.sprite.setPose(POSE.IDLE);
            }
        }
        if (this.blockStun > 0) this.blockStun -= dt;
        if (this.invuln > 0) this.invuln -= dt;

        if (this.comboTimer > 0) {
            this.comboTimer -= dt;
            if (this.comboTimer <= 0) this.comboCount = 0;
        }

        // attack state machine
        if (this.isAttacking()) {
            this.actionTimer -= dt;
            const a = this.currentAttack;
            if (this.actionPhase === 'startup' && this.actionTimer <= 0) {
                this.actionPhase = 'active';
                this.actionTimer = a.active;
            } else if (this.actionPhase === 'active' && this.actionTimer <= 0) {
                this.actionPhase = 'recovery';
                this.actionTimer = a.recovery;
            } else if (this.actionPhase === 'recovery' && this.actionTimer <= 0) {
                this.action = ACTION.IDLE;
                this.actionPhase = 'idle';
                this.currentAttack = null;
                this.hasHitThisAttack = false;
                this.sprite.setPose(POSE.IDLE);
            }
        }

        // physics
        const dts = dt / 1000;
        this.vy += 1800 * dts;
        this.x += this.vx * dts;
        this.y += this.vy * dts;

        // floor
        if (this.y >= FLOOR_Y) {
            this.y = FLOOR_Y;
            this.vy = 0;
            if (!this.onGround) {
                this.onGround = true;
                if (this.action === ACTION.JUMP) {
                    this.action = ACTION.IDLE;
                    this.sprite.setPose(POSE.IDLE);
                }
            }
        } else {
            this.onGround = false;
        }

        // bounds
        const margin = 30;
        this.x = Phaser.Math.Clamp(this.x, margin, GAME_WIDTH - margin);

        // air friction-ish
        if (!this.onGround) {
            this.vx *= 0.99;
        } else if (this.action !== ACTION.WALK && !this.isAttacking()) {
            this.vx *= 0.6;
        }

        // sprite update
        this.sprite.x = this.x;
        this.sprite.y = this.y - 70;
        this.sprite.update(dt, this.vx, this.vy, this.onGround);
    }

    addCombo() {
        this.comboCount++;
        this.comboTimer = 1500;
    }

    healPercent(p) {
        this.hp = Math.min(this.maxHp, this.hp + this.maxHp * p);
    }

    reset(x, y, facingRight) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;
        this.hp = this.maxHp;
        this.energy = 0;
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
        this.facingRight = facingRight;
        this.sprite.setFacing(facingRight);
        this.sprite.setPose(POSE.IDLE, 200);
        this.sprite.alpha = 1;
        this.sprite.rotation = 0;
    }

    destroy() {
        this.sprite.destroy();
    }
}
