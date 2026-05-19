// Unified input manager: keyboard + virtual touch buttons.
// Player 1 (left side):
//   keyboard: A/D = walk, W = jump, S = crouch, J = light, K = medium, L = heavy, U = special, I = super, O = block

export class InputManager {
    constructor(scene) {
        this.scene = scene;
        this.keys = scene.input.keyboard.addKeys({
            left: 'A', right: 'D', up: 'W', down: 'S',
            light: 'J', medium: 'K', heavy: 'L',
            special: 'U', superMove: 'I', block: 'O',
            pause: 'P', escape: 'ESC'
        });
        // Arrow keys + ZXC mapping
        this.altKeys = scene.input.keyboard.addKeys({
            left: 'LEFT', right: 'RIGHT', up: 'UP', down: 'DOWN',
            light: 'Z', medium: 'X', heavy: 'C',
            special: 'V', superMove: 'B', block: 'N'
        });
        this.touch = {
            left: false, right: false, up: false, down: false,
            light: false, medium: false, heavy: false,
            special: false, superMove: false, block: false
        };
    }

    setTouch(name, on) {
        if (name in this.touch) this.touch[name] = !!on;
    }

    poll() {
        const k = this.keys;
        const a = this.altKeys;
        const t = this.touch;
        return {
            left: k.left.isDown || a.left.isDown || t.left,
            right: k.right.isDown || a.right.isDown || t.right,
            up: k.up.isDown || a.up.isDown || t.up,
            down: k.down.isDown || a.down.isDown || t.down,
            light: k.light.isDown || a.light.isDown || t.light,
            medium: k.medium.isDown || a.medium.isDown || t.medium,
            heavy: k.heavy.isDown || a.heavy.isDown || t.heavy,
            special: k.special.isDown || a.special.isDown || t.special,
            superMove: k.superMove.isDown || a.superMove.isDown || t.superMove,
            block: k.block.isDown || a.block.isDown || t.block
        };
    }
}
