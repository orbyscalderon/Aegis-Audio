// ====================================================================
// AEGIS AUDIO — Client-Side Audio Feature Extractor
// Uses Web Audio API to decode and analyze real audio characteristics
// ====================================================================

export interface AudioFeatures {
  // === TIME DOMAIN ===
  rmsLevel: number
  peakLevel: number
  dynamicRangeDb: number
  dynamicRangeScore: number     // 0-100, higher = more compressed (AI-like)

  // === ENERGY ANALYSIS ===
  energyVariance: number        // Coefficient of variation of frame RMS
  energyConsistency: number     // 0-100, higher = more consistent (AI-like)

  // === STEREO ===
  stereoCorrelation: number     // -1 to 1
  stereoWidthScore: number      // 0-100, higher = more AI-like stereo

  // === TRANSIENTS ===
  transientDensity: number      // attacks per second
  transientScore: number        // 0-100, higher = fewer transients (AI-like)

  // === NOISE ===
  noiseFloorDb: number          // Noise floor in dBFS
  noiseFloorScore: number       // 0-100, higher = noisier (AI-like)

  // === SPECTRAL (simplified) ===
  zcr: number                   // Zero crossing rate (crossings/sec)
  diffEnergy: number            // Average sample-to-sample difference
  spectralFlatnessEst: number   // 0-1 estimated flatness

  // === CLIPPING ===
  clippingScore: number         // 0-100

  // === METADATA ===
  duration: number
  sampleRate: number
  channels: number

  // === COMPOSITE ===
  aiProbability: number         // 0-100 weighted composite
}

// ====================================================================
// HELPERS
// ====================================================================

function computeRms(data: Float32Array, start: number, end: number): number {
  let sum = 0
  const len = end - start
  if (len <= 0) return 0
  for (let i = start; i < end; i++) sum += data[i] * data[i]
  return Math.sqrt(sum / len)
}

/** Piecewise linear scoring: [threshold_low, threshold_mid, threshold_high] → [100, 50, 0] */
function piecewiseScore(value: number, thresholds: [number, number, number]): number {
  const [low, mid, high] = thresholds
  if (value <= low) return 100
  if (value <= mid) return 100 - ((value - low) / (mid - low)) * 50
  if (value <= high) return 50 - ((value - mid) / (high - mid)) * 50
  return 0
}

/** Inverse piecewise: high value → high score */
function piecewiseScoreInv(value: number, thresholds: [number, number, number]): number {
  return 100 - piecewiseScore(value, thresholds)
}

// ====================================================================
// MAIN EXTRACTION
// ====================================================================

export async function extractAudioFeatures(file: File): Promise<AudioFeatures | null> {
  try {
    // Decode audio
    const arrayBuffer = await file.arrayBuffer()
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null

    const audioContext = new AudioCtx()
    let audioBuffer: AudioBuffer
    try {
      audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
    } catch {
      await audioContext.close()
      return null
    }
    await audioContext.close()

    const sampleRate = audioBuffer.sampleRate
    const duration = audioBuffer.duration
    const channels = audioBuffer.numberOfChannels
    const left = audioBuffer.getChannelData(0)
    const right = channels > 1 ? audioBuffer.getChannelData(1) : left
    const length = left.length

    // Skip silence at start/end (first and last 8%)
    const margin = Math.floor(length * 0.08)
    const analysisStart = margin
    const analysisEnd = length - margin
    const analysisLen = analysisEnd - analysisStart

    if (analysisLen < sampleRate) {
      // Audio too short for meaningful analysis (< 1 second of content)
      return null
    }

    // ====================================================================
    // 1. BASIC LEVELS
    // ====================================================================
    let peak = 0
    let sumSq = 0
    for (let i = analysisStart; i < analysisEnd; i++) {
      const abs = Math.abs(left[i])
      if (abs > peak) peak = abs
      sumSq += left[i] * left[i]
    }
    const rmsLevel = Math.sqrt(sumSq / analysisLen)
    const peakLevel = peak

    // ====================================================================
    // 2. FRAME-LEVEL RMS ANALYSIS (50ms windows)
    // ====================================================================
    const windowMs = 50
    const windowSize = Math.floor(sampleRate * windowMs / 1000)
    const numFrames = Math.floor(analysisLen / windowSize)
    const frameRms: number[] = []

    for (let w = 0; w < numFrames; w++) {
      const start = analysisStart + w * windowSize
      frameRms.push(computeRms(left, start, start + windowSize))
    }

    // Filter out silence frames (< -60 dBFS)
    const silenceThreshold = 0.001
    const activeFrames = frameRms.filter(r => r > silenceThreshold)
    if (activeFrames.length < 10) return null // Not enough signal

    // Dynamic range: 95th percentile (peak) vs 10th percentile (noise floor)
    const sortedRms = [...activeFrames].sort((a, b) => a - b)
    const idx95 = Math.floor(sortedRms.length * 0.95)
    const idx10 = Math.max(0, Math.floor(sortedRms.length * 0.10))
    const peakRms = sortedRms[Math.min(idx95, sortedRms.length - 1)]
    const noiseRms = sortedRms[idx10]
    const dynamicRangeDb = 20 * Math.log10(Math.max(peakRms, 1e-10) / Math.max(noiseRms, 1e-10))

    // Score: AI audio tends to have 5-12 dB DR; human tends to have 15-40+ dB
    // AI → high score, Human → low score
    const dynamicRangeScore = piecewiseScore(dynamicRangeDb, [8, 15, 30])

    // ====================================================================
    // 3. ENERGY CONSISTENCY (Coefficient of Variation)
    // ====================================================================
    const meanRms = activeFrames.reduce((a, b) => a + b, 0) / activeFrames.length
    const variance = activeFrames.reduce((sum, r) => sum + (r - meanRms) ** 2, 0) / activeFrames.length
    const stdDev = Math.sqrt(variance)
    const coeffOfVariation = meanRms > 0 ? stdDev / meanRms : 0

    // AI tends to have CV 0.3-0.7 (consistent); Human tends to have CV 0.6-1.5 (variable)
    const energyConsistency = piecewiseScoreInv(coeffOfVariation, [0.3, 0.7, 1.2])

    // ====================================================================
    // 4. NOISE FLOOR
    // ====================================================================
    const noiseFloorDb = 20 * Math.log10(Math.max(noiseRms, 1e-10))

    // AI tends to have noise floor -50 to -38 dBFS; Human tends to be -65 to -55 dBFS
    const noiseFloorScore = piecewiseScoreInv(noiseFloorDb, [-65, -50, -38])

    // ====================================================================
    // 5. TRANSIENT ANALYSIS
    // ====================================================================
    let transientCount = 0
    for (let i = 1; i < activeFrames.length; i++) {
      const prevRms = activeFrames[i - 1]
      const currRms = activeFrames[i]
      // Sudden increase > 40% above previous frame
      if (currRms > prevRms * 1.4 && currRms > meanRms * 0.4) {
        transientCount++
      }
    }
    const transientDensity = transientCount / (duration || 1)

    // AI tends to have 2-6 transients/sec; Human tends to have 6-20+ transients/sec
    const transientScore = piecewiseScore(transientDensity, [3, 7, 14])

    // ====================================================================
    // 6. STEREO ANALYSIS
    // ====================================================================
    let stereoCorr = 1
    if (channels > 1 && left !== right) {
      // Sample every Nth sample for performance (~10k samples)
      const step = Math.max(1, Math.floor(analysisLen / 10000))
      let sumLR = 0, sumL = 0, sumR = 0, sumL2 = 0, sumR2 = 0
      let count = 0
      for (let i = analysisStart; i < analysisEnd; i += step) {
        const l = left[i], r = right[i]
        sumLR += l * r
        sumL += l
        sumR += r
        sumL2 += l * l
        sumR2 += r * r
        count++
      }
      const numerator = sumLR - (sumL * sumR) / count
      const denominator = Math.sqrt(
        Math.max(0, (sumL2 - sumL * sumL / count)) * Math.max(0, (sumR2 - sumR * sumR / count))
      )
      stereoCorr = denominator > 0 ? Math.max(-1, Math.min(1, numerator / denominator)) : 1
    }

    // AI tends to have very high correlation (>0.92) — synthetic/mono-ish stereo
    // Human tends to have moderate correlation (0.3-0.8) — natural room/stereo mic
    // DAW tends to have moderate-high (0.5-0.85) — panned instruments
    const stereoWidthScore = piecewiseScoreInv(
      Math.abs(stereoCorr),
      [0.3, 0.65, 0.92]
    )

    // ====================================================================
    // 7. CLIPPING ANALYSIS
    // ====================================================================
    let clipCount = 0
    const clipThreshold = 0.995
    const clipStep = Math.max(1, Math.floor(analysisLen / 50000))
    const clipSamples = Math.ceil(analysisLen / clipStep)
    for (let i = analysisStart; i < analysisEnd; i += clipStep) {
      if (Math.abs(left[i]) > clipThreshold) clipCount++
    }
    const clippingRatio = clipCount / clipSamples

    // AI can have 0.1-2% clipping; Well-mastered human audio < 0.1%
    const clippingScore = piecewiseScore(clippingRatio * 100, [0.1, 0.5, 2.0])

    // ====================================================================
    // 8. SPECTRAL FEATURES (simplified from waveform)
    // ====================================================================
    let zeroCrossings = 0
    let diffSum = 0
    const specStep = Math.max(1, Math.floor(analysisLen / 50000))
    const specSamples = Math.ceil(analysisLen / specStep)
    for (let i = analysisStart + specStep; i < analysisEnd; i += specStep) {
      const prev = left[i - specStep]
      const curr = left[i]
      if ((curr >= 0) !== (prev >= 0)) zeroCrossings++
      diffSum += Math.abs(curr - prev)
    }
    const zcr = zeroCrossings / (duration || 1)
    const diffEnergy = diffSum / specSamples

    // Spectral flatness estimate: high diffEnergy relative to total = more high-freq = flatter
    const totalEnergy = rmsLevel > 0 ? rmsLevel * rmsLevel : 1e-10
    const spectralFlatnessEst = Math.min(1, (diffEnergy * diffEnergy) / (totalEnergy * 6))
    const flatnessScore = piecewiseScore(spectralFlatnessEst, [0.05, 0.15, 0.4])

    // ====================================================================
    // 9. COMPOSITE AI PROBABILITY
    // ====================================================================
    // Weights based on discriminating power:
    // - Dynamic range: strongest indicator (AI compresses heavily)
    // - Energy consistency: AI maintains consistent levels
    // - Noise floor: AI has characteristic noise patterns
    // - Transients: AI smooths out attacks
    // - Stereo: AI generates synthetic stereo
    // - Clipping: AI artifacts
    // - Flatness: AI has less pure harmonics

    const weights = {
      dynamicRange: 0.22,
      consistency: 0.18,
      noise: 0.16,
      transient: 0.14,
      stereo: 0.12,
      clipping: 0.08,
      flatness: 0.10,
    }

    const rawAiProb =
      dynamicRangeScore * weights.dynamicRange +
      energyConsistency * weights.consistency +
      noiseFloorScore * weights.noise +
      transientScore * weights.transient +
      stereoWidthScore * weights.stereo +
      clippingScore * weights.clipping +
      flatnessScore * weights.flatness

    // Duration-based confidence adjustment
    // Short clips (< 15s) are less reliable → pull toward 50
    const durationReliability = Math.min(1, duration / 30) // 0 to 1, full at 30s+
    const adjustedProb = rawAiProb * durationReliability + 50 * (1 - durationReliability)

    const aiProbability = Math.max(0, Math.min(100, Math.round(adjustedProb)))

    return {
      rmsLevel: Math.round(rmsLevel * 1000) / 1000,
      peakLevel: Math.round(peakLevel * 1000) / 1000,
      dynamicRangeDb: Math.round(dynamicRangeDb * 10) / 10,
      dynamicRangeScore: Math.round(dynamicRangeScore),
      energyVariance: Math.round(coeffOfVariation * 100) / 100,
      energyConsistency: Math.round(energyConsistency),
      stereoCorrelation: Math.round(stereoCorr * 100) / 100,
      stereoWidthScore: Math.round(stereoWidthScore),
      transientDensity: Math.round(transientDensity * 100) / 100,
      transientScore: Math.round(transientScore),
      noiseFloorDb: Math.round(noiseFloorDb * 10) / 10,
      noiseFloorScore: Math.round(noiseFloorScore),
      clippingScore: Math.round(clippingScore),
      zcr: Math.round(zcr),
      diffEnergy: Math.round(diffEnergy * 10000) / 10000,
      spectralFlatnessEst: Math.round(spectralFlatnessEst * 100) / 100,
      duration: Math.round(duration * 10) / 10,
      sampleRate,
      channels,
      aiProbability,
    }
  } catch (e) {
    console.error('[Aegis] Audio feature extraction failed:', e)
    return null
  }
}
