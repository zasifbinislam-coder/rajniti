export class BootScene extends Phaser.Scene {
    constructor() { super('BootScene'); }
    create() {
        // global game state holder
        this.game.registry.set('saveData', this.loadSave());
        this.scene.start('PreloadScene');
    }
    loadSave() {
        try {
            const raw = localStorage.getItem('rajniti_save');
            if (raw) return JSON.parse(raw);
        } catch (e) {}
        return {
            unlockedParties: ['AL', 'BNP', 'JAMAAT', 'NCP', 'GOP'],
            storyProgress: {},
            settings: { muted: false, difficulty: 1.0 }
        };
    }
}
