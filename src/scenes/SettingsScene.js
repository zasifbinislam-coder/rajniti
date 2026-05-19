import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { AudioManager } from '../audio/AudioManager.js';
import { safeStart, makeButton, makeGhostButton, drawPanel, FONT_DISPLAY, FONT_BODY, FONT_PIXEL } from '../utils/SceneHelper.js';

export class SettingsScene extends Phaser.Scene {
    constructor() { super('SettingsScene'); }

    create() {
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x0a0612, 0x1a0a2e, 0x2a0a30, 0x0a0612, 1);
        bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // Title
        this.add.text(GAME_WIDTH / 2, 50, '⚙ সেটিংস', {
            fontFamily: FONT_DISPLAY, fontSize: '46px', color: '#ffd700',
            stroke: '#000', strokeThickness: 5, fontStyle: '800'
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, 90, 'SETTINGS', {
            fontFamily: FONT_PIXEL, fontSize: '12px', color: '#ffaa00'
        }).setOrigin(0.5);

        // Panel
        const panelW = 920, panelH = 460;
        const px = (GAME_WIDTH - panelW) / 2;
        const py = 130;
        drawPanel(this, px, py, panelW, panelH, { borderColor: 0xffd700 });

        const getRenderMode = () => {
            try { return localStorage.getItem('rajniti_render_mode') !== '2d'; }
            catch (e) { return true; }
        };
        const setRenderMode = (is3d) => {
            try { localStorage.setItem('rajniti_render_mode', is3d ? '3d' : '2d'); }
            catch (e) {}
        };

        const rows = [
            { label: '🎮 3D রেন্ডারিং', isToggle: true,
              getter: () => getRenderMode(),
              toggle: () => setRenderMode(!getRenderMode()) },
            { label: 'মাস্টার সাউন্ড', isToggle: true,
              getter: () => !AudioManager.muted,
              toggle: () => AudioManager.toggleMute() },
            { label: 'ব্যাকগ্রাউন্ড মিউজিক', isSlider: true, key: 'bgmVolume', max: 0.4 },
            { label: 'এফেক্ট সাউন্ড', isSlider: true, key: 'sfxVolume', max: 1 },
            { label: 'কণ্ঠস্বর (Bangla TTS)', isSlider: true, key: 'voiceVolume', max: 1 },
            { label: 'AI কঠিনতা', isSlider: true, key: 'aiDifficulty', max: 2, step: 0.5 }
        ];

        this.rows = [];
        const startY = py + 40;
        const rowH = 64;
        rows.forEach((row, i) => {
            const y = startY + i * rowH;

            // label with bullet
            this.add.text(px + 30, y + 18, '◆', {
                fontFamily: FONT_BODY, fontSize: '14px', color: '#ffd700'
            }).setOrigin(0.5);
            this.add.text(px + 50, y, row.label, {
                fontFamily: FONT_BODY, fontSize: '20px', color: '#ffffff', fontStyle: '600'
            }).setOrigin(0, 0);

            if (row.isToggle) {
                const btn = makeButton(this, px + panelW - 130, y + 18,
                    row.getter() ? 'অন' : 'অফ',
                    () => {
                        row.toggle();
                        btn.list[1].setText(row.getter() ? 'অন' : 'অফ');
                        AudioManager.sfx('menu_select');
                    },
                    { width: 200, height: 40, fontSize: '18px',
                      bgColor: row.getter() ? 0x44dd44 : 0x666666, hoverColor: 0xffaa00,
                      textColor: '#ffffff' }
                );
                this.rows.push({ row, btn });
            } else if (row.isSlider) {
                // slider track
                const trackX = px + 380;
                const trackY = y + 18;
                const trackW = 280;
                const track = this.add.graphics();
                track.fillStyle(0x222222, 1);
                track.fillRoundedRect(trackX, trackY - 6, trackW, 12, 6);
                track.lineStyle(1, 0xffd700, 0.4);
                track.strokeRoundedRect(trackX, trackY - 6, trackW, 12, 6);

                const fill = this.add.graphics();
                const valueTxt = this.add.text(trackX + trackW + 70, trackY, '', {
                    fontFamily: FONT_PIXEL, fontSize: '13px', color: '#ffd700'
                }).setOrigin(0, 0.5);

                makeButton(this, trackX - 40, trackY, '−',
                    () => this.adjustSlider(row, -1, fill, valueTxt, trackX, trackY, trackW),
                    { width: 44, height: 40, fontSize: '24px', bgColor: 0x444444, hoverColor: 0x666666, textColor: '#ffd700' });
                makeButton(this, trackX + trackW + 40, trackY, '+',
                    () => this.adjustSlider(row, 1, fill, valueTxt, trackX, trackY, trackW),
                    { width: 44, height: 40, fontSize: '22px', bgColor: 0x444444, hoverColor: 0x666666, textColor: '#ffd700' });

                this.rows.push({ row, fill, valueTxt, trackX, trackY, trackW });
                this.refreshSlider(row, fill, valueTxt, trackX, trackY, trackW);
            }
        });

        // Reset save data
        const resetY = startY + rows.length * rowH + 20;
        this.add.text(px + 50, resetY, '🗑 সেভ ডেটা রিসেট', {
            fontFamily: FONT_BODY, fontSize: '20px', color: '#ffaaaa'
        }).setOrigin(0, 0);
        this.resetMsg = this.add.text(px + 30, resetY + 36, '', {
            fontFamily: FONT_BODY, fontSize: '12px', color: '#88ff88'
        });
        makeButton(this, px + panelW - 130, resetY + 18, 'রিসেট', () => {
            try {
                localStorage.removeItem('rajniti_save');
                localStorage.removeItem('rajniti_audio');
                localStorage.removeItem('rajniti_help_seen');
            } catch (e) {}
            this.resetMsg.setText('✓ সব ডেটা মুছে গেছে');
            this.time.delayedCall(2000, () => this.resetMsg.setText(''));
        }, { width: 200, height: 40, fontSize: '18px', bgColor: 0xaa3333, hoverColor: 0xdd5555, textColor: '#ffffff' });

        // Back button
        makeButton(this, GAME_WIDTH / 2, GAME_HEIGHT - 50, '◀ মূল মেনু (ESC)', () => this.back(), {
            width: 320, height: 56, fontSize: '22px'
        });

        this.input.keyboard.on('keydown-ESC', () => this.back());
        this.input.keyboard.on('keydown-BACKSPACE', () => this.back());

        this.events.once('shutdown', () => {
            this.input.keyboard.removeAllListeners();
            AudioManager.persistSettings();
        });
    }

    adjustSlider(row, dir, fill, valueTxt, trackX, trackY, trackW) {
        const step = row.step || 0.05;
        let val = AudioManager[row.key] ?? 0;
        val = Math.max(0, Math.min(row.max, val + dir * step));
        AudioManager[row.key] = val;
        if (row.key === 'bgmVolume' && AudioManager.bgmGain) AudioManager.bgmGain.gain.value = val;
        if (row.key === 'sfxVolume' && AudioManager.sfxGain) AudioManager.sfxGain.gain.value = val;
        AudioManager.persistSettings();
        this.refreshSlider(row, fill, valueTxt, trackX, trackY, trackW);
        AudioManager.sfx('menu_move');
    }

    refreshSlider(row, fill, valueTxt, trackX, trackY, trackW) {
        const val = AudioManager[row.key] ?? 0;
        const pct = val / row.max;
        fill.clear();
        // gradient fill
        const c = pct > 0.66 ? 0x44ff66 : pct > 0.33 ? 0xffd700 : 0xff8866;
        fill.fillStyle(c, 1);
        fill.fillRoundedRect(trackX + 2, trackY - 4, (trackW - 4) * pct, 8, 4);
        valueTxt.setText(Math.round(pct * 100) + '%');
    }

    back() {
        AudioManager.sfx('menu_back');
        safeStart(this, 'MainMenuScene');
    }
}
