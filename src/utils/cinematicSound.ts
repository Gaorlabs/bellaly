/**
 * Sonido cinematográfico de bienvenida — BELLALY Huancayo Perú.
 * Sintetizado 100% en tiempo real mediante Web Audio API para cero latencia,
 * sin descargas de archivos pesados y disponible offline en PWA.
 *
 * Composición armónica de lujo:
 * 1. Swell de contrabajos y chelos cálidos (55 Hz a 110 Hz con filtro pasobajo aterciopelado).
 * 2. Acorde orquestal noble (acorde mayor cinematográfico enriquecido con armónicos suaves).
 * 3. Shimmer etéreo de campanas de cristal (1600 Hz a 3200 Hz) al trazarse el arco luminoso.
 * 4. Bloom de salida suave al elevarse el telón hacia la boutique.
 */

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function playCinematicIntroSound(): () => void {
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.connect(ctx.destination);

  // Ramp maestro suave
  masterGain.gain.exponentialRampToValueAtTime(0.38, now + 0.9);
  masterGain.gain.setValueAtTime(0.38, now + 2.5);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

  const activeNodes: (OscillatorNode | AudioNode)[] = [masterGain];

  // 1. Swell grave cinematográfico (Cuerpo orquestal / Cello & Sub-Bass)
  try {
    const subOsc = ctx.createOscillator();
    const subFilter = ctx.createBiquadFilter();
    const subGain = ctx.createGain();

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(55, now); // A1 profundo
    subOsc.frequency.exponentialRampToValueAtTime(82.4, now + 1.8); // Sube a E2

    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(140, now);
    subFilter.frequency.linearRampToValueAtTime(280, now + 1.6);
    subFilter.frequency.exponentialRampToValueAtTime(80, now + 3.6);

    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.exponentialRampToValueAtTime(0.48, now + 0.8);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.7);

    subOsc.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(masterGain);

    subOsc.start(now);
    subOsc.stop(now + 3.8);
    activeNodes.push(subOsc, subFilter, subGain);
  } catch {}

  // 2. Acorde orquestal de lujo (Tríada cinematográfica aterciopelada: 164.8Hz, 207.65Hz, 246.9Hz, 329.6Hz)
  const chordFreqs = [164.81, 207.65, 246.94, 329.63, 493.88];
  chordFreqs.forEach((freq, idx) => {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * 0.992, now); // Leve detune orgánico
      osc.frequency.linearRampToValueAtTime(freq, now + 0.8);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(850, now + 1.4);
      filter.frequency.exponentialRampToValueAtTime(260, now + 3.6);

      const delayStagger = 0.15 + idx * 0.08;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.18 / (idx + 1), now + delayStagger + 0.6);
      gain.gain.setValueAtTime(0.18 / (idx + 1), now + 2.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.7);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      osc.start(now + delayStagger);
      osc.stop(now + 3.8);
      activeNodes.push(osc, filter, gain);
    } catch {}
  });

  // 3. Shimmer de cristal celestial (sincronizado con el arco de luz y letras B E L L A L Y)
  const shimmerNotes = [880, 1174.66, 1318.51, 1760, 2093, 2637];
  shimmerNotes.forEach((freq, idx) => {
    try {
      const chimeOsc = ctx.createOscillator();
      const chimeGain = ctx.createGain();

      chimeOsc.type = 'sine';
      chimeOsc.frequency.setValueAtTime(freq, now);

      const startTime = now + 0.7 + idx * 0.14;
      chimeGain.gain.setValueAtTime(0.0001, now);
      chimeGain.gain.setValueAtTime(0.0001, startTime);
      chimeGain.gain.exponentialRampToValueAtTime(0.045, startTime + 0.08);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.2);

      chimeOsc.connect(chimeGain);
      chimeGain.connect(masterGain);

      chimeOsc.start(startTime);
      chimeOsc.stop(startTime + 1.3);
      activeNodes.push(chimeOsc, chimeGain);
    } catch {}
  });

  // Retorna función para silenciar en caso de skip
  return () => {
    try {
      const stopNow = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(stopNow);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopNow + 0.15);
    } catch {}
  };
}
