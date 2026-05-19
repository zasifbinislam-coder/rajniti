import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { Fighter } from '../entities/Fighter.js';
import { AIController } from '../entities/AIController.js';
import { InputManager } from '../controls/InputManager.js';
import { TouchControls } from '../controls/TouchControls.js';
import { StageRenderer, FLOOR_Y } from '../utils/StageRenderer.js';
import { CHARACTERS } from '../data/characters.js';
import { STAGES } from '../data/stages.js';
import { AudioManager } from '../audio/AudioManager.js';
import { safeStart } from '../utils/SceneHelper.js';

export class FightScene extends Phaser.Scene {
    constructor() { super('FightScene'); }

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
        const stage = STAGES[this.stageId];
        this.stageRenderer = new StageRenderer(this, stage);

        // particles container
        this.fxLayer = this.add.container(0, 0).setDepth(40);

        // fighters
        const p1Char = CHARACTERS[this.p1Id];
        const p2Char = CHARACTERS[this.p2Id];

        this.p1 = new Fighter(this, GAME_WIDTH / 2 - 220, FLOOR_Y, p1Char, {
            facingRight: true, isPlayer1: true
        });
        this.p2 = new Fighter(this, GAME_WIDTH / 2 + 220, FLOOR_Y, p2Char, {
            facingRight: false, ai: this.mode !== 'vs', aiDifficulty: this.difficulty
        });
        this.p1.setOpponent(this.p2);
        this.p2.setOpponent(this.p1);
        this.p1.sprite.nameTag.setVisible(true);
        this.p2.sprite.nameTag.setVisible(true);

        // input
        this.input1 = new InputManager(this);
        // P2 manual controls (only used in vs mode)
        this.p2Keys = this.input.keyboard.addKeys({
            left: 'LEFT', right: 'RIGHT', up: 'UP', down: 'DOWN',
            light: 'NUMPAD_ONE', medium: 'NUMPAD_TWO', heavy: 'NUMPAD_THREE',
            special: 'NUMPAD_FOUR', superMove: 'NUMPAD_FIVE', block: 'NUMPAD_SIX'
        });

        this.touch = new TouchControls(this, this.input1);

        // AI for p2
        if (this.mode !== 'vs') {
            this.ai2 = new AIController(this.p2, this.p1, this.difficulty);
        }

        // listen for hits and special shouts
        this.events.on('special-shout', f => {
            try { AudioManager.say(f.character.special.label, { rate: 1.05 }); } catch (e) {}
            this.showShout(f, f.character.special.label, '#ff8800');
            this.flashScreen(0xff4400, 80);
        });
        this.events.on('super-shout', f => {
            // Keep utterance short to avoid TTS engine hang
            try { AudioManager.say(f.character.super.label, { rate: 1.0, priority: true }); } catch (e) {}
            this.showShout(f, f.character.super.label, '#ffd700');
            this.flashScreen(0xffd700, 200);
            this.cameras.main.shake(400, 0.02);
        });
        this.events.on('hit-landed', (attacker, victim, dmg) => {
            this.spawnHitFx(victim.x, victim.y - 70, dmg);
            this.cameras.main.shake(60, 0.005);
            attacker.addCombo();
            this.events.emit('combo-update', attacker, attacker.comboCount);
        });
        this.events.on('block-hit', (defender, attacker) => {
            this.spawnBlockFx(defender.x, defender.y - 70);
        });
        this.events.on('ko', (loser, winner) => this.handleKO(loser, winner));

        // launch HUD
        this.scene.launch('HUDScene', { fightScene: this });

        // pause
        this.input.keyboard.on('keydown-P', () => this.pauseGame());
        this.input.keyboard.on('keydown-ESC', () => this.pauseGame());
        this.input.keyboard.on('keydown-M', () => AudioManager.toggleMute());
        this.input.keyboard.on('keydown-H', () => this.showHelp());

        AudioManager.startBGM(this.stageId);

        // Preload Bangla audio for both fighters' dialogues for instant playback.
        AudioManager.preloadTTS([
            p1Char.taunt, p1Char.winQuote, p1Char.loseQuote,
            p1Char.special?.label, p1Char.super?.label,
            p2Char.taunt, p2Char.winQuote, p2Char.loseQuote,
            p2Char.special?.label, p2Char.super?.label,
            'লড়াই!', 'রাউন্ড ১', 'রাউন্ড ২', 'রাউন্ড ৩'
        ]);

        // Show controls help popup on first fight only
        const seenHelp = (() => { try { return localStorage.getItem('rajniti_help_seen') === '1'; } catch (e) { return false; } })();
        if (!seenHelp) {
            try { localStorage.setItem('rajniti_help_seen', '1'); } catch (e) {}
            this.scene.pause();
            this.scene.pause('HUDScene');
            this.scene.launch('ControlsHelpScene', { resumeTarget: 'FightScene' });
            this.events.once('resume', () => {
                this.scene.resume('HUDScene');
                this.startRound();
            });
        } else {
            this.startRound();
        }

        this.events.once('shutdown', () => {
            AudioManager.stopBGM();
            AudioManager.cancelVoice();
            this.input.keyboard.removeAllListeners();
        });
    }

    showHelp() {
        this.scene.pause();
        this.scene.pause('HUDScene');
        this.scene.launch('ControlsHelpScene', { resumeTarget: 'FightScene' });
        this.events.once('resume', () => this.scene.resume('HUDScene'));
    }

    startRound() {
        this.matchOver = false;
        this.p1.reset(GAME_WIDTH / 2 - 220, FLOOR_Y, true);
        this.p2.reset(GAME_WIDTH / 2 + 220, FLOOR_Y, false);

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
            fontFamily: 'Hind Siliguri, sans-serif', fontSize: '80px',
            color: color, stroke: '#000', strokeThickness: 8
        }).setOrigin(0.5).setDepth(100).setScale(0.5);

        this.tweens.add({
            targets: t, scale: 1.2, duration: 200, yoyo: false,
            onComplete: () => {
                this.tweens.add({
                    targets: t, scale: 1, duration: 100,
                    onComplete: () => {
                        this.tweens.add({
                            targets: t, alpha: 0, duration: ms - 300,
                            onComplete: () => { t.destroy(); if (cb) cb(); }
                        });
                    }
                });
            }
        });
    }

    showShout(fighter, text, color) {
        const t = this.add.text(fighter.x, fighter.y - 180, text, {
            fontFamily: 'Hind Siliguri, sans-serif', fontSize: '24px',
            color: color, stroke: '#000', strokeThickness: 4,
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(80);

        this.tweens.add({
            targets: t, y: fighter.y - 220, alpha: 0, duration: 1200,
            onComplete: () => t.destroy()
        });
    }

    spawnHitFx(x, y, damage) {
        // damage number
        const txt = this.add.text(x + (Math.random() - 0.5) * 40, y, String(Math.floor(damage)), {
            fontFamily: 'Press Start 2P, monospace', fontSize: '24px', color: '#ff4444',
            stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5).setDepth(80);
        this.tweens.add({
            targets: txt, y: y - 80, alpha: 0, scale: 1.4, duration: 800,
            onComplete: () => txt.destroy()
        });

        // impact burst
        const burst = this.add.graphics().setDepth(70);
        burst.fillStyle(0xffd700, 1);
        burst.fillCircle(x, y, 18);
        burst.fillStyle(0xff4400, 1);
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            burst.fillCircle(x + Math.cos(a) * 30, y + Math.sin(a) * 30, 6);
        }
        this.tweens.add({
            targets: burst, alpha: 0, scale: 1.6, duration: 240,
            onComplete: () => burst.destroy()
        });
    }

    spawnBlockFx(x, y) {
        const g = this.add.graphics().setDepth(70);
        g.lineStyle(4, 0x88ccff, 1);
        g.strokeCircle(x, y, 24);
        this.tweens.add({
            targets: g, alpha: 0, scale: 2, duration: 240,
            onComplete: () => g.destroy()
        });
    }

    flashScreen(color, ms) {
        const overlay = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, color, 0.5)
            .setOrigin(0, 0).setDepth(99);
        this.tweens.add({ targets: overlay, alpha: 0, duration: ms, onComplete: () => overlay.destroy() });
    }

    handleKO(loser, winner) {
        if (this.matchOver) return;
        this.matchOver = true;
        this.combatLocked = true;

        if (winner === this.p1) this.p1Wins++;
        else this.p2Wins++;

        // KO announcement
        this.time.delayedCall(700, () => {
            if (!this.scene || !this.scene.isActive()) return;
            this.showAnnouncement('K.O.!', '#ff0000', 1500);
        });

        this.time.delayedCall(2400, () => {
            if (!this.scene || !this.scene.isActive()) return;
            try { AudioManager.say(winner.character.winQuote, { priority: true }); } catch (e) {}
            if (this.p1Wins >= this.roundsToWin || this.p2Wins >= this.roundsToWin) {
                this.endMatch(winner, loser);
            } else {
                this.round++;
                this.startRound();
            }
        });
    }

    endMatch(winner, loser) {
        AudioManager.stopBGM();
        AudioManager.cancelVoice();
        const isP1Winner = winner === this.p1;
        const sceneData = {
            winnerId: winner.character.id,
            loserId: loser.character.id,
            mode: this.mode,
            stageId: this.stageId,
            storyContext: this.storyContext,
            p1Wins: this.p1Wins,
            p2Wins: this.p2Wins
        };
        this.scene.stop('HUDScene');
        if (this.mode === 'story' && !isP1Winner) {
            safeStart(this, 'GameOverScene', sceneData);
        } else {
            safeStart(this, 'VictoryScene', sceneData);
        }
    }

    pauseGame() {
        if (this.matchOver) return;
        this.scene.pause();
        this.scene.pause('HUDScene');
        this.scene.launch('PauseScene', { fightScene: this });
    }

    update(time, delta) {
        // Cap delta — if browser tab was throttled and resumed, we get huge dt.
        const dt = Math.min(delta, 50);
        if (this.stageRenderer) this.stageRenderer.update(dt);

        if (this.matchOver) {
            this.p1.update(dt);
            this.p2.update(dt);
            return;
        }

        if (this.combatLocked) {
            this.p1.update(dt);
            this.p2.update(dt);
            return;
        }

        // P1 input
        const i1 = this.input1.poll();
        this.p1.handleInput(i1);

        // P2 input
        if (this.mode === 'vs') {
            const k = this.p2Keys;
            this.p2.handleInput({
                left: k.left.isDown, right: k.right.isDown, up: k.up.isDown, down: k.down.isDown,
                light: k.light.isDown, medium: k.medium.isDown, heavy: k.heavy.isDown,
                special: k.special.isDown, superMove: k.superMove.isDown, block: k.block.isDown
            });
        } else if (this.ai2) {
            const aiInput = this.ai2.update(dt);
            this.p2.handleInput(aiInput);
        }

        this.p1.update(dt);
        this.p2.update(dt);

        this.checkHitboxes();
    }

    checkHitboxes() {
        for (const [a, b] of [[this.p1, this.p2], [this.p2, this.p1]]) {
            if (!a.isAttacking()) continue;
            if (a.hasHitThisAttack) continue;
            if (a.actionPhase !== 'active') continue;
            const atk = a.getAttackHitbox();
            const body = b.getBodyHitbox();
            if (!atk || !body) continue;
            if (this.rectOverlap(atk, body)) {
                a.hasHitThisAttack = true;
                const dir = b.x > a.x ? 1 : -1;
                const damage = Math.floor(a.currentAttack.damage * a.power);
                const isBlocked = b.action === 'block' &&
                    ((b.facingRight && dir < 0) || (!b.facingRight && dir > 0));
                b.receiveHit(damage, dir, a.currentAttack.knockback, a.currentAttack.hitstun, a, isBlocked);
            }
        }
    }

    rectOverlap(a, b) {
        return Math.abs(a.x - b.x) < (a.w + b.w) / 2 &&
               Math.abs(a.y - b.y) < (a.h + b.h) / 2;
    }
}
