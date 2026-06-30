class SymphonyAudio {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.initialized = false;
        
        // Setup interaction listener to unlock audio
        const unlock = () => {
            if (!this.initialized) {
                this.init();
                // Play silent sound to unlock context
                const osc = this.ctx.createOscillator();
                osc.connect(this.ctx.destination);
                osc.start(0);
                osc.stop(0.001);
                document.removeEventListener('pointerdown', unlock);
                document.removeEventListener('keydown', unlock);
            }
        };
        document.addEventListener('pointerdown', unlock);
        document.addEventListener('keydown', unlock);
    }

    init() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        this.masterGain.gain.value = 0.8;
        this.initialized = true;
    }

    playPluck(frequency = 440, time = 0) {
        if (!this.initialized) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.value = frequency;

        const osc2 = this.ctx.createOscillator();
        osc2.type = 'triangle';
        osc2.frequency.value = frequency;
        
        filter.type = 'lowpass';
        filter.frequency.value = 2000;

        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(filter);
        filter.connect(this.masterGain);

        const now = this.ctx.currentTime + time;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.5, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

        osc.start(now);
        osc2.start(now);
        osc.stop(now + 2.5);
        osc2.stop(now + 2.5);
    }

    playClick(velocity = 1.0) {
        if (!this.initialized) return;
        
        const bufferSize = this.ctx.sampleRate * 0.05;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1000;
        filter.Q.value = 2.0;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1 * velocity, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.04);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        noise.start();
    }

    startBrownNoise() {
        if (!this.initialized) return null;
        
        const bufferSize = 4096;
        let lastOut = 0;
        
        const node = this.ctx.createScriptProcessor(bufferSize, 1, 1);
        node.onaudioprocess = (e) => {
            const output = e.outputBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                output[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = output[i];
                output[i] *= 3.5; 
            }
        };

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;

        const gain = this.ctx.createGain();
        gain.gain.value = 0;

        node.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        return {
            node, filter, gain,
            setVolume: (v) => {
                gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1);
            },
            stop: () => {
                node.disconnect();
                filter.disconnect();
                gain.disconnect();
            }
        };
    }

    startBinaural(baseFreq = 120, beatFreq = 40) {
        if (!this.initialized) return null;
        
        const oscL = this.ctx.createOscillator();
        const oscR = this.ctx.createOscillator();
        const drone = this.ctx.createOscillator();
        
        const merger = this.ctx.createChannelMerger(2);
        const gainL = this.ctx.createGain();
        const gainR = this.ctx.createGain();
        const masterDrone = this.ctx.createGain();

        oscL.type = 'sine';
        oscL.frequency.value = baseFreq;
        oscR.type = 'sine';
        oscR.frequency.value = baseFreq + beatFreq;

        drone.type = 'triangle';
        drone.frequency.value = baseFreq / 2;
        
        const droneFilter = this.ctx.createBiquadFilter();
        droneFilter.type = 'lowpass';
        droneFilter.frequency.value = 200;
        drone.connect(droneFilter);

        oscL.connect(gainL);
        oscR.connect(gainR);
        droneFilter.connect(masterDrone);

        gainL.connect(merger, 0, 0);
        gainR.connect(merger, 0, 1);

        merger.connect(this.masterGain);
        masterDrone.connect(this.masterGain);

        const now = this.ctx.currentTime;
        gainL.gain.setValueAtTime(0, now);
        gainL.gain.linearRampToValueAtTime(0.3, now + 3);
        
        gainR.gain.setValueAtTime(0, now);
        gainR.gain.linearRampToValueAtTime(0.3, now + 3);
        
        masterDrone.gain.setValueAtTime(0, now);
        masterDrone.gain.linearRampToValueAtTime(0.15, now + 3);

        oscL.start();
        oscR.start();
        drone.start();

        return {
            setVolume: (v) => {
                gainL.gain.setTargetAtTime(v * 0.3, this.ctx.currentTime, 0.5);
                gainR.gain.setTargetAtTime(v * 0.3, this.ctx.currentTime, 0.5);
                masterDrone.gain.setTargetAtTime(v * 0.15, this.ctx.currentTime, 0.5);
            },
            stop: () => {
                const stopTime = this.ctx.currentTime + 1;
                gainL.gain.linearRampToValueAtTime(0, stopTime);
                gainR.gain.linearRampToValueAtTime(0, stopTime);
                masterDrone.gain.linearRampToValueAtTime(0, stopTime);
                setTimeout(() => {
                    oscL.stop();
                    oscR.stop();
                    drone.stop();
                    oscL.disconnect();
                    oscR.disconnect();
                    drone.disconnect();
                }, 1000);
            }
        };
    }
}
window.audioEngine = new SymphonyAudio();
