// Procedural audio engine.
// - SFX synthesized via Web Audio API (no asset files needed).
// - Voice lines via SpeechSynthesis API in Bangla (bn-BD / bn-IN).
// - BGM is a procedural loop generated from a simple scale pattern.

class AudioManagerImpl {
    constructor() {
        this.ctx = null;
        this.master = null;
        this.bgmGain = null;
        this.sfxGain = null;
        this.bgmInterval = null;
        this.muted = false;
        this.bgmVolume = 0.18;
        this.sfxVolume = 0.5;
        this.voiceVolume = 1.0;
        this.aiDifficulty = 1.0;
        this.lastVoice = 0;
        this.voiceMinInterval = 600;
        this.voicesReady = false;
        this.voiceList = [];

        // load persisted settings
        try {
            const raw = localStorage.getItem('rajniti_audio');
            if (raw) {
                const s = JSON.parse(raw);
                this.muted = !!s.muted;
                this.bgmVolume = s.bgmVolume ?? this.bgmVolume;
                this.sfxVolume = s.sfxVolume ?? this.sfxVolume;
                this.voiceVolume = s.voiceVolume ?? this.voiceVolume;
                this.aiDifficulty = s.aiDifficulty ?? this.aiDifficulty;
            }
        } catch (e) {}

        if ('speechSynthesis' in window) {
            const populate = () => {
                this.voiceList = window.speechSynthesis.getVoices();
                this.voicesReady = this.voiceList.length > 0;
            };
            populate();
            window.speechSynthesis.onvoiceschanged = populate;
        }
    }

    persistSettings() {
        try {
            localStorage.setItem('rajniti_audio', JSON.stringify({
                muted: this.muted,
                bgmVolume: this.bgmVolume,
                sfxVolume: this.sfxVolume,
                voiceVolume: this.voiceVolume,
                aiDifficulty: this.aiDifficulty
            }));
        } catch (e) {}
    }

    cancelVoice() {
        try {
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        } catch (e) {}
        if (this.currentTTS) {
            try { this.currentTTS.pause(); this.currentTTS.currentTime = 0; } catch (e) {}
            this.currentTTS = null;
        }
    }

    ensureCtx() {
        if (this.ctx) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.8;
        this.master.connect(this.ctx.destination);
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = this.bgmVolume;
        this.bgmGain.connect(this.master);
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxVolume;
        this.sfxGain.connect(this.master);
    }

    resume() {
        this.ensureCtx();
        if (this.ctx.state === 'suspended') this.ctx.resume();
    }

    setMuted(m) {
        this.muted = m;
        if (this.master) this.master.gain.value = m ? 0 : 0.8;
        if ('speechSynthesis' in window && m) window.speechSynthesis.cancel();
        this.persistSettings();
    }

    toggleMute() {
        this.setMuted(!this.muted);
        return !this.muted;  // returns "is sound on" for UI
    }

    playTone({ freq = 440, type = 'sine', duration = 0.15, attack = 0.005, decay = 0.1, gain = 0.3 } = {}) {
        if (this.muted) return;
        this.ensureCtx();
        const ctx = this.ctx;
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(gain, t + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
        osc.connect(g).connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + attack + decay + 0.05);
    }

    playNoise({ duration = 0.1, gain = 0.2, filterFreq = 800 } = {}) {
        if (this.muted) return;
        this.ensureCtx();
        const ctx = this.ctx;
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = filterFreq;
        const g = ctx.createGain();
        g.gain.value = gain;
        src.connect(filter).connect(g).connect(this.sfxGain);
        src.start();
    }

    sfx(name) {
        switch (name) {
            case 'punch':
                this.playNoise({ duration: 0.08, gain: 0.3, filterFreq: 600 });
                this.playTone({ freq: 180, type: 'sawtooth', duration: 0.08, gain: 0.15 });
                break;
            case 'kick':
                this.playNoise({ duration: 0.12, gain: 0.4, filterFreq: 400 });
                this.playTone({ freq: 110, type: 'square', duration: 0.12, gain: 0.18 });
                break;
            case 'heavy':
                this.playNoise({ duration: 0.18, gain: 0.45, filterFreq: 300 });
                this.playTone({ freq: 80, type: 'square', duration: 0.18, gain: 0.22 });
                break;
            case 'block':
                this.playTone({ freq: 800, type: 'square', duration: 0.04, gain: 0.18 });
                this.playTone({ freq: 1200, type: 'square', duration: 0.04, gain: 0.12 });
                break;
            case 'hit':
                this.playNoise({ duration: 0.12, gain: 0.45, filterFreq: 1200 });
                this.playTone({ freq: 240, type: 'triangle', duration: 0.1, gain: 0.2 });
                break;
            case 'jump':
                this.playTone({ freq: 440, type: 'sine', duration: 0.08, gain: 0.2 });
                this.playTone({ freq: 660, type: 'sine', duration: 0.08, gain: 0.15 });
                break;
            case 'dash':
                this.playNoise({ duration: 0.15, gain: 0.2, filterFreq: 2000 });
                break;
            case 'special':
                this.playTone({ freq: 220, type: 'sawtooth', duration: 0.4, gain: 0.25 });
                this.playTone({ freq: 330, type: 'sawtooth', duration: 0.4, gain: 0.18 });
                this.playTone({ freq: 440, type: 'sawtooth', duration: 0.4, gain: 0.12 });
                break;
            case 'super':
                this.playTone({ freq: 110, type: 'sawtooth', duration: 0.6, gain: 0.3 });
                this.playTone({ freq: 165, type: 'sawtooth', duration: 0.6, gain: 0.25 });
                this.playTone({ freq: 220, type: 'square', duration: 0.6, gain: 0.2 });
                this.playNoise({ duration: 0.5, gain: 0.3, filterFreq: 200 });
                break;
            case 'menu_move':
                this.playTone({ freq: 660, type: 'square', duration: 0.04, gain: 0.1 });
                break;
            case 'menu_select':
                this.playTone({ freq: 880, type: 'square', duration: 0.06, gain: 0.15 });
                this.playTone({ freq: 1320, type: 'square', duration: 0.06, gain: 0.12 });
                break;
            case 'menu_back':
                this.playTone({ freq: 440, type: 'square', duration: 0.06, gain: 0.12 });
                this.playTone({ freq: 220, type: 'square', duration: 0.06, gain: 0.1 });
                break;
            case 'ko':
                this.playNoise({ duration: 0.6, gain: 0.4, filterFreq: 600 });
                this.playTone({ freq: 80, type: 'sawtooth', duration: 0.6, gain: 0.3 });
                break;
            case 'fight':
                this.playTone({ freq: 660, type: 'square', duration: 0.4, gain: 0.25 });
                break;
            case 'round':
                this.playTone({ freq: 440, type: 'square', duration: 0.2, gain: 0.2 });
                this.playTone({ freq: 660, type: 'square', duration: 0.2, gain: 0.18 });
                break;
            case 'crowd':
                this.playNoise({ duration: 0.5, gain: 0.08, filterFreq: 800 });
                break;
            case 'thunder':
                this.playNoise({ duration: 0.6, gain: 0.4, filterFreq: 250 });
                break;
        }
    }

    say(text, opts = {}) {
        if (this.muted) return;
        if (this.voiceVolume <= 0) return;
        if (!text) return;

        const now = performance.now();
        if (now - this.lastVoice < this.voiceMinInterval && !opts.priority) return;
        this.lastVoice = now;

        const safeText = String(text).slice(0, 150);

        // Strategy 1 (best): Google Translate Bangla TTS via local /tts proxy.
        // Strategy 2 (fallback): SpeechSynthesis if proxy fails or is unavailable.
        this.playTTSAudio(safeText, opts).catch(() => this.fallbackSay(safeText, opts));
    }

    async playTTSAudio(text, opts = {}) {
        // Stop any currently-playing TTS first
        if (this.currentTTS) {
            try { this.currentTTS.pause(); this.currentTTS.currentTime = 0; } catch (e) {}
        }
        if (!this.ttsCache) this.ttsCache = new Map();

        let audio = this.ttsCache.get(text);
        if (!audio) {
            audio = new Audio('/tts?text=' + encodeURIComponent(text));
            audio.preload = 'auto';
            this.ttsCache.set(text, audio);
        }
        audio.volume = Math.max(0, Math.min(1, opts.volume ?? this.voiceVolume));
        audio.playbackRate = opts.rate ?? 1.0;
        audio.currentTime = 0;
        this.currentTTS = audio;
        return audio.play();
    }

    fallbackSay(text, opts = {}) {
        if (!('speechSynthesis' in window)) return;
        try {
            setTimeout(() => {
                try {
                    if (this.muted) return;
                    window.speechSynthesis.cancel();
                    const u = new SpeechSynthesisUtterance(text.slice(0, 80));
                    u.lang = 'bn-BD';
                    u.rate = opts.rate ?? 1.0;
                    u.pitch = opts.pitch ?? 1.0;
                    u.volume = Math.max(0, Math.min(1, opts.volume ?? this.voiceVolume));
                    const banglaVoice = this.voiceList.find(v => /bn|bengali|bangla/i.test(v.lang) || /bn|bengali|bangla/i.test(v.name));
                    if (banglaVoice) u.voice = banglaVoice;
                    const watchdog = setTimeout(() => {
                        try { window.speechSynthesis.cancel(); } catch (e) {}
                    }, 4000);
                    u.onend = () => clearTimeout(watchdog);
                    u.onerror = () => clearTimeout(watchdog);
                    window.speechSynthesis.speak(u);
                } catch (e) {}
            }, 0);
        } catch (e) {}
    }

    async preloadTTS(texts) {
        // Pre-fetch audio for upcoming dialogues so they play instantly.
        if (!this.ttsCache) this.ttsCache = new Map();
        for (const t of texts) {
            if (!t || this.ttsCache.has(t)) continue;
            const audio = new Audio('/tts?text=' + encodeURIComponent(String(t).slice(0, 150)));
            audio.preload = 'auto';
            this.ttsCache.set(t, audio);
            // trigger load
            try { audio.load(); } catch (e) {}
        }
    }

    startBGM(stageId = 'MANIK_MIA') {
        this.stopBGM();
        this.ensureCtx();
        if (this.muted) return;
        const ctx = this.ctx;
        // Procedural BGM: pentatonic loop, simple bass + lead
        const baseFreq = 196; // G3
        const scale = [0, 2, 4, 7, 9, 12]; // pentatonic-ish
        let step = 0;
        const tick = () => {
            if (this.muted) return;
            const t = ctx.currentTime;
            const noteIdx = scale[step % scale.length];
            const noteFreq = baseFreq * Math.pow(2, noteIdx / 12);
            // bass on every step
            const bass = ctx.createOscillator();
            const bg = ctx.createGain();
            bass.type = 'triangle';
            bass.frequency.setValueAtTime(baseFreq / 2, t);
            bg.gain.setValueAtTime(0, t);
            bg.gain.linearRampToValueAtTime(0.08, t + 0.01);
            bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
            bass.connect(bg).connect(this.bgmGain);
            bass.start(t);
            bass.stop(t + 0.45);
            // lead
            if (step % 2 === 0) {
                const lead = ctx.createOscillator();
                const lg = ctx.createGain();
                lead.type = 'square';
                lead.frequency.setValueAtTime(noteFreq, t);
                lg.gain.setValueAtTime(0, t);
                lg.gain.linearRampToValueAtTime(0.04, t + 0.005);
                lg.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
                lead.connect(lg).connect(this.bgmGain);
                lead.start(t);
                lead.stop(t + 0.3);
            }
            step++;
        };
        this.bgmInterval = setInterval(tick, 240);
    }

    stopBGM() {
        if (this.bgmInterval) {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }
    }
}

export const AudioManager = new AudioManagerImpl();
