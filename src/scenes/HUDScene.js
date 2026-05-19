import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { PARTIES } from '../data/parties.js';
import { FONT_DISPLAY, FONT_BODY, FONT_PIXEL } from '../utils/SceneHelper.js';

export class HUDScene extends Phaser.Scene {
    constructor() { super('HUDScene'); }

    init(data) { this.fightScene = data.fightScene; }

    create() {
        const fs = this.fightScene;
        const p1 = fs.p1;
        const p2 = fs.p2;
        const p1Party = PARTIES[p1.character.party];
        const p2Party = PARTIES[p2.character.party];

        // top bar BG
        const topBar = this.add.graphics();
        topBar.fillStyle(0x000000, 0.55);
        topBar.fillRect(0, 0, GAME_WIDTH, 130);
        topBar.lineStyle(2, 0xffd700, 0.4);
        topBar.lineBetween(0, 130, GAME_WIDTH, 130);

        // P1 health frame
        const p1HpFrame = this.add.graphics();
        p1HpFrame.fillStyle(0x000000, 0.8);
        p1HpFrame.fillRoundedRect(20, 20, 480, 36, 8);
        p1HpFrame.lineStyle(3, p1Party.accent, 1);
        p1HpFrame.strokeRoundedRect(20, 20, 480, 36, 8);
        // diagonal slash for style
        p1HpFrame.lineStyle(2, 0xffffff, 0.2);
        p1HpFrame.lineBetween(490, 24, 480, 52);

        this.p1HealthFill = this.add.graphics();
        this.p1Name = this.add.text(28, 60, p1.character.name + '  •  ' + p1Party.shortName, {
            fontFamily: FONT_DISPLAY, fontSize: '20px', color: '#ffffff',
            stroke: '#000', strokeThickness: 3, fontStyle: '700'
        });

        // P2 health frame mirrored
        const p2HpFrame = this.add.graphics();
        p2HpFrame.fillStyle(0x000000, 0.8);
        p2HpFrame.fillRoundedRect(GAME_WIDTH - 500, 20, 480, 36, 8);
        p2HpFrame.lineStyle(3, p2Party.accent, 1);
        p2HpFrame.strokeRoundedRect(GAME_WIDTH - 500, 20, 480, 36, 8);
        p2HpFrame.lineStyle(2, 0xffffff, 0.2);
        p2HpFrame.lineBetween(GAME_WIDTH - 490, 24, GAME_WIDTH - 480, 52);

        this.p2HealthFill = this.add.graphics();
        this.p2Name = this.add.text(GAME_WIDTH - 28, 60, p1Party.shortName ? p2.character.name + '  •  ' + p2Party.shortName : p2.character.name, {
            fontFamily: FONT_DISPLAY, fontSize: '20px', color: '#ffffff',
            stroke: '#000', strokeThickness: 3, fontStyle: '700'
        }).setOrigin(1, 0);

        // energy bars
        const eg1 = this.add.graphics();
        eg1.fillStyle(0x000000, 0.7);
        eg1.fillRoundedRect(20, 92, 240, 14, 4);
        eg1.lineStyle(1, 0xffd700, 0.6);
        eg1.strokeRoundedRect(20, 92, 240, 14, 4);

        const eg2 = this.add.graphics();
        eg2.fillStyle(0x000000, 0.7);
        eg2.fillRoundedRect(GAME_WIDTH - 260, 92, 240, 14, 4);
        eg2.lineStyle(1, 0xffd700, 0.6);
        eg2.strokeRoundedRect(GAME_WIDTH - 260, 92, 240, 14, 4);

        this.p1EnergyFill = this.add.graphics();
        this.p2EnergyFill = this.add.graphics();

        this.add.text(20, 110, 'ENERGY', {
            fontFamily: FONT_PIXEL, fontSize: '8px', color: '#ffd700'
        });
        this.add.text(GAME_WIDTH - 20, 110, 'ENERGY', {
            fontFamily: FONT_PIXEL, fontSize: '8px', color: '#ffd700'
        }).setOrigin(1, 0);

        // round indicators
        this.roundDots = [
            this.add.circle(370, 88, 9, 0x444444).setStrokeStyle(2, 0xffd700),
            this.add.circle(395, 88, 9, 0x444444).setStrokeStyle(2, 0xffd700),
            this.add.circle(GAME_WIDTH - 395, 88, 9, 0x444444).setStrokeStyle(2, 0xffd700),
            this.add.circle(GAME_WIDTH - 370, 88, 9, 0x444444).setStrokeStyle(2, 0xffd700)
        ];

        // round timer (centered)
        const timerBg = this.add.graphics();
        timerBg.fillStyle(0x000000, 0.7);
        timerBg.fillCircle(GAME_WIDTH / 2, 44, 32);
        timerBg.lineStyle(3, 0xffd700, 1);
        timerBg.strokeCircle(GAME_WIDTH / 2, 44, 32);

        this.roundTime = 99;
        this.roundTimerTxt = this.add.text(GAME_WIDTH / 2, 44, '99', {
            fontFamily: FONT_PIXEL, fontSize: '24px', color: '#ffd700',
            stroke: '#000', strokeThickness: 3
        }).setOrigin(0.5);

        this.timerEvent = this.time.addEvent({
            delay: 1000, repeat: -1,
            callback: () => {
                if (!fs || fs.combatLocked || fs.matchOver) return;
                this.roundTime = Math.max(0, this.roundTime - 1);
                this.roundTimerTxt.setText(String(this.roundTime).padStart(2, '0'));
                if (this.roundTime <= 10) this.roundTimerTxt.setColor('#ff4444');
                else this.roundTimerTxt.setColor('#ffd700');
                if (this.roundTime <= 0) {
                    if (!fs.matchOver) {
                        const winner = fs.p1.hp >= fs.p2.hp ? fs.p1 : fs.p2;
                        const loser = winner === fs.p1 ? fs.p2 : fs.p1;
                        loser.hp = 0;
                        fs.events.emit('ko', loser, winner);
                    }
                }
            }
        });

        // combo display
        this.p1Combo = this.add.text(60, 150, '', {
            fontFamily: FONT_PIXEL, fontSize: '20px', color: '#ff8800',
            stroke: '#000', strokeThickness: 3
        });
        this.p2Combo = this.add.text(GAME_WIDTH - 60, 150, '', {
            fontFamily: FONT_PIXEL, fontSize: '20px', color: '#ff8800',
            stroke: '#000', strokeThickness: 3
        }).setOrigin(1, 0);

        // hint at top
        this.add.text(GAME_WIDTH / 2, 100, 'H = কন্ট্রোল  ●  P/ESC = বিরতি', {
            fontFamily: FONT_BODY, fontSize: '11px', color: '#888'
        }).setOrigin(0.5);

        fs.events.on('round-start', round => {
            this.roundTime = 99;
            this.roundTimerTxt.setText('99');
            this.roundTimerTxt.setColor('#ffd700');
            this.refreshDots();
        });
        fs.events.on('combo-update', (f, n) => {
            const t = f === fs.p1 ? this.p1Combo : this.p2Combo;
            if (n >= 2) {
                t.setText(`${n} HIT COMBO!`);
                this.tweens.add({ targets: t, scale: 1.4, duration: 100, yoyo: true });
                this.time.delayedCall(1500, () => t.setText(''));
            }
        });

        this.refreshDots();

        this.events.once('shutdown', () => {
            if (this.timerEvent) this.timerEvent.remove();
        });
    }

    refreshDots() {
        const fs = this.fightScene;
        if (!fs) return;
        this.roundDots[0].fillColor = fs.p1Wins >= 1 ? 0xffd700 : 0x444444;
        this.roundDots[1].fillColor = fs.p1Wins >= 2 ? 0xffd700 : 0x444444;
        this.roundDots[2].fillColor = fs.p2Wins >= 1 ? 0xffd700 : 0x444444;
        this.roundDots[3].fillColor = fs.p2Wins >= 2 ? 0xffd700 : 0x444444;
    }

    update() {
        const fs = this.fightScene;
        if (!fs || !fs.p1 || !fs.p2) return;
        const p1 = fs.p1, p2 = fs.p2;

        const w1 = (p1.hp / p1.maxHp) * 460;
        this.p1HealthFill.clear();
        const c1 = this.healthColor(p1.hp / p1.maxHp);
        this.p1HealthFill.fillStyle(c1, 1);
        this.p1HealthFill.fillRoundedRect(30, 28, Math.max(0, w1), 20, 4);
        // shimmer
        this.p1HealthFill.fillStyle(0xffffff, 0.2);
        this.p1HealthFill.fillRoundedRect(30, 28, Math.max(0, w1), 8, { tl: 4, tr: 4, bl: 0, br: 0 });

        const w2 = (p2.hp / p2.maxHp) * 460;
        this.p2HealthFill.clear();
        const c2 = this.healthColor(p2.hp / p2.maxHp);
        this.p2HealthFill.fillStyle(c2, 1);
        this.p2HealthFill.fillRoundedRect(GAME_WIDTH - 30 - Math.max(0, w2), 28, Math.max(0, w2), 20, 4);
        this.p2HealthFill.fillStyle(0xffffff, 0.2);
        this.p2HealthFill.fillRoundedRect(GAME_WIDTH - 30 - Math.max(0, w2), 28, Math.max(0, w2), 8, { tl: 4, tr: 4, bl: 0, br: 0 });

        // energy
        const e1 = (p1.energy / p1.maxEnergy) * 232;
        this.p1EnergyFill.clear();
        this.p1EnergyFill.fillStyle(p1.energy >= 100 ? 0xff00ff : (p1.energy >= 25 ? 0xffd700 : 0x88ccff), 1);
        this.p1EnergyFill.fillRoundedRect(24, 96, Math.max(0, e1), 8, 3);

        const e2 = (p2.energy / p2.maxEnergy) * 232;
        this.p2EnergyFill.clear();
        this.p2EnergyFill.fillStyle(p2.energy >= 100 ? 0xff00ff : (p2.energy >= 25 ? 0xffd700 : 0x88ccff), 1);
        this.p2EnergyFill.fillRoundedRect(GAME_WIDTH - 256, 96, Math.max(0, e2), 8, 3);

        this.refreshDots();
    }

    healthColor(p) {
        if (p > 0.5) return 0x44dd44;
        if (p > 0.25) return 0xffaa00;
        return 0xff3333;
    }
}
