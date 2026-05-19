import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';

export class PreloadScene extends Phaser.Scene {
    constructor() { super('PreloadScene'); }

    preload() {
        // No external asset files. We draw everything procedurally.
        // Render a quick title/loading bar.
        const g = this.add.graphics();
        g.fillStyle(0x000000, 1);
        g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, 'রাজনীতি', {
            fontFamily: 'Hind Siliguri, sans-serif',
            fontSize: '90px',
            color: '#ff4444',
            stroke: '#000',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20, 'THE POLITICAL BRAWL', {
            fontFamily: 'Press Start 2P, monospace',
            fontSize: '20px',
            color: '#ffcc00'
        }).setOrigin(0.5);

        const barW = 360;
        this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 100, barW, 14, 0x333333).setStrokeStyle(2, 0xffd700);
        const fill = this.add.rectangle(GAME_WIDTH / 2 - barW / 2, GAME_HEIGHT / 2 + 100, 0, 10, 0xffd700).setOrigin(0, 0.5);

        // simulate progress
        this.tweens.add({
            targets: fill,
            width: barW,
            duration: 1200,
            ease: 'Quad.easeInOut',
            onComplete: () => this.scene.start('DisclaimerScene')
        });
    }
}
