import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { PARTIES, PARTY_ORDER } from '../data/parties.js';
import { CHARACTERS, getCharactersByParty } from '../data/characters.js';
import { STAGE_ORDER } from '../data/stages.js';
import { AudioManager } from '../audio/AudioManager.js';
import { safeStart, makeButton, makeGhostButton, drawPanel, FONT_DISPLAY, FONT_BODY, FONT_PIXEL } from '../utils/SceneHelper.js';

function getFightSceneKey() {
    try {
        const mode = localStorage.getItem('rajniti_render_mode');
        return mode === '2d' ? 'FightScene' : 'Fight3DScene';
    } catch (e) { return 'Fight3DScene'; }
}

export class StoryMapScene extends Phaser.Scene {
    constructor() { super('StoryMapScene'); }

    init(data) {
        this.partyId = data.partyId;
        this.characterId = data.characterId;
        this.progress = data.progress || 0;
        this.opponents = data.opponents || this.buildOpponents(data.partyId);
    }

    buildOpponents(partyId) {
        const others = PARTY_ORDER.filter(p => p !== partyId);
        const list = [];
        others.forEach(op => {
            const chars = getCharactersByParty(op);
            Phaser.Utils.Array.Shuffle(chars);
            list.push(chars[0].id, chars[1].id);
        });
        Phaser.Utils.Array.Shuffle(list);
        return list.slice(0, 8);
    }

    create() {
        const party = PARTIES[this.partyId];
        const myChar = CHARACTERS[this.characterId];

        // BG
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x0a0612, 0x1a0a2e, party.primary, 0x0a0612, 1);
        bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        const dim = this.add.graphics();
        dim.fillStyle(0x000000, 0.5);
        dim.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // Title
        this.add.text(GAME_WIDTH / 2, 50, '🏆 কাহিনী মোড', {
            fontFamily: FONT_DISPLAY, fontSize: '38px', color: '#ffd700',
            fontStyle: '800', stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, 92, 'চ্যাম্পিয়নশিপের পথ', {
            fontFamily: FONT_BODY, fontSize: '18px', color: '#cccccc'
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, 122, `${party.name} — ${myChar.name}`, {
            fontFamily: FONT_DISPLAY, fontSize: '22px',
            color: '#' + party.accent.toString(16).padStart(6, '0'), fontStyle: '700'
        }).setOrigin(0.5);

        // progress bar
        this.add.text(GAME_WIDTH / 2, 160, `${this.progress} / ${this.opponents.length} জিতেছ`, {
            fontFamily: FONT_PIXEL, fontSize: '12px', color: '#ffd700'
        }).setOrigin(0.5);

        // Path
        const startX = 100, endX = GAME_WIDTH - 100;
        const total = this.opponents.length;
        const py_ = GAME_HEIGHT / 2 + 30;

        // line
        const path = this.add.graphics();
        path.lineStyle(10, 0x222222, 1);
        path.lineBetween(startX, py_, endX, py_);
        path.lineStyle(8, 0x444444, 1);
        path.lineBetween(startX, py_, endX, py_);
        // progress overlay
        path.lineStyle(8, 0xffd700, 1);
        const progressX = startX + ((endX - startX) * (this.progress / total));
        path.lineBetween(startX, py_, progressX, py_);

        // nodes
        this.nodes = [];
        this.opponents.forEach((oppId, i) => {
            const opp = CHARACTERS[oppId];
            const oppParty = PARTIES[opp.party];
            const x = startX + (i / (total - 1)) * (endX - startX);
            const isCurrent = i === this.progress;
            const isDone = i < this.progress;

            const r = isCurrent ? 36 : 24;
            const node = this.add.graphics();
            // shadow
            node.fillStyle(0x000000, 0.6);
            node.fillCircle(x + 2, py_ + 4, r);
            // glow if current
            if (isCurrent) {
                node.fillStyle(oppParty.primary, 0.4);
                node.fillCircle(x, py_, r + 8);
            }
            node.fillStyle(isDone ? 0x00aa44 : (isCurrent ? oppParty.primary : 0x444444), 1);
            node.fillCircle(x, py_, r);
            node.lineStyle(3, isCurrent ? 0xffd700 : 0x000, 1);
            node.strokeCircle(x, py_, r);
            // top sheen
            node.fillStyle(0xffffff, 0.25);
            node.fillCircle(x - r * 0.3, py_ - r * 0.3, r * 0.4);

            const num = this.add.text(x, py_, isDone ? '✓' : String(i + 1), {
                fontFamily: FONT_PIXEL, fontSize: isDone ? '18px' : '15px', color: '#ffffff',
                stroke: '#000', strokeThickness: 2
            }).setOrigin(0.5);

            // labels
            const nameTxt = this.add.text(x, py_ + 56, opp.name, {
                fontFamily: FONT_BODY, fontSize: '13px',
                color: isCurrent ? '#ffd700' : '#aaaaaa', align: 'center', fontStyle: '600'
            }).setOrigin(0.5);
            const partyLabel = this.add.text(x, py_ + 78, oppParty.shortName, {
                fontFamily: FONT_PIXEL, fontSize: '9px',
                color: '#' + oppParty.accent.toString(16).padStart(6, '0')
            }).setOrigin(0.5);

            if (isCurrent) {
                this.tweens.add({ targets: node, scale: 1.1, duration: 600, yoyo: true, repeat: -1 });
            }

            this.nodes.push({ node, num, nameTxt, partyLabel, x, y: py_, oppId });
        });

        // current opp panel
        if (this.progress < total) {
            const opp = CHARACTERS[this.opponents[this.progress]];
            const oppParty = PARTIES[opp.party];

            const panelW = 600, panelH = 180;
            const panX = (GAME_WIDTH - panelW) / 2;
            const panY = GAME_HEIGHT - 220;
            drawPanel(this, panX, panY, panelW, panelH, { borderColor: oppParty.accent });

            this.add.text(GAME_WIDTH / 2, panY + 22, '⚔ পরবর্তী প্রতিপক্ষ', {
                fontFamily: FONT_BODY, fontSize: '14px', color: '#ffaa00', fontStyle: '600'
            }).setOrigin(0.5);
            this.add.text(GAME_WIDTH / 2, panY + 56, `${opp.name} — ${opp.title}`, {
                fontFamily: FONT_DISPLAY, fontSize: '24px', color: '#ffffff', fontStyle: '700',
                stroke: '#000', strokeThickness: 3
            }).setOrigin(0.5);
            this.add.text(GAME_WIDTH / 2, panY + 90, `${oppParty.name}  •  ${opp.archetype.toUpperCase()}`, {
                fontFamily: FONT_BODY, fontSize: '14px', color: '#aaaaaa'
            }).setOrigin(0.5);

            makeButton(this, GAME_WIDTH / 2, panY + 140, '⚔ লড়াই শুরু করুন', () => this.startFight(), {
                width: 320, height: 52, fontSize: '21px'
            });

            this.input.keyboard.once('keydown-ENTER', () => this.startFight());
            this.input.keyboard.once('keydown-SPACE', () => this.startFight());
            this.input.keyboard.once('keydown-J', () => this.startFight());
        } else {
            // Champion!
            this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 180, '🏆 চ্যাম্পিয়ন! 🏆', {
                fontFamily: FONT_DISPLAY, fontSize: '52px', color: '#ffd700', fontStyle: '800',
                stroke: '#000', strokeThickness: 5
            }).setOrigin(0.5);
            this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 120, `${party.name} জাতির ক্ষমতায়!`, {
                fontFamily: FONT_DISPLAY, fontSize: '24px', color: '#ffffff', fontStyle: '700'
            }).setOrigin(0.5);
            makeButton(this, GAME_WIDTH / 2, GAME_HEIGHT - 60, '▶ মূল মেনু', () => safeStart(this, 'MainMenuScene'), {
                width: 280, height: 50, fontSize: '20px'
            });
            this.input.keyboard.once('keydown-ENTER', () => safeStart(this, 'MainMenuScene'));
        }

        // back
        makeGhostButton(this, 100, GAME_HEIGHT - 30, '◀ ফিরে', () => safeStart(this, 'MainMenuScene'), {
            width: 140, height: 36, fontSize: '14px'
        });

        this.input.keyboard.on('keydown-ESC', () => safeStart(this, 'MainMenuScene'));
        this.input.keyboard.on('keydown-BACKSPACE', () => safeStart(this, 'MainMenuScene'));
        this.events.once('shutdown', () => {
            this.input.keyboard.removeAllListeners();
        });
    }

    startFight() {
        AudioManager.sfx('menu_select');
        const oppId = this.opponents[this.progress];
        const stages = STAGE_ORDER;
        const stageIdx = Math.min(this.progress, stages.length - 1);
        safeStart(this, getFightSceneKey(), {
            mode: 'story',
            p1: this.characterId,
            p2: oppId,
            stage: stages[stageIdx],
            difficulty: 0.6 + this.progress * 0.12,
            storyContext: {
                partyId: this.partyId,
                characterId: this.characterId,
                progress: this.progress,
                opponents: this.opponents
            }
        });
    }
}
