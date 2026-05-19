// On-screen virtual buttons for mobile play.
// Built as Phaser GameObjects in a dedicated UI scene.

import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';

const BTN_RADIUS = 38;

export class TouchControls {
    constructor(scene, input) {
        this.scene = scene;
        this.input = input;
        this.buttons = {};
        this.isMobile = this.detectMobile();
        if (!this.isMobile) return; // skip on desktop
        this.build();
    }

    detectMobile() {
        return window.matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    }

    build() {
        // D-pad on left
        const padX = 110;
        const padY = GAME_HEIGHT - 130;
        this.makeBtn('left', padX - 60, padY, '◀');
        this.makeBtn('right', padX + 60, padY, '▶');
        this.makeBtn('up', padX, padY - 60, '▲');
        this.makeBtn('down', padX, padY + 60, '▼');

        // Action buttons on right
        const actX = GAME_WIDTH - 180;
        const actY = GAME_HEIGHT - 130;
        this.makeBtn('light', actX - 80, actY + 40, 'L', 0xff8888);
        this.makeBtn('medium', actX, actY, 'M', 0xffaa44);
        this.makeBtn('heavy', actX + 80, actY + 40, 'H', 0xff4444);
        this.makeBtn('block', actX - 80, actY - 40, 'B', 0x88aaff);
        this.makeBtn('special', actX, actY - 80, 'S', 0xaa44ff, 'SP');
        this.makeBtn('superMove', actX + 80, actY - 40, 'SUPER', 0xffd700, 'SUPER');
    }

    makeBtn(action, x, y, label, color = 0xffffff, sub = '') {
        const scene = this.scene;
        const bg = scene.add.circle(x, y, BTN_RADIUS, color, 0.25)
            .setStrokeStyle(3, color, 0.8)
            .setScrollFactor(0)
            .setDepth(2000)
            .setInteractive({ useHandCursor: true });
        const text = scene.add.text(x, y, sub || label, {
            fontFamily: 'Press Start 2P, monospace',
            fontSize: sub === 'SUPER' ? '11px' : '14px',
            color: '#ffffff'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(2001);

        bg.on('pointerdown', () => { this.input.setTouch(action, true); bg.fillAlpha = 0.6; });
        bg.on('pointerup', () => { this.input.setTouch(action, false); bg.fillAlpha = 0.25; });
        bg.on('pointerout', () => { this.input.setTouch(action, false); bg.fillAlpha = 0.25; });
        bg.on('pointerupoutside', () => { this.input.setTouch(action, false); bg.fillAlpha = 0.25; });

        this.buttons[action] = { bg, text };
    }

    destroy() {
        Object.values(this.buttons).forEach(b => { b.bg.destroy(); b.text.destroy(); });
    }
}
