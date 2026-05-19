// Simple finite-state AI for story mode opponents.
// Difficulty 0..2 affects reaction time, aggression, super usage.

export class AIController {
    constructor(fighter, opponent, difficulty = 1.0) {
        this.fighter = fighter;
        this.opponent = opponent;
        this.difficulty = difficulty;
        this.thinkTimer = 0;
        this.action = 'neutral';
        this.actionTimer = 0;
        this.lastDecision = '';
    }

    update(dt) {
        const f = this.fighter;
        const o = this.opponent;
        if (f.action === 'ko' || o.action === 'ko') {
            return this.input(false, false, false, false, false, false, false, false, false, false);
        }

        this.thinkTimer -= dt;
        this.actionTimer -= dt;

        // reaction time scales with difficulty
        if (this.thinkTimer <= 0) {
            this.thinkTimer = Math.max(80, 280 - this.difficulty * 100);
            this.decide();
        }

        const dx = o.x - f.x;
        const absDx = Math.abs(dx);
        const dir = dx > 0 ? 1 : -1;
        const inRange = absDx < 110;
        const farRange = absDx < 240;

        let left = false, right = false, up = false, down = false;
        let light = false, medium = false, heavy = false, special = false, superMove = false, block = false;

        switch (this.action) {
            case 'approach':
                if (dir > 0) right = true; else left = true;
                if (this.actionTimer <= 0) this.action = 'neutral';
                break;
            case 'retreat':
                if (dir > 0) left = true; else right = true;
                if (this.actionTimer <= 0) this.action = 'neutral';
                break;
            case 'jump_in':
                up = true;
                if (dir > 0) right = true; else left = true;
                this.action = 'aerial';
                this.actionTimer = 400;
                break;
            case 'aerial':
                if (!f.onGround) {
                    if (dir > 0) right = true; else left = true;
                    if (inRange) medium = true;
                } else {
                    this.action = 'neutral';
                }
                break;
            case 'attack_light':
                if (inRange) light = true;
                this.action = 'recover';
                this.actionTimer = 240;
                break;
            case 'attack_medium':
                if (inRange) medium = true;
                this.action = 'recover';
                this.actionTimer = 360;
                break;
            case 'attack_heavy':
                if (inRange) heavy = true;
                this.action = 'recover';
                this.actionTimer = 540;
                break;
            case 'attack_special':
                if (farRange && f.energy >= 25) special = true;
                this.action = 'recover';
                this.actionTimer = 600;
                break;
            case 'attack_super':
                if (farRange && f.energy >= 100) superMove = true;
                this.action = 'recover';
                this.actionTimer = 800;
                break;
            case 'block':
                block = true;
                if (this.actionTimer <= 0) this.action = 'neutral';
                break;
            case 'recover':
                if (this.actionTimer <= 0) this.action = 'neutral';
                break;
            default: break;
        }

        return this.input(left, right, up, down, light, medium, heavy, special, superMove, block);
    }

    decide() {
        const f = this.fighter;
        const o = this.opponent;
        const absDx = Math.abs(o.x - f.x);
        const inRange = absDx < 110;
        const farRange = absDx < 280;
        const lowHp = f.hp / f.maxHp < 0.3;
        const oppLowHp = o.hp / o.maxHp < 0.3;
        const aggressive = this.difficulty;

        // block opponent's incoming attack with chance based on difficulty
        if (o.isAttacking() && o.actionPhase !== 'recovery' && Math.random() < 0.3 + this.difficulty * 0.3 && inRange) {
            this.action = 'block';
            this.actionTimer = 280;
            return;
        }

        // super finish
        if (f.energy >= 100 && (oppLowHp || Math.random() < 0.2 * aggressive)) {
            if (farRange) { this.action = 'attack_super'; return; }
        }

        // special when energy available
        if (f.energy >= 25 && Math.random() < 0.18 * aggressive) {
            if (farRange) { this.action = 'attack_special'; return; }
        }

        if (inRange) {
            const r = Math.random();
            if (r < 0.5) this.action = 'attack_light';
            else if (r < 0.8) this.action = 'attack_medium';
            else this.action = 'attack_heavy';
            return;
        }

        if (farRange) {
            if (Math.random() < 0.15 * aggressive) {
                this.action = 'jump_in';
                return;
            }
            this.action = 'approach';
            this.actionTimer = 280 + Math.random() * 200;
            return;
        }

        // far away - approach mostly, sometimes retreat
        if (lowHp && Math.random() < 0.4) {
            this.action = 'retreat';
            this.actionTimer = 200;
        } else {
            this.action = 'approach';
            this.actionTimer = 380;
        }
    }

    input(left, right, up, down, light, medium, heavy, special, superMove, block) {
        return { left, right, up, down, light, medium, heavy, special, superMove, block };
    }
}
