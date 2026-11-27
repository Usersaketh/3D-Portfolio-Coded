/**
 * Ambient Studio Audio Controller
 * Supports a replaceable local audio file at `/public/audio/ambient.mp3` (served as `/audio/ambient.mp3`)
 * with zero-404 Vite discovery and a gentle procedural Web Audio ambient studio pad fallback.
 * Never autoplays without explicit user interaction.
 */

const discoveredTracks = import.meta.glob('/public/audio/*.{mp3,wav,ogg,m4a}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export interface AmbientAudioStatus {
  mode: 'file' | 'procedural';
  trackLabel: string;
}

export class AmbientAudioController {
  private audioEl: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscNodes: OscillatorNode[] = [];
  private chordTimer: number | null = null;
  private isPlaying = false;
  private volume = 0.45;
  private mode: 'file' | 'procedural' = 'procedural';

  private resolveLocalAudioUrl(): string | null {
    const entries = Object.entries(discoveredTracks);
    if (entries.length === 0) return null;
    const preferred = entries.find(([key]) => key.endsWith('ambient.mp3'));
    return preferred ? preferred[1] : entries[0][1];
  }

  public getStatus(): AmbientAudioStatus {
    const url = this.resolveLocalAudioUrl();
    if (url) {
      return { mode: 'file', trackLabel: 'Studio Track (/audio/ambient.mp3)' };
    }
    return { mode: 'procedural', trackLabel: 'Warm Studio Synth Pad' };
  }

  public async setPlaying(play: boolean, volume: number): Promise<boolean> {
    this.volume = Math.max(0, Math.min(1, volume));
    if (play === this.isPlaying) {
      this.setVolume(this.volume);
      return this.isPlaying;
    }

    if (!play) {
      this.stop();
      return false;
    }

    const localUrl = this.resolveLocalAudioUrl();
    if (localUrl) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio(localUrl);
          this.audioEl.loop = true;
        }
        this.audioEl.volume = this.volume;
        await this.audioEl.play();
        this.mode = 'file';
        this.isPlaying = true;
        return true;
      } catch {
        // Gracefully fall back to procedural studio ambiance if file fails to play
        this.audioEl = null;
      }
    }

    this.startProceduralPad();
    this.mode = 'procedural';
    this.isPlaying = true;
    return true;
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.mode === 'file' && this.audioEl) {
      this.audioEl.volume = this.volume;
    }
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setTargetAtTime(
        this.volume * 0.14,
        this.audioCtx.currentTime,
        0.08,
      );
    }
  }

  private startProceduralPad() {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.audioCtx) {
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume();
    }

    this.clearProceduralNodes();

    const ctx = this.audioCtx;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    gain.gain.setTargetAtTime(this.volume * 0.14, ctx.currentTime, 0.35);

    filter.connect(gain);
    gain.connect(ctx.destination);
    this.masterGain = gain;

    // Gentle major-9 studio chord progression (Fmaj9 -> Cmaj9 -> Dm9 -> Am11)
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [130.81, 196.0, 246.94, 293.66],
      [146.83, 220.0, 261.63, 329.63],
      [110.0, 164.81, 220.0, 293.66],
    ];
    let chordIdx = 0;

    this.oscNodes = chords[0].map((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      const voiceGain = ctx.createGain();
      voiceGain.gain.value = i === 0 ? 0.36 : 0.21;
      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start();
      return osc;
    });

    this.chordTimer = window.setInterval(() => {
      if (!this.audioCtx || this.oscNodes.length === 0) return;
      chordIdx = (chordIdx + 1) % chords.length;
      const targetChord = chords[chordIdx];
      this.oscNodes.forEach((osc, idx) => {
        osc.frequency.setTargetAtTime(
          targetChord[idx],
          this.audioCtx!.currentTime,
          0.6,
        );
      });
    }, 4800);
  }

  private clearProceduralNodes() {
    if (this.chordTimer !== null) {
      clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    this.oscNodes.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
    this.oscNodes = [];
  }

  public stop() {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.audioCtx.currentTime, 0.08);
    }
    window.setTimeout(() => {
      if (!this.isPlaying) {
        this.clearProceduralNodes();
      }
    }, 150);
  }

  public dispose() {
    this.stop();
    this.clearProceduralNodes();
    if (this.audioCtx) {
      void this.audioCtx.close();
      this.audioCtx = null;
    }
  }
}
