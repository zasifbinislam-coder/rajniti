import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { AudioManager } from '../audio/AudioManager.js';
import { makeButton, drawPanel, FONT_DISPLAY, FONT_BODY, FONT_PIXEL } from '../utils/SceneHelper.js';

export class PauseScene extends Phaser.Scene {
    constructor() { super('PauseScene'); }

    init(data) { this.fightScene = data.fightScene; }

    create() {
        // Heavy dim
        this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.78).setOrigin(0, 0);

        // Panel
        const pw = 480, ph = 480;
        const px = (GAME_WIDTH - pw) / 2;
        const py = (GAME_HEIGHT - ph) / 2;
        drawPanel(this, px, py, pw, ph, { borderColor: 0xffd700 });

        this.add.text(GAME_WIDTH / 2, py + 60, '⏸ বিরতি', {
            fontFamily: FONT_DISPLAY, fontSize: '46px', color: '#ffd700',
            fontStyle: '800', stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, py + 110, 'PAUSED', {
            fontFamily: FONT_PIXEL, fontSize: '14px', color: '#ffaa00'
        }).setOrigin(0.5);

        const items = [
            { id: 'resume', label: '▶ চালিয়ে যান', color: 0x44aa44, hover: 0x66cc66 },
            { id: 'help', label: '🎮 কন্ট্রোল গাইড', color: 0x4682b4, hover: 0x6aa0d8 },
            { id: 'mute', label: AudioManager.muted ? '🔊 সাউন্ড অন করুন' : '🔇 সাউন্ড অফ করুন', color: 0x666666, hover: 0x888888 },
            { id: 'menu', label: '🏠 মূল মেনু', color: 0xaa3333, hover: 0xcc4444 }
        ];

        this.btns = items.map((it, i) => {
            const y = py + 170 + i * 70;
            return makeButton(this, GAME_WIDTH / 2, y, it.label, () => this.choose(it.id, i), {
                width: 360, height: 56, fontSize: '21px',
                bgColor: it.color, hoverColor: it.hover, textColor: '#ffffff'
            });
        });

        this.input.keyboard.on('keydown-ESC', () => this.choose('resume'));
        this.input.keyboard.on('keydown-P', () => this.choose('resume'));
        this.input.keyboard.on('keydown-ENTER', () => this.choose('resume'));

        this.events.once('shutdown', () => {
            this.input.keyboard.removeAllListeners();
        });
    }

    choose(id, idx) {
        AudioManager.sfx('menu_select');
        if (id === 'resume') {
            this.scene.resume('FightScene');
            this.scene.resume('HUDScene');
            this.scene.stop();
        } else if (id === 'help') {
            this.scene.launch('ControlsHelpScene', { resumeTarget: 'PauseScene' });
            this.scene.pause();
        } else if (id === 'mute') {
            AudioManager.toggleMute();
            const btn = this.btns[2];
            btn.list[1].setText(AudioManager.muted ? '🔊 সাউন্ড অন করুন' : '🔇 সাউন্ড অফ করুন');
        } else if (id === 'menu') {
            AudioManager.stopBGM();
            AudioManager.cancelVoice();
            this.scene.stop('FightScene');
            this.scene.stop('HUDScene');
            this.scene.stop();
            this.scene.start('MainMenuScene');
        }
    }
}
