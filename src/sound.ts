let audio: AudioContext | undefined;
let on = true;
export function enable(value: boolean) {
  on = value;
  if (!on) audio?.suspend();
  else audio?.resume();
}
export function play(kind = "click") {
  if (!on || !window.AudioContext) return;
  try {
    const a = (audio ??= new AudioContext());
    if (a.state === "suspended") void a.resume();
    const tone = (
      hz: number,
      d: number,
      delay = 0,
      volume = 0.05,
      noise = false,
    ) => {
      const t = a.currentTime + delay,
        g = a.createGain();
      g.connect(a.destination);
      g.gain.setValueAtTime(volume, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      if (noise) {
        const b = a.createBuffer(1, Math.ceil(a.sampleRate * d), a.sampleRate);
        const data = b.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const s = a.createBufferSource(),
          f = a.createBiquadFilter();
        f.frequency.value = hz;
        s.buffer = b;
        s.connect(f);
        f.connect(g);
        s.start(t);
      } else {
        const o = a.createOscillator();
        o.frequency.setValueAtTime(hz, t);
        o.connect(g);
        o.start(t);
        o.stop(t + d);
      }
    };
    if (kind === "ok") {
      tone(587, 0.28);
      tone(880, 0.4, 0.13, 0.035);
    } else if (kind === "roll") {
      tone(109, 0.19, 0, 0.024);
      tone(1450, 0.19, 0, 0.046, true);
      tone(228, 0.09, 0.02, 0.012);
    } else if (kind === "rip") {
      for (let i = 0; i < 13; i++)
        tone(1800 + Math.random() * 4000, 0.085, i * 0.014, 0.09, true);
    } else {
      tone(2500, 0.05, 0, 0.16, true);
      tone(kind === "key" ? 140 : 320, 0.085, 0, 0.06);
      tone(1200, 0.04, 0.065, 0.11, true);
    }
  } catch {
    /* silent fallback */
  }
}
