export function playTone(
  context: AudioContext,
  hz: number,
  end: number,
  seconds: number,
  delay: number,
  level: number,
  type: OscillatorType,
) {
  const osc = context.createOscillator(),
    gain = context.createGain();
  const t = context.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + seconds);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(level, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(context.destination);
  osc.start(t);
  osc.stop(t + seconds);
}
