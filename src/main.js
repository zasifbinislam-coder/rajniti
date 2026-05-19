import { GAME_WIDTH, GAME_HEIGHT } from './constants.js';
import { BootScene } from './scenes/BootScene.js';
import { PreloadScene } from './scenes/PreloadScene.js';
import { DisclaimerScene } from './scenes/DisclaimerScene.js';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { PartySelectScene } from './scenes/PartySelectScene.js';
import { CharacterSelectScene } from './scenes/CharacterSelectScene.js';
import { StoryMapScene } from './scenes/StoryMapScene.js';
import { FightScene } from './scenes/FightScene.js';
import { Fight3DScene } from './scenes/Fight3DScene.js';
import { VictoryScene } from './scenes/VictoryScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { HUDScene } from './scenes/HUDScene.js';
import { SettingsScene } from './scenes/SettingsScene.js';
import { ControlsHelpScene } from './scenes/ControlsHelpScene.js';

export { GAME_WIDTH, GAME_HEIGHT } from './constants.js';

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    transparent: true,
    pixelArt: false,
    antialias: true,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        min: { width: 320, height: 180 },
        max: { width: 3840, height: 2160 }
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 1800 },
            debug: false
        }
    },
    input: {
        activePointers: 4
    },
    scene: [
        BootScene,
        PreloadScene,
        DisclaimerScene,
        MainMenuScene,
        SettingsScene,
        ControlsHelpScene,
        PartySelectScene,
        CharacterSelectScene,
        StoryMapScene,
        FightScene,
        Fight3DScene,
        HUDScene,
        PauseScene,
        VictoryScene,
        GameOverScene
    ]
};

async function startGame() {
    // Preload web fonts so canvas text renders Bangla conjuncts correctly.
    if (document.fonts && document.fonts.load) {
        try {
            await Promise.all([
                document.fonts.load('400 16px "Anek Bangla"'),
                document.fonts.load('500 18px "Anek Bangla"'),
                document.fonts.load('600 24px "Anek Bangla"'),
                document.fonts.load('700 32px "Anek Bangla"'),
                document.fonts.load('800 48px "Anek Bangla"'),
                document.fonts.load('400 16px "Noto Sans Bengali"'),
                document.fonts.load('700 24px "Noto Sans Bengali"'),
                document.fonts.load('400 16px "Hind Siliguri"'),
                document.fonts.load('400 16px "Press Start 2P"'),
                document.fonts.load('400 32px "Bebas Neue"')
            ]);
            await document.fonts.ready;
        } catch (e) {
            console.warn('Font preload partial:', e);
        }
    }
    const game = new Phaser.Game(config);
    window.RAJNITI = { game };

    const loading = document.getElementById('loading-screen');
    if (loading) loading.classList.add('hidden');
}

startGame();

const fsBtn = document.getElementById('fullscreen-btn');
if (fsBtn) {
    fsBtn.addEventListener('click', () => {
        const el = document.documentElement;
        if (!document.fullscreenElement) {
            el.requestFullscreen?.() || el.webkitRequestFullscreen?.();
        } else {
            document.exitFullscreen?.() || document.webkitExitFullscreen?.();
        }
    });
}
