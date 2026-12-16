/**
 * Native HTML5 MP3 Music Player — "Kita Lewati Berdua" by Overnight
 * Plays the bundled local MP3 (`assets/audio/kita-lewati-berdua.mp3`) directly with
 * smooth fade-in, looping, seekable progress bar, custom MP3 replacement support,
 * and a delicate Web Audio chime for the wax-sealed love letter envelope.
 */
(function (global) {
  'use strict';

  const DEFAULT_TRACK_SRC = 'assets/audio/kita-lewati-berdua.mp3';

  class AnniversaryMusicPlayer {
    constructor() {
      this.isPlaying = false;
      this.isMuted = false;
      this.trackName = 'Kita Lewati Berdua';
      this.artistName = 'Overnight';
      this.targetVolume = 0.8;
      this.fadeTimer = null;

      this.audioEl = new Audio(DEFAULT_TRACK_SRC);
      this.audioEl.preload = 'auto';
      this.audioEl.loop = true;
      this.audioEl.volume = this.targetVolume;
      this.objectUrl = null;

      this.chimeCtx = null;
      this.listeners = new Set();
      this.progressListeners = new Set();

      this.audioEl.addEventListener('play', () => {
        this.isPlaying = true;
        this.emit();
      });

      this.audioEl.addEventListener('pause', () => {
        this.isPlaying = false;
        this.emit();
      });

      this.audioEl.addEventListener('timeupdate', () => this._emitProgress());
      this.audioEl.addEventListener('loadedmetadata', () => this._emitProgress());
    }

    onChange(fn) {
      this.listeners.add(fn);
      fn(this.getState());
    }

    onProgress(fn) {
      this.progressListeners.add(fn);
      this._emitProgress();
    }

    emit() {
      const state = this.getState();
      this.listeners.forEach((fn) => fn(state));
    }

    _emitProgress() {
      const current = this.audioEl.currentTime || 0;
      const duration = Number.isFinite(this.audioEl.duration) ? this.audioEl.duration : 0;
      const pct = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;
      const payload = { current, duration, pct };
      this.progressListeners.forEach((fn) => fn(payload));
    }

    getState() {
      return {
        isPlaying: this.isPlaying,
        isMuted: this.isMuted,
        trackName: this.trackName,
        artistName: this.artistName
      };
    }

    loadCustomFile(file) {
      if (!file) return;
      if (this.objectUrl) {
        URL.revokeObjectURL(this.objectUrl);
      }
      this.objectUrl = URL.createObjectURL(file);
      this.audioEl.src = this.objectUrl;
      this.trackName = file.name.replace(/\.[^/.]+$/, '').slice(0, 30);
      this.artistName = 'Lagu Pilihanmu';
      this.play();
    }

    seekPercent(pct) {
      const duration = this.audioEl.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      const clamped = Math.max(0, Math.min(100, pct));
      this.audioEl.currentTime = (clamped / 100) * duration;
      this._emitProgress();
    }

    _fadeIn() {
      if (this.fadeTimer) clearInterval(this.fadeTimer);
      if (this.isMuted) return;
      let vol = 0.08;
      this.audioEl.volume = vol;
      this.fadeTimer = setInterval(() => {
        vol = Math.min(this.targetVolume, vol + 0.09);
        this.audioEl.volume = vol;
        if (vol >= this.targetVolume) {
          clearInterval(this.fadeTimer);
          this.fadeTimer = null;
        }
      }, 45);
    }

    async play() {
      try {
        this.audioEl.muted = this.isMuted;
        const wasPaused = this.audioEl.paused;
        await this.audioEl.play();
        if (wasPaused) this._fadeIn();
        this.isPlaying = true;
        this.emit();
      } catch (_) {
        this.isPlaying = false;
        this.emit();
      }
    }

    pause() {
      if (this.fadeTimer) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
      this.audioEl.pause();
      this.isPlaying = false;
      this.emit();
    }

    toggle() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.play();
      }
    }

    toggleMute() {
      this.isMuted = !this.isMuted;
      this.audioEl.muted = this.isMuted;
      this.emit();
    }

    // Soft sparkle chime when opening the wax-sealed envelope or celebrating
    playEnvelopeChime() {
      if (this.isMuted) return;
      try {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return;
        if (!this.chimeCtx) this.chimeCtx = new AudioCtx();
        if (this.chimeCtx.state === 'suspended') this.chimeCtx.resume();

        const now = this.chimeCtx.currentTime + 0.02;
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
          const osc = this.chimeCtx.createOscillator();
          const gain = this.chimeCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.085);
          gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
          gain.gain.linearRampToValueAtTime(0.06, now + idx * 0.085 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 1.25);
          osc.connect(gain);
          gain.connect(this.chimeCtx.destination);
          osc.start(now + idx * 0.085);
          osc.stop(now + idx * 0.085 + 1.3);
        });
      } catch (_) {}
    }
  }

  global.AnniversaryMusicPlayer = AnniversaryMusicPlayer;
})(window);
