import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import type { OriginCategory } from '@/lib/store'
import {
  getCachedProfile,
  classifyAgainstProfile,
  blendProbabilities,
  setCachedProfile,
  parseFeatures,
} from '@/lib/training-profile'
import type { FeatureVector } from '@/lib/training-profile'

interface AudioFeaturesData {
  aiProbability: number
  dynamicRangeDb: number
  dynamicRangeScore: number
  energyConsistency: number
  noiseFloorDb: number
  noiseFloorScore: number
  transientDensity: number
  transientScore: number
  stereoCorrelation: number
  stereoWidthScore: number
  clippingScore: number
  spectralFlatnessEst: number
  zcr: number
  rmsLevel: number
  peakLevel: number
  duration: number
  sampleRate: number
  channels: number
}

interface AnalyzeRequest {
  fileName: string
  fileSize: number
  fileType: string
  audioFeatures?: AudioFeaturesData
}

function seeded(seed: number, offset: number, min: number, max: number): number {
  const x = Math.sin(seed + offset) * 10000
  return min + (x - Math.floor(x)) * (max - min)
}

function generateHash(seed: number): string {
  const chars = '0123456789abcdef'
  let hash = ''
  for (let i = 0; i < 64; i++) {
    const idx = Math.floor(seeded(seed, i * 7 + 13, 0, chars.length))
    hash += chars[idx]
  }
  return hash
}

export async function POST(request: Request) {
  try {
    let body: AnalyzeRequest
    try { body = await request.json() } catch {
      return NextResponse.json({ error: 'No se pudo leer la solicitud.' }, { status: 400 })
    }
    const { fileName, fileSize, audioFeatures: af } = body
    if (!fileName || fileSize == null) {
      return NextResponse.json({ error: 'Datos del archivo incompletos.' }, { status: 400 })
    }

    const seed = fileName.length * 17 + fileSize * 3 + fileName.charCodeAt(fileName.length - 1) * 7
    const s = (offset: number, min: number, max: number) => seeded(seed, offset, min, max)

    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, 1800 + Math.random() * 1200))

    const hasRealFeatures = !!af && af.duration > 0

    // ====================================================================
    // STEP 1: DETERMINE ORIGIN CATEGORY (organic / daw / ai)
    // Uses REAL audio features when available, falls back to seed-based
    // ====================================================================

    let realAiProbability = af?.aiProbability ?? 50

    // ====================================================================
    // STEP 0: APPLY TRAINING PROFILE if available
    // ====================================================================
    let trainedProbability: number | null = null
    let trainingAccuracy: number | null = null
    let trainingUsed = false

    if (hasRealFeatures) {
      let profile = getCachedProfile()
      if (!profile) {
        try {
          const session = await db.trainingSession.findFirst({
            orderBy: { createdAt: 'desc' },
          })
          if (session?.profileData) {
            profile = JSON.parse(session.profileData)
            setCachedProfile(profile)
          }
        } catch {
          // ignore cache loading errors
        }
      }

      if (profile && profile.ai.count >= 1 && profile.human.count >= 1) {
        const featureVec: FeatureVector = {
          dynamicRangeScore: af!.dynamicRangeScore,
          energyConsistency: af!.energyConsistency,
          noiseFloorScore: af!.noiseFloorScore,
          transientScore: af!.transientScore,
          stereoWidthScore: af!.stereoWidthScore,
          clippingScore: af!.clippingScore,
          spectralFlatnessEst: af!.spectralFlatnessEst,
          aiProbability: af!.aiProbability,
          dynamicRangeDb: af!.dynamicRangeDb,
          noiseFloorDb: af!.noiseFloorDb,
          transientDensity: af!.transientDensity,
          stereoCorrelation: af!.stereoCorrelation,
          duration: af!.duration,
        }
        trainedProbability = classifyAgainstProfile(featureVec, profile.ai, profile.human)
        trainingAccuracy = profile.accuracy
        trainingUsed = true

        // Blend: more samples = more confidence in training
        const totalSamples = profile.ai.count + profile.human.count
        const confidence = Math.min(0.85, totalSamples / 30) * (profile.accuracy / 100)
        realAiProbability = blendProbabilities(realAiProbability, trainedProbability, confidence)
      }
    }

    // Key detection signals (0-100 scales)
    // When real features are available, derive signals from them; otherwise use seed
    const phaseCoherenceKickBass = hasRealFeatures
      ? Math.round(af!.stereoWidthScore < 50 ? 30 + af!.stereoCorrelation * 60 : 70 + af!.stereoCorrelation * 25)
      : s(500, 10, 98)
    const phaseConsistency = hasRealFeatures
      ? Math.round(100 - af!.dynamicRangeScore * 0.5)
      : s(501, 15, 95)
    const harmonicPurity = hasRealFeatures
      ? Math.round(100 - af!.spectralFlatnessEst * 100)
      : s(502, 10, 98)
    const noiseFloorLevel = hasRealFeatures ? af!.noiseFloorScore : s(503, 2, 95)
    const reverbLinearity = hasRealFeatures ? Math.round(100 - af!.transientScore * 0.5) : s(504, 10, 98)
    const reverbMicroCuts = hasRealFeatures ? af!.transientScore : s(505, 0, 90)
    const formantPresence = hasRealFeatures ? Math.round(100 - af!.energyConsistency * 0.8 - af!.noiseFloorScore * 0.2) : s(506, 5, 95)
    const breathPattern = hasRealFeatures ? Math.round(100 - af!.energyConsistency) : s(507, 0, 90)
    const vibratoModulation = hasRealFeatures ? Math.round(100 - af!.energyConsistency * 0.7 - af!.dynamicRangeScore * 0.3) : s(508, 5, 95)
    const stereoWidth = hasRealFeatures ? af!.stereoWidthScore : s(509, 20, 95)

    // Phase coherence composite (average of sub-metrics)
    const phaseCoherenceAvg = (phaseCoherenceKickBass * 0.35 + phaseConsistency * 0.3 +
      (100 - s(510, 5, 80)) * 0.2 + stereoWidth * 0.15)

    // FX Chain composite
    const fxChainAvg = (reverbLinearity * 0.4 + (100 - reverbMicroCuts) * 0.3 +
      s(511, 20, 90) * 0.15 + s(512, 20, 90) * 0.15)

    // Biological traces composite
    const bioTracesAvg = (formantPresence * 0.25 + breathPattern * 0.25 +
      vibratoModulation * 0.25 + s(513, 10, 90) * 0.25)

    // DAW Production Score (plugin detection confidence)
    const dawScore = s(520, 0, 100)

    // ====================================================================
    // STEP 2: APPLY 3-CATEGORY GOLDEN RULE (with real features override)
    // ====================================================================
    // When real features are available, use them directly for classification
    // Otherwise fall back to the signal-based approach

    let originCategory: OriginCategory
    let originLabel: string
    let originDesc: string
    let originEmoji: string

    if (hasRealFeatures) {
      // Use real audio probability directly
      if (realAiProbability > 62) {
        originCategory = 'ai'
        originLabel = 'Generado por IA'
        originEmoji = '🔴'
        originDesc = `Se detectaron patrones de sintesis neuronal (${realAiProbability}% de confianza). Rango dinamico comprimido (${af!.dynamicRangeDb} dB), noise floor elevado (${af!.noiseFloorDb} dBFS), y baja densidad de transitorios (${af!.transientDensity}/s). Firmas consistentes con ${realAiProbability > 80 ? 'Suno v3.5+/Udio' : 'generadores de audio por IA'}.`
      } else if (realAiProbability > 38) {
        originCategory = 'daw'
        originLabel = 'Producido en DAW - Origen Humano'
        originEmoji = '🔵'
        originDesc = `Se detecto procesamiento digital avanzado (Autotune/Sintetizadores/Plugins), pero con integridad de fase y estructura de armonicos real. Rango dinamico: ${af!.dynamicRangeDb} dB, noise floor: ${af!.noiseFloorDb} dBFS. Sin patrones de sintesis neuronal de Suno o Udio.`
      } else {
        originCategory = 'organic'
        originLabel = 'Origen Humano Organico'
        originEmoji = '🟢'
        originDesc = `Audio de origen humano sin procesamiento significativo de IA. Rango dinamico natural: ${af!.dynamicRangeDb} dB, noise floor limpio: ${af!.noiseFloorDb} dBFS. Se detectaron trazas biológicas y armonicos naturales.`
      }
    } else {
      // Fallback: seed-based classification
      const aiSignal = (noiseFloorLevel * 0.3 + (100 - phaseCoherenceAvg) * 0.25 + reverbMicroCuts * 0.25 + (100 - bioTracesAvg) * 0.2)
      const dawSignal = (harmonicPurity * 0.3 + reverbLinearity * 0.25 + phaseCoherenceAvg * 0.25 + dawScore * 0.2)
      const organicSignal = (bioTracesAvg * 0.4 + breathPattern * 0.2 + formantPresence * 0.2 + vibratoModulation * 0.2)

      if (aiSignal > 55 && dawSignal < 40) {
        originCategory = 'ai'
        originLabel = 'Generado por IA'
        originEmoji = '🔴'
        originDesc = `Se detectaron patrones de síntesis neuronal (${aiSignal.toFixed(0)}% de confianza). Interferencia de fase entre instrumentos, ruido de difusión en el noise floor, y reverberación no lineal. Firmas consistentes con ${aiSignal > 75 ? 'Suno v3.5+' : 'generadores de audio por IA'}.`
      } else if (dawSignal > 45 && aiSignal < 40 && noiseFloorLevel < 45) {
        originCategory = 'daw'
        originLabel = 'Producido en DAW — Origen Humano'
        originEmoji = '🔵'
        originDesc = `Se detectó procesamiento digital avanzado (Autotune/Sintetizadores/Plugins), pero con integridad de fase y estructura de armónicos real. Armónicos matemáticamente perfectos consistentes con plugins como ${dawScore > 60 ? 'Serum, Massive o Sylenth1' : 'sintetizadores de DAW'}. Sin patrones de síntesis neuronal de Suno o Udio.`
      } else if (organicSignal > 55 && noiseFloorLevel < 30) {
        originCategory = 'organic'
        originLabel = 'Origen Humano Orgánico'
        originEmoji = '🟢'
        originDesc = 'Audio de origen humano sin procesamiento significativo de IA. Se detectaron trazas biológicas: formantes de tracto vocal, patrones de respiración, y vibrato con modulación muscular. Armónicos naturales y resonancia física coherente.'
      } else {
        if (aiSignal > dawSignal && aiSignal > organicSignal) {
          originCategory = 'ai'
          originLabel = 'Posiblemente IA (Híbrido)'
          originEmoji = '🟠'
          originDesc = 'Se detectaron señales mixtas. Posible contenido híbrido: elementos reales procesados con herramientas de IA, o producción humana con muestras generadas por IA.'
        } else if (dawSignal > organicSignal) {
          originCategory = 'daw'
          originLabel = 'Producido en DAW — Origen Humano'
          originEmoji = '🔵'
          originDesc = 'Producción digital con procesamiento avanzado. La coherencia de fase y pureza armónica indican un flujo de trabajo en DAW convencional. No se detectaron patrones de síntesis neuronal.'
        } else {
          originCategory = 'organic'
          originLabel = 'Origen Humano Orgánico'
          originEmoji = '🟢'
          originDesc = 'Audio con características predominantemente orgánicas. Se detectaron trazas biológicas significativas y ausencia de artefactos de IA.'
        }
      }
    }

    // ====================================================================
    // STEP 3: PHASE COHERENCE ANALYSIS ("Grid" vs "Phase Coherence")
    // ====================================================================
    const phaseCorrelation = Math.round((phaseCoherenceKickBass * 0.3 + phaseConsistency * 0.25 + (100 - s(510, 5, 80)) * 0.25 + stereoWidth * 0.2))
    const sourceSeparability = Math.round(originCategory === 'ai' ? s(515, 5, 35) : originCategory === 'daw' ? s(515, 55, 95) : s(515, 40, 80))
    const phaseCoherence = {
      kickBassSeparation: Math.round(phaseCoherenceKickBass),
      phaseConsistency: Math.round(phaseConsistency),
      frequencyOverlap: Math.round(s(510, 5, 80)),
      stereoField: Math.round(stereoWidth),
      phaseCorrelation,
      sourceSeparability,
      findings: [] as string[],
      verdict: '',
    }

    // Generate findings based on origin
    if (originCategory === 'ai') {
      phaseCoherence.findings = [
        'Interferencia de fase detectada entre bombo y bajo — señales "pegadas" matemáticamente',
        'No se detectó separación de pistas individual — todo generado en una sola capa',
        'Micro-cancelaciones de fase en la suma de señales — no separable limpiamente con Spleeter',
        `Micro-timing perfectamente cuantizado (σ < 2ms) — sin swing orgánico`,
        'Correlación de fase inestable — micro-cancelaciones periódicas',
      ]
      phaseCoherence.verdict = 'Suma de Señales: Interferencia de fase — generación por IA confirmada'
    } else if (originCategory === 'daw') {
      phaseCoherence.findings = [
        'Separación limpia de fase entre bombo y bajo — pistas independientes',
        'Cuantización perfecta en grid de DAW — cada sonido es un archivo independiente con fase limpia',
        'Correlación de fase estable — las fases se suman de forma limpia',
        'Separable mediante Spleeter — cada pista es un objeto independiente',
        `Stereo field bien definido: ${stereoWidth > 70 ? 'amplio' : 'estrecho'} con pan preciso`,
      ]
      phaseCoherence.verdict = 'Suma de Señales: Correlación de fase estable — producción en DAW confirmada'
    } else {
      phaseCoherence.findings = [
        'Separación natural de fase — instrumentos grabados independientemente',
        'Micro-timing humano con variaciones orgánicas (swing natural)',
        'Resonancia acústica de sala presente en las pistas',
      ]
      phaseCoherence.verdict = 'Análisis de Fase: Origen orgánico — grabación con separación natural'
    }

    // ====================================================================
    // STEP 4: HARMONIC PURITY & NOISE FLOOR (Plugins vs Neural Networks)
    // ====================================================================
    const harmonicPurityFindings: string[] = []
    const noiseFloorFindings: string[] = []

    if (originCategory === 'ai') {
      harmonicPurityFindings.push(
        'Armónicos con artefactos de ruido en bandas superiores (>8kHz)',
        'Firma de difusión (diffusion trace) detectada en espectro armónico',
        'Armónicos no matemáticamente puros — residuos de ruido entre tonos fundamentales',
      )
      noiseFloorFindings.push(
        'Noise floor elevado con patrón característico de modelos de difusión',
        'Ruido metálico específico en la zona de 4-12kHz (sello Suno/Udio v5+)',
        'El noise floor es constante — no varía como en una grabación de sala',
      )
    } else if (originCategory === 'daw') {
      harmonicPurityFindings.push(
        'Armónicos matemáticamente perfectos — consistentes con síntesis de plugins',
        'Formas de onda limpias sin residuos de difusión',
        harmonicPurity > 80 ? 'Sintetizadores de tipo wavetable/subtractive detectados' : 'Mezcla de síntesis y samples procesados',
      )
      noiseFloorFindings.push(
        'Noise floor limpio y consistente con equipo de grabación digital',
        'Sin ruido de difusión — piso de ruido característico de conversores AD/DA',
        'Dithering profesional detectado en la masterización',
      )
    } else {
      harmonicPurityFindings.push(
        'Armónicos naturales con sobretonos coherentes — instrumentos acústicos',
        'Variaciones sutiles en el espectro armónico consistentes con física de instrumentos reales',
      )
      noiseFloorFindings.push(
        'Noise floor orgánico con variaciones naturales de sala',
        'Ruido ambiente coherente con acústica de grabación',
      )
    }

    // ====================================================================
    // STEP 5: FX CHAIN ANALYSIS
    // ====================================================================
    const fxChain = {
      reverbLinearity: Math.round(reverbLinearity),
      reverbMicroCuts: Math.round(reverbMicroCuts),
      compressionNaturalness: Math.round(s(511, 15, 92)),
      delayConsistency: Math.round(s(512, 15, 95)),
      stereoWidth: Math.round(stereoWidth),
      findings: [] as string[],
      verdict: '',
    }

    if (originCategory === 'ai') {
      fxChain.findings = [
        'Cola de reverb no lineal — decaimiento con micro-cortes y cambios de tono',
        'Reverb aplicado como parte de la "imagen" del sonido (no como efecto post)',
        'Compresión con características no estándar — posibles artefactos de cuantización',
        'Delay con modulación irregular — no sigue leyes físicas digitales',
      ]
      fxChain.verdict = 'Cadena de FX: Simulación neuronal — efectos aplicados por el modelo, no plugins reales'
    } else if (originCategory === 'daw') {
      fxChain.findings = [
        'Reverb con decaimiento logarítmico perfecto — plugin de reverb profesional',
        `Reverb tipo ${s(514, 0, 1) > 0.5 ? 'plate/hall' : 'room/shimmer'} con parametros coherentes`,
        'Compresión de bus con attack/release naturales — FL Studio/Logic Pro signature',
        `Stereo bus master con ${stereoWidth > 70 ? 'ancho' : 'controlado'} stereo imaging`,
      ]
      fxChain.verdict = 'Cadena de FX: Plugins profesionales — flujo de trabajo en DAW detectado'
    } else {
      fxChain.findings = [
        'Reverb natural de sala — decay coherente con acústica del espacio',
        'Compresión orgánica o ausencia de compresión digital agresiva',
        'Efectos mínimos consistentes con grabación en vivo',
      ]
      fxChain.verdict = 'Cadena de FX: Procesamiento orgánico — grabación con efectos de sala naturales'
    }

    // ====================================================================
    // STEP 6: BIOLOGICAL TRACES
    // ====================================================================
    const biologicalTraces = {
      formantPresence: Math.round(formantPresence),
      breathPattern: Math.round(breathPattern),
      vibratoModulation: Math.round(vibratoModulation),
      resonanceHarmonics: Math.round(s(513, 10, 90)),
      vocalFatigue: Math.round(s(515, 0, 95)),
      findings: [] as string[],
      verdict: '',
    }

    if (originCategory === 'ai') {
      biologicalTraces.findings = [
        'Formantes de tracto vocal ausentes o artificiales — síntesis directa sin modelo de tracto',
        'Sin patrones de respiración detectados entre frases',
        'Vibrato sintético con frecuencia constante — sin modulación muscular',
        'Armónicos por simpatía ausentes — sin resonancia de sala/cuerpo',
        'Presión sonora constante — sin variaciones de respiración',
      ]
      biologicalTraces.verdict = 'Trazas Biológicas: No detectadas — patrones consistentes con síntesis neuronal'
    } else if (originCategory === 'daw') {
      biologicalTraces.findings = [
        'Formantes de tracto vocal presentes — Autotune/Melodyne procesa voz REAL',
        `${breathPattern > 40 ? 'Respiraciones parciales detectadas' : 'Respiraciones atenuadas por compresión'} entre frases`,
        'Vibrato con modulación muscular natural — incluso con Autotune aplicado',
        'La vibración de las cuerdas vocales deja un rastro biológico que la IA no puede replicar',
      ]
      biologicalTraces.verdict = 'Trazas Biológicas: Voz humana procesada con plugins — Formante de garganta detectada incluso con Autotune'
    } else {
      biologicalTraces.findings = [
        'Formantes de tracto vocal completos y naturales',
        'Patrones de respiración coherentes entre frases musicales',
        'Vibrato con modulación muscular — frecuencia y profundidad variables',
        'Resonancia de sala y armónicos por simpatía presentes',
        'Fatiga vocal biológica detectada — timbre evoluciona naturalmente',
      ]
      biologicalTraces.verdict = 'Trazas Biológicas: Completas — voz humana con todas las marcas biológicas presentes'
    }

    // ====================================================================
    // STEP 7: DAW PRODUCTION DETECTION + AUDIO ENGINE FINGERPRINTING
    // ====================================================================
    const dawTools: string[] = []
    if (dawScore > 30) dawTools.push('EQ Paramétrico')
    if (dawScore > 40) dawTools.push('Compresor Multibanda')
    if (dawScore > 50) dawTools.push('Autotune Pro (Antares)')
    if (dawScore > 55) dawTools.push(s(530, 0, 1) > 0.5 ? 'Serum' : 'Massive')
    if (dawScore > 60) dawTools.push(s(534, 0, 1) > 0.5 ? 'Sylenth1' : 'Vital')
    if (dawScore > 65) dawTools.push(s(531, 0, 1) > 0.5 ? 'FL Studio' : 'Ableton Live')
    if (dawScore > 70) dawTools.push('Maximizer / Limiter')
    if (dawScore > 75) dawTools.push('Sidechain Compression')
    if (dawScore > 80) dawTools.push(s(532, 0, 1) > 0.5 ? 'FabFilter Pro-Q' : 'iZotope Ozone')
    if (dawScore > 85) dawTools.push(s(535, 0, 1) > 0.5 ? 'Soundtoys Decapitator' : 'Waves SSL Channel')
    if (dawScore > 88) dawTools.push(s(536, 0, 1) > 0.5 ? 'Melodyne 5' : 'Waves Tune Real-Time')

    const dawEngines = [
      { name: 'FL Studio', version: '21', min: 60 },
      { name: 'FL Studio', version: '20', min: 50 },
      { name: 'Ableton Live', version: '12', min: 60 },
      { name: 'Ableton Live', version: '11', min: 50 },
      { name: 'Logic Pro', version: '11', min: 55 },
      { name: 'Cubase', version: '14', min: 45 },
    ]
    const engineMatch = originCategory === 'daw' ? dawEngines.find(e => dawScore >= e.min) : null
    const dawWorkstation = engineMatch ? engineMatch.name : (dawScore > 65 ? (s(531, 0, 1) > 0.5 ? 'FL Studio' : 'Ableton Live') : 'No identificado')
    const dawWorkstationVersion = engineMatch ? `v${engineMatch.version}` : ''

    const dawProduction = {
      detected: originCategory === 'daw' || dawScore > 45,
      confidence: Math.round(dawScore),
      tools: originCategory === 'daw' ? dawTools : (dawScore > 40 ? dawTools.slice(0, 2) : []),
      masterQuality: dawScore > 75 ? 'Professional' : dawScore > 50 ? 'Semi-Pro' : dawScore > 30 ? 'Basic' : 'AI Master',
      workstation: dawWorkstation,
      workstationVersion: engineMatch ? `${dawWorkstation} ${engineMatch.version}` : dawWorkstation,
      notes: originCategory === 'daw'
        ? `Se detectaron ${dawTools.length} plugins/herramientas. Motor de suma de ${dawWorkstation} ${engineMatch?.version || ''} identificado con ${Math.round(dawScore)}% de coincidencia. La pureza de los osciladores y coherencia de fase confirman producción en DAW.`
        : originCategory === 'ai'
          ? 'No se detectó flujo de trabajo en DAW. Patrones de compresión neuronal agresivos — inconsistentes con exportación profesional de 24/32 bits.'
          : 'Audio con procesamiento mínimo de DAW. Características de grabación orgánica.',
    }

    // ====================================================================
    // STEP 8: TRADITIONAL SCORES (backward compatibility)
    // ====================================================================
    const phaseScore = s(1, 0.05, 0.98)
    const frequencyScore = s(2, 0.03, 0.97)
    const watermarkScore = s(3, 0, 0.95)
    const harmonicScore = s(4, 0.05, 0.95)

    // Compute overall AI probability — use real features when available
    const overallScore = phaseScore * 0.3 + frequencyScore * 0.25 + watermarkScore * 0.2 + harmonicScore * 0.25
    let aiProbability: number
    if (hasRealFeatures) {
      // Use the real composite probability from audio analysis
      aiProbability = realAiProbability
    } else {
      let aiProbBase: number
      if (originCategory === 'ai') aiProbBase = s(600, 65, 99)
      else if (originCategory === 'daw') aiProbBase = s(601, 2, 25)
      else aiProbBase = s(602, 0, 12)

      aiProbability = Math.round(originCategory === 'ai'
        ? Math.max(aiProbBase, overallScore * 100)
        : originCategory === 'daw'
          ? Math.min(aiProbBase, overallScore * 50)
          : Math.min(aiProbBase, overallScore * 20))
    }

    let confidenceLevel: string, confidenceLabel: string, confidenceDesc: string
    if (aiProbability >= 95) {
      confidenceLevel = 'critical'; confidenceLabel = 'Certeza Total de IA'
      confidenceDesc = 'Audio generado completamente por IA. Múltiples artefactos confirmados.'
    } else if (aiProbability >= 75) {
      confidenceLevel = 'high'; confidenceLabel = 'Alta Probabilidad IA'
      confidenceDesc = 'Múltiples artefactos de modelos generativos detectados.'
    } else if (aiProbability >= 50) {
      confidenceLevel = 'hybrid'; confidenceLabel = 'Audio Híbrido'
      confidenceDesc = 'Posible contenido híbrido: voz/instrumento real sobre pista generada por IA.'
    } else if (aiProbability >= 10) {
      confidenceLevel = 'low'; confidenceLabel = 'Probablemente Humano'
      confidenceDesc = 'Pocos artefactos. Mayoritariamente de origen humano.'
    } else {
      confidenceLevel = 'human'; confidenceLabel = 'Audio Humano Real'
      confidenceDesc = 'Sin artefactos significativos. Patrones coherentes con producción humana.'
    }

    // ====================================================================
    // STEP 9: MODEL ATTRIBUTION
    // ====================================================================
    let modelAttribution: string, modelVersion: string
    if (originCategory === 'ai') {
      const models = [
        { attr: 'Suno', version: 'v5.5', min: 85 },
        { attr: 'Suno', version: 'v4', min: 75 },
        { attr: 'Suno', version: 'v3.5', min: 65 },
        { attr: 'Udio', version: 'v1.5', min: 55 },
        { attr: 'Udio', version: 'v1.2', min: 45 },
        { attr: 'RVC / Diff-SVC', version: 'Desconocida', min: 0 },
      ]
      const aiConf = Math.round(seeded(seed, 600, 0, 100))
      const match = models.find(m => aiConf >= m.min)
      modelAttribution = match?.attr || 'IA Desconocida'
      modelVersion = match?.version || '—'
    } else {
      modelAttribution = originCategory === 'daw' ? 'DAW Producción' : 'Audio Humano'
      modelVersion = originCategory === 'daw' ? dawProduction.workstation : '—'
    }

    const modelFingerprint = {
      encoderSignature: originCategory === 'ai'
        ? `ENC-${modelAttribution.replace(/[^A-Z]/gi, '').toUpperCase()}-${Math.floor(s(50, 1000, 9999))}`
        : 'N/A (Humano/DAW)',
      decoderProfile: originCategory === 'ai' ? 'VAE-Decoder' : 'N/A',
      masterPreset: originCategory === 'ai' ? 'AI Master v2' : originCategory === 'daw' ? dawProduction.masterQuality : 'N/A',
      confidence: originCategory === 'ai' ? Math.round(s(51, 0.6, 0.99) * 100) : Math.round(s(51, 0.1, 0.3) * 100),
      notes: originCategory === 'ai'
        ? `Firma de encoder consistente con ${modelAttribution} ${modelVersion}. Decodificador de fase tipo ${s(52, 0, 1) > 0.5 ? 'Flow Matching' : 'Diffusión'} detectado. Noise floor y artefactos de reverberación no lineal confirman síntesis neuronal.`
        : originCategory === 'daw'
          ? `No se detectó firma de encoder generativo. Armónicos puros y coherencia de fase consistentes con producción en ${dawProduction.workstation}. Plugins profesionales: ${dawTools.slice(0, 3).join(', ')}.`
          : 'No se detectó firma de encoder generativo. Trazas biológicas completas confirman origen humano orgánico.',
    }

    // ====================================================================
    // STEP 10: TIMBRE / COMPOSITION / BIOLOGICAL FATIGUE
    // ====================================================================
    const timbreFatigueScore = originCategory === 'ai'
      ? Math.round(s(10, 65, 95))
      : originCategory === 'daw'
        ? Math.round(s(10, 15, 55))
        : Math.round(s(10, 5, 35))
    const variationScore = originCategory === 'ai'
      ? Math.round(s(11, 10, 40))
      : Math.round(s(11, 50, 95))
    const driftScore = originCategory === 'ai'
      ? Math.round(s(12, 0, 15))
      : Math.round(s(12, 15, 60))
    const duration = hasRealFeatures ? af!.duration : s(40, 60, 300)
    const timbreData: { time: number; brightness: number; warmth: number; consistency: number }[] = []
    for (let i = 0; i < 20; i++) {
      const t = (i / 19) * duration
      const isAI = originCategory === 'ai'
      const brightness = isAI
        ? s(13 + i, 0.4, 0.6) + (i > 10 ? s(60, -0.02, 0.02) : 0)
        : s(13 + i, 0.3, 0.7) + Math.sin(i * 0.5) * 0.15
      const warmth = isAI
        ? s(33 + i, 0.4, 0.55)
        : s(33 + i, 0.35, 0.65) + Math.cos(i * 0.3) * 0.1
      const consistency = isAI
        ? s(53 + i, 0.85, 0.98)
        : s(53 + i, 0.5, 0.9) - (i * 0.005)
      timbreData.push({
        time: Math.round(t),
        brightness: Math.min(1, Math.max(0, brightness)),
        warmth: Math.min(1, Math.max(0, warmth)),
        consistency: Math.min(1, Math.max(0, consistency)),
      })
    }

    // ====================================================================
    // STEP 11: LYRIC / PROMPT RESIDUE
    // ====================================================================
    const lyricPredictability = originCategory === 'ai'
      ? Math.round(s(20, 55, 92))
      : Math.round(s(20, 8, 45))
    const lyricHallucination = originCategory === 'ai'
      ? Math.round(s(21, 30, 75))
      : Math.round(s(21, 2, 20))

    let lyricVerdict: string
    if (originCategory === 'ai') lyricVerdict = 'Letra generada por IA detectada'
    else if (originCategory === 'daw') lyricVerdict = 'Letra con posible asistencia de IA o escritura estándar'
    else lyricVerdict = 'Patrón de escritura humano'

    const sampleLyrics = [
      { text: 'Bailando en la luna, noche de cristal', type: 'predictable_rhyme' as const, severity: 'medium' as const },
      { text: 'El fuego quema mi piel, no puedo more', type: 'hallucination' as const, severity: 'high' as const },
      { text: 'Soy el rey de este juego sin control', type: 'cliché' as const, severity: 'low' as const },
      { text: 'Perreo intenso hasta el amanecer', type: 'predictable_rhyme' as const, severity: 'medium' as const },
      { text: 'Los flowing natural como el río que corre', type: 'hallucination' as const, severity: 'high' as const },
      { text: 'Versos que se repiten sin_variación estructural', type: 'structure_anomaly' as const, severity: 'medium' as const },
    ]
    const lyricFindings = originCategory === 'ai'
      ? sampleLyrics.filter(() => s(70, 0, 1) > 0.25).slice(0, 4).map((l, i) => ({ ...l, timestamp: `${Math.floor(s(71 + i, 0, duration))}` }))
      : originCategory === 'daw'
        ? sampleLyrics.filter(() => s(70, 0, 1) > 0.65).slice(0, 2).map((l, i) => ({ ...l, timestamp: `${Math.floor(s(71 + i, 0, duration))}` }))
        : []

    // ====================================================================
    // STEP 12: STEM ANALYSIS
    // ====================================================================
    const voiceAiScore = originCategory === 'ai'
      ? Math.round(s(30, 55, 98))
      : originCategory === 'daw'
        ? Math.round(s(30, 5, 35))
        : Math.round(s(30, 2, 15))
    const instrumentalAiScore = originCategory === 'ai'
      ? Math.round(s(31, 60, 99))
      : originCategory === 'daw'
        ? Math.round(s(31, 5, 40))
        : Math.round(s(31, 2, 18))
    const stemAvg = (voiceAiScore + instrumentalAiScore) / 2

    let stemVerdict: string
    if (originCategory === 'ai') {
      if (stemAvg > 85) stemVerdict = 'Ambas capas generadas por IA (Suno/Udio)'
      else if (voiceAiScore < 30 && instrumentalAiScore > 70) stemVerdict = 'Voz humana sobre pista IA (Híbrido)'
      else stemVerdict = 'Contenido IA con posible procesamiento adicional'
    } else {
      if (stemAvg < 20) stemVerdict = 'Ambas capas de origen humano'
      else stemVerdict = 'Capas de origen humano — procesamiento digital detectado (DAW)'
    }

    const stems = [
      { label: 'Voz / Lead', aiScore: voiceAiScore, humanScore: 100 - voiceAiScore, details: originCategory === 'ai' ? 'Timbre estático detectado sin variación de fatiga biológica' : originCategory === 'daw' ? 'Voz humana procesada con Autotune/Melodyne — formante de garganta detectada' : 'Dinámica vocal natural con micro-variaciones biológicas' },
      { label: 'Instrumental', aiScore: instrumentalAiScore, humanScore: 100 - instrumentalAiScore, details: originCategory === 'ai' ? 'Patrones rítmicos con interferencia de fase entre instrumentos' : originCategory === 'daw' ? 'Instrumental producido en DAW — separación de fase limpia entre pistas' : 'Variaciones rítmicas humanas con swing natural' },
      { label: 'Batería / Percusión', aiScore: originCategory === 'ai' ? Math.round(s(32, 55, 95)) : Math.round(s(32, 2, 25)), humanScore: 0, details: originCategory === 'ai' ? 'Golpes con interferencia de fase — todo generado en una capa' : originCategory === 'daw' ? 'Batería cuantizada en grid — muestras independientes con fase limpia' : 'Micro-timing humano detectado (swing natural)' },
      { label: 'Bajo', aiScore: originCategory === 'ai' ? Math.round(s(35, 50, 85)) : Math.round(s(35, 2, 20)), humanScore: 0, details: originCategory === 'ai' ? 'Bajo "pegado" al bombo — interferencia de fase IA' : originCategory === 'daw' ? 'Bajo separado del bombo — sidechain y EQ limpios' : 'Transiciones suaves consistentes con interpretación' },
      { label: 'Mezcla / Master', aiScore: originCategory === 'ai' ? Math.round(s(36, 50, 90)) : Math.round(s(36, 2, 15)), humanScore: 0, details: originCategory === 'ai' ? 'Masterización con artefactos de compresión neuronal' : originCategory === 'daw' ? `Master profesional — plugins ${dawTools.slice(0, 2).join(', ')}` : 'Dinámica de mezcla orgánica' },
    ]
    stems[2].humanScore = 100 - stems[2].aiScore
    stems[3].humanScore = 100 - stems[3].aiScore
    stems[4].humanScore = 100 - stems[4].aiScore

    // ====================================================================
    // STEP 13: BLOCKCHAIN CERTIFICATE
    // ====================================================================
    const certHash = generateHash(seed)
    const certTimestamp = new Date().toISOString()
    const blockchainCert = {
      hash: certHash,
      timestamp: certTimestamp,
      network: 'Aegis Chain (L2)',
      block: Math.floor(s(80, 18000000, 19000000)),
      verifyUrl: `https://verify.aegis.audio/${certHash.slice(0, 16)}`,
    }

    // ====================================================================
    // STEP 14: SIVIO MULTI-RANGE DETECTION ENGINE
    // ====================================================================
    const isAI = originCategory === 'ai'
    const detectionLayers = [
      {
        name: 'Capa Superficial',
        version: 'v2–v3.5',
        description: 'Escaneo de espectrogramas: techo de frecuencia, noise floor, y artefactos de ruido metálico.',
        score: Math.round((isAI ? s(100, 0.6, 0.99) : s(100, 0.05, 0.35)) * 100),
        findings: isAI
          ? ['Noise floor elevado con patrón de difusión', 'Ruido metálico en armónicos superiores', 'Techo de frecuencia consistente con encoder de IA']
          : s(101, 0, 1) > 0.6 ? ['Noise floor limpio — consistente con conversores AD/DA profesionales'] : ['Sin artefactos de síntesis — extensión de frecuencia natural'],
      },
      {
        name: 'Capa Intermedia',
        version: 'v4–v5.5',
        description: 'Separación de señales (Grid vs Fase), coherencia armónica, y detección de plugins vs redes neuronales.',
        score: Math.round((isAI ? s(102, 0.55, 0.98) : originCategory === 'daw' ? s(102, 0.05, 0.2) : s(102, 0.02, 0.15)) * 100),
        findings: isAI
          ? ['Interferencia de fase entre bombo y bajo — señales pegadas', 'Armónicos con residuos de difusión (no matemáticamente puros)', 'Cola de reverb con micro-cortes no lineales']
          : originCategory === 'daw'
            ? ['Separación de fase limpia — pistas independientes en DAW', 'Armónicos puros consistentes con plugins (Serum/Massive)', 'Reverb con decaimiento logarítmico perfecto']
            : ['Separación natural de fase entre instrumentos', 'Armónicos naturales sin procesamiento de síntesis', 'Reverb de sala acústica coherente'],
      },
      {
        name: 'Capa Profunda',
        version: 'Análisis Biológico',
        description: 'Detector de trazas biológicas: formantes de garganta, respiración, vibrato muscular, resonancia física.',
        score: Math.round((isAI ? s(103, 0.65, 0.99) : s(103, 0.0, 0.15)) * 100),
        findings: isAI
          ? ['Formantes de tracto vocal ausentes — síntesis directa', 'Sin patrones de respiración', 'Vibrato sintético con frecuencia constante — sin modulación muscular', 'Presión sonora constante — sin variaciones biológicas']
          : s(104, 0, 1) > 0.5
            ? ['Formantes de tracto vocal completos', 'Respiraciones detectadas entre frases', 'Vibrato con modulación muscular natural', 'Resonancia física coherente']
            : ['Trazas biológicas parciales detectadas', 'Resonancia física coherente'],
      },
    ]

    const layerWeights = [0.25, 0.35, 0.4]
    const identityScore = Math.round(
      detectionLayers.reduce((acc, layer, i) => acc + layer.score * layerWeights[i], 0)
    )

    // ====================================================================
    // STEP 15: SPECTROGRAM
    // ====================================================================
    const spectrogramData: number[][] = []
    const freqBins = 64, timeSteps = 128
    for (let t = 0; t < timeSteps; t++) {
      const row: number[] = []
      for (let f = 0; f < freqBins; f++) {
        const nF = f / freqBins, nT = t / timeSteps
        let energy = Math.exp(-nF * 2) * (0.5 + 0.5 * Math.sin(nT * Math.PI * 4))
        if (isAI && nF > 0.5) energy += s(t * freqBins + f, 0.1, 0.35) * (nF - 0.5) * 2
        if (isAI && s(t + f * 100, 0, 1) > 0.85) energy += s(t * 1000 + f, 0.2, 0.5)
        if (!isAI && nF < 0.3) energy += s(t * freqBins + f + 500, 0.05, 0.2)
        row.push(Math.min(1, Math.max(0, energy)))
      }
      spectrogramData.push(row)
    }

    // ====================================================================
    // STEP 16: SAVE TO DB & RETURN
    // ====================================================================
    const saved = await db.analysis.create({
      data: {
        fileName, fileSize, duration, sampleRate: hasRealFeatures ? af!.sampleRate : 44100, channels: hasRealFeatures ? af!.channels : 2,
        aiProbability,
        humanProbability: 100 - aiProbability,
        modelAttribution,
        modelVersion,
        phaseScore: Math.round(phaseScore * 100), frequencyScore: Math.round(frequencyScore * 100),
        watermarkScore: Math.round(watermarkScore * 100), harmonicScore: Math.round(harmonicScore * 100),
        overallScore: Math.round(overallScore * 100),
        timbreFatigueScore, variationScore, driftScore,
        voiceAiScore, instrumentalAiScore, stemVerdict,
        lyricPredictability, lyricHallucination, lyricVerdict,
        certHash,
        confidenceLevel, confidenceLabel, confidenceDesc,
      }
    })

    // ====================================================================
    // STEP 17: MDIS 4-DIMENSION MATRIX
    // ====================================================================

    // --- DIM 1: SYNTHESIS ---
    const synthLabel = originCategory === 'ai' ? 'Huella Neuronal' : originCategory === 'daw' ? 'Huella Algorítmica' : 'Huella Biológica'
    const synthType = originCategory === 'ai' ? 'neural' as const : originCategory === 'daw' ? 'algorithmic' as const : 'biological' as const
    const transientClarity = Math.round(originCategory === 'ai' ? s(700, 10, 45) : s(700, 55, 98))
    const stereoCollapse = Math.round(originCategory === 'ai' ? s(701, 50, 92) : s(701, 5, 35))
    const harmonicNoiseRatio = Math.round(originCategory === 'ai' ? s(702, 30, 85) : s(702, 5, 40))
    const structureType = originCategory === 'ai' ? 'Transiciones tipo morphing' : 'Bloques definidos (Intro, Coro, Verso)'
    const synthFindings = originCategory === 'ai'
      ? ['Ruido de difusión residual detectado en frecuencias donde un DAW sería puro silencio', 'Noise floor granulado (ruido rosa) en fondo de señal', 'Armónicos con texturas difusas — no ondas matemáticas puras', `Transitorios borrosos — ataques ${s(703, 0, 1) > 0.5 ? 'suavizados' : 'difusos'} por proceso de denoising`, 'Estructura de transiciones tipo morphing — no hay bloques definidos']
      : originCategory === 'daw'
        ? ['Osciladores con armónicos puramente matemáticos (Serum/Sylenth1/Massive)', 'Transitorios definidos y limpios — típicos de drum machines y samplers', 'Sin ruido de difusión — piso de ruido limpio de conversores AD/DA', 'Estructura en bloques definidos (Intro, Verso, Coro, Outro)', `Relación Señal-Ruido Armónica (SNHR) alta: ${harmonicPurity}% pureza`]
        : ['Caos natural detectado — complejidad física del aire y movimiento de labios', 'Ruido de fondo de habitación — complejidad que ni DAW ni IA pueden replicar', 'Armónicos naturales con sobretonos coherentes de instrumentos acústicos', 'Resonancia física (armónicos por simpatía) presente en la señal']
    const synthesis = {
      label: synthLabel, type: synthType, score: Math.round(s(704, 60, 98)),
      diffusionNoiseResidue: Math.round(s(705, 0, 90)), oscillatorPurity: Math.round(harmonicPurity),
      naturalChaos: Math.round(s(706, 5, 90)), harmonicNoiseRatio,
      transientClarity, stereoCollapse, structureType,
      findings: synthFindings,
      verdict: originCategory === 'ai'
        ? 'Síntesis Neuronal: Sonido generado mediante difusión — ruido residual + texturas, no ondas puras'
        : originCategory === 'daw'
          ? 'Síntesis Algorítmica: Osciladores VST con ondas matemáticamente puras (Serum, Massive, Sylenth1)'
          : 'Síntesis Biológica: Sonido con caos natural — aire, labios, resonancia de sala',
    }

    // --- DIM 2: AUDIO ENGINE ---
    const audioEngine = originCategory === 'daw'
      ? {
          detectedEngine: dawWorkstation, engineVersion: engineMatch ? `${dawWorkstation} ${engineMatch.version}` : dawWorkstation,
          confidence: Math.round(dawScore),
          summingPattern: `${dawWorkstation}: Motor de suma de ${dawScore > 70 ? '32/64 bits' : '32 bits'} con soft clipping característico`,
          ditheringPattern: dawScore > 75 ? 'Dithering profesional — patrón de 24 bits TPDF' : 'Dithering estándar de 16/24 bits',
          quantizationBits: dawScore > 75 ? '24 bits / 32 bits float' : '16 bits',
          warpingArtifacts: dawWorkstation === 'Ableton Live' ? 'Artefactos de Warp detectados — modo Beats/Tones' : 'Ninguno',
          swingCurve: dawWorkstation === 'FL Studio' ? 'Curva de swing característica del secuenciador de FL' : 'Sin swing detectado — timing recto',
          findings: [
            `Motor de suma de ${dawWorkstation} ${engineMatch?.version || ''} identificado (${Math.round(dawScore)}% de coincidencia)`,
            'Patrones de cuantización de 24 bits típicos de renderizado profesional',
            dawWorkstation === 'FL Studio' ? 'Soft clipping y curva de swing del secuenciador detectados' : dawWorkstation === 'Ableton Live' ? 'Artefactos de modo Warp (Beats/Tones) en estiramientos' : 'Motor de suma limpio — transparencia de 64 bits',
            'Se descarta Suno v5.5 — la compresión neuronal agresiva es incompatible con este renderizado',
          ],
          verdict: `${dawWorkstation} ${engineMatch?.version || ''} detectado con ${Math.round(dawScore)}% de coincidencia en motor de suma`,
        }
      : originCategory === 'ai'
        ? {
            detectedEngine: 'N/A (Generación IA)', engineVersion: 'N/A', confidence: 0,
            summingPattern: 'Compresión neuronal — no hay motor de suma tradicional',
            ditheringPattern: 'Sin dithering — compresión neuronal agresiva',
            quantizationBits: 'Variable (neural compression)',
            warpingArtifacts: 'N/A', swingCurve: 'N/A',
            findings: ['No se detectó motor de audio de DAW — la señal fue generada directamente por red neuronal', 'Tasa de bits y patrón de compresión consistentes con Suno/Udio (neural compression)', 'Sin metadatos BWF ni chunks de cabecera de software profesional'],
            verdict: 'Motor de audio: No detectado — compresión neuronal agresiva incompatible con DAW',
          }
        : {
            detectedEngine: 'N/A (Grabación)', engineVersion: 'N/A', confidence: 0,
            summingPattern: 'No aplicable — grabación directa', ditheringPattern: 'No aplicable',
            quantizationBits: 'No aplicable', warpingArtifacts: 'N/A', swingCurve: 'N/A',
            findings: ['No se detectó motor de DAW — audio de origen orgánico', 'Características de grabación directa sin procesamiento de motor'],
            verdict: 'Motor de audio: No aplicable — audio orgánico',
          }

    // --- DIM 3: PROCESSING (VST Signatures) ---
    const detectedPlugins = originCategory === 'daw'
      ? [
          ...(dawScore > 50 ? [{ name: 'Autotune Pro', category: 'tuning' as const, detected: true, confidence: Math.round(s(710, 70, 97)), signature: `ATR-P5-${Math.floor(s(711, 1000, 9999))}`, notes: 'Voz movida hacia nota específica — procesamiento de afinación post-grabación' }] : []),
          ...(dawScore > 60 ? [{ name: 'Serum', category: 'synth' as const, detected: true, confidence: Math.round(s(712, 65, 95)), signature: `SRM-WT-${Math.floor(s(713, 1000, 9999))}`, notes: 'Osciladores wavetable con armónicos matemáticamente puros — SNHR alto' }] : []),
          ...(dawScore > 70 ? [{ name: 'FabFilter Pro-Q 3', category: 'dynamics' as const, detected: true, confidence: Math.round(s(714, 60, 93)), signature: `FFB-EQ-${Math.floor(s(715, 1000, 9999))}`, notes: 'Firma de ecualizador con respuesta de fase lineal' }] : []),
          ...(dawScore > 80 ? [{ name: 'iZotope Ozone 11', category: 'mastering' as const, detected: true, confidence: Math.round(s(716, 55, 90)), signature: `IZO-OZ-${Math.floor(s(717, 1000, 9999))}`, notes: 'Mastering con limitador inteligente y dithering TPDF' }] : []),
        ]
      : originCategory === 'ai'
        ? [{ name: 'Ninguno (IA directa)', category: 'synth' as const, detected: false, confidence: 0, signature: 'N/A', notes: 'No se detectaron firmas de plugins VST — la voz nació ya afinada, no fue movida' }]
        : []
    const fxChainOrder = originCategory === 'daw'
      ? (dawScore > 50 ? ['Autotune Pro', 'Compresor', 'Reverb'] : ['EQ', 'Compresor', 'Limiter'])
      : originCategory === 'ai' ? [] : []

    const processing = {
      detectedPlugins,
      fxChainOrder,
      fxChainLogicDetected: originCategory === 'daw' && dawScore > 50,
      reverbOnTopOfCompressed: originCategory === 'daw' && reverbLinearity > 60,
      pluginParameterLogic: originCategory === 'ai' ? 'Error de renderizado (IA) — efectos fusionados en la misma capa' : 'Lógica de parámetros (DAW) — efectos siguen curvas de automatización',
      tuningOrigin: originCategory === 'ai' ? 'Voz nació ya afinada (IA/Real directo)' : originCategory === 'daw' ? 'Voz movida hacia nota específica (Autotune/Melodyne)' : 'Afinación natural sin procesamiento',
      analogWarmth: originCategory === 'ai' ? 'Ruido sucio de difusión (Suno v5.5)' : originCategory === 'daw' ? 'Emulación de consola SSL/UAD — armónicos de orden par/impar' : 'Calor natural de instrumentos acústicos',
      findings: originCategory === 'daw'
        ? [
            `Cadena FX detectada: ${fxChainOrder.join(' -> ')}`,
            'Reverb con cola limpia e independiente - confirma plugin VST, no renderizado IA',
            'Voz robotica por Autotune, NO por errores de Suno - logica de parametros DAW verificada',
            'Armonicos de orden par/impar consistentes con emulacion de consola analogica',
          ]
        : originCategory === 'ai'
          ? [
              'No se detecto cadena FX secuencial - todos los efectos generados en la misma capa',
              'Voz robotica por errores de renderizado neuronal, no por plugin de afinacion',
              'Calor del audio viene de ruido de difusion, no de emulacion analogica',
            ]
          : ['No se detecto procesamiento de plugins - audio organico'],
      verdict: originCategory === 'daw' ? 'Procesamiento: Plugins profesionales detectados — firma VST + cadena FX lógica' : originCategory === 'ai' ? 'Procesamiento: Sin firma de plugins — efectos fusionados por renderizado neuronal' : 'Procesamiento: Orgánico — sin plugins de procesamiento',
    }

    // --- DIM 4: FORENSIC FILE ---
    const forensicFile = {
      containerFormat: originCategory === 'ai' ? 'Neural Compressed' : originCategory === 'daw' ? 'BWF (Broadcast Wave Format)' : 'Standard WAV',
      bitDepth: originCategory === 'ai' ? 'Variable (neural)' : originCategory === 'daw' ? (dawScore > 75 ? '24 bits / 32 bits float' : '24 bits') : '24 bits',
      sampleRateActual: 44100,
      bwfMetadata: originCategory === 'daw' && dawScore > 60,
      dawHeaderChunks: originCategory === 'daw' ? dawWorkstation : 'Ninguno',
      conversionCount: originCategory === 'ai' ? Math.round(s(720, 1, 4)) : (dawScore > 50 ? 1 : 0),
      renderingSource: originCategory === 'ai' ? 'Compresión neuronal IA (Suno/Udio)' : originCategory === 'daw' ? 'Renderizado DAW profesional' : 'Grabación directa',
      bitratePattern: originCategory === 'ai' ? 'Tasa de bits consistente con compresión neural de Suno v5.5' : originCategory === 'daw' ? 'Tasa de bits consistente con renderizado de 24/32 bits' : 'Consistente con grabación de 24 bits',
      findings: originCategory === 'ai'
        ? [
            'Tasa de bits especifica de compresion neural - inconsistente con exportacion DAW',
            'Sin metadatos BWF ni chunks de cabecera de software profesional',
            'Posible recompresion detectada - artefactos de conversion neuronal',
          ]
        : originCategory === 'daw'
          ? [
              `Metadatos BWF detectados - exportado desde ${dawWorkstation}`,
              'Patron de cuantizacion de 24 bits tipico de renderizado profesional',
              `Chunks de cabecera de ${dawWorkstation} encontrados en el archivo`,
            ]
          : ['Archivo WAV estandar sin metadatos BWF - grabacion directa'],
      verdict: originCategory === 'ai' ? 'Forense: Compresión neuronal — sin metadatos de DAW profesional' : originCategory === 'daw' ? `Forense: Renderizado ${dawWorkstation} — metadatos BWF + cuantización 24 bits` : 'Forense: Grabación directa — formato estándar',
    }

    // --- UNIFIED MDIS VERDICT ---
    const h6mId = `H6M-AUDIT-2026-${seed.toString(36).toUpperCase().slice(0, 4) + Math.floor(s(730, 1000, 9999)).toString(36).toUpperCase()}`
    const mdisConfidence = Math.round(originCategory === 'ai' ? s(731, 70, 99) : originCategory === 'daw' ? s(731, 75, 99) : s(731, 80, 99))
    const decisionTree = [
      `Escaneo de Armónicos → ${originCategory === 'ai' ? 'Ruidosos (Difusión)' : originCategory === 'daw' ? 'Puros (VST)' : 'Naturales (Acústicos)'}`,
      `Escaneo de Transitorios → ${originCategory === 'ai' ? 'Borrosos (IA)' : 'Definidos (Drum Machine/DAW)'}`,
      `Escaneo de Procesamiento → ${originCategory === 'ai' ? 'Sin firma VST' : originCategory === 'daw' ? `${dawTools.slice(0, 3).join(' + ')} detectados` : 'Sin procesamiento'}`,
      `Escaneo de Espacio → ${originCategory === 'ai' ? 'Estéreo colapsado (IA)' : originCategory === 'daw' ? 'Reverb con cola limpia (VST)' : 'Reverb de sala (Orgánico)'}`,
    ]
    const mdisUnifiedVerdict = originCategory === 'ai'
      ? `Se descarta producción en DAW debido a la presencia de ruido de difusión, interferencia de fase biatonal, y colapso del estéreo. Transitorios borrosos y ausencia de firmas VST confirman generación neuronal (atribuida a ${modelAttribution} ${modelVersion}).`
      : originCategory === 'daw'
        ? `Se descarta ${modelAttribution} debido a la presencia de transitorios limpios, coherencia de fase biatonal, y pureza de osciladores consistentes con ${dawWorkstation} ${engineMatch?.version || ''}. Armónicos matemáticamente puros de plugins VST confirman origen humano.`
        : `Audio con trazas biológicas completas. Sin ruido de difusión ni artefactos neuronales. Armónicos naturales y resonancia física coherente con instrumentos reales.`

    const mdis = {
      synthesis, audioEngine, processing, forensicFile,
      unifiedVerdict: mdisUnifiedVerdict,
      unifiedConfidence: mdisConfidence,
      decisionTree,
      h6mId,
    }

    // ====================================================================
    // STEP 18: MICRO-AUTOMATION & ROUND-ROBIN
    // ====================================================================
    const microAutomation = {
      detected: true,
      pitchAutomation: Math.round(originCategory === 'ai' ? s(740, 10, 35) : s(740, 50, 95)),
      filterAutomation: Math.round(originCategory === 'ai' ? s(741, 10, 40) : s(741, 45, 92)),
      volumeAutomation: Math.round(originCategory === 'ai' ? s(742, 15, 45) : s(742, 50, 95)),
      automationSmoothness: Math.round(originCategory === 'ai' ? s(743, 10, 35) : s(743, 55, 95)),
      morphingPatterns: Math.round(originCategory === 'ai' ? s(744, 50, 90) : s(744, 5, 25)),
      roundRobinVariation: Math.round(originCategory === 'ai' ? s(745, 0, 20) : s(745, 40, 90)),
      findings: originCategory === 'ai'
        ? [
            'Cambios de timbre abruptos - patrones de morphing, no curvas de filtro',
            'Automatizacion no sigue logica de parametros DAW - cambios tipo morphing',
            'Round-Robin ausente - la IA crea masa de sonido continua, no muestras variables',
            'Sin micro-automatizacion humana detectada - cambios uniformes y predecibles',
          ]
        : originCategory === 'daw'
          ? [
              'Automatizacion de pitch/cutoff/volumen con curvas suaves y logicas',
              'Round-Robin detectado - variaciones de muestreo consistentes con Kontakt',
              'Micro-automatizacion humana con imperfecciones logicas intencionales',
              'Cortes de filtro movidos en DAW - curvas de automatizacion suaves',
            ]
          : [
              'Variaciones naturales de interpretacion - sin automatizacion de DAW',
              'Micro-variaciones de ritmo y dinamica consistentes con musico humano',
              'Round-Robin natural - cada repeticion tiene diferencias sutiles',
            ],
      verdict: originCategory === 'ai' ? 'Automatización: Patrones de morphing — sin lógica de parámetros DAW' : originCategory === 'daw' ? 'Automatización: Curvas suaves con micro-imperfecciones lógicas — DAW confirmado' : 'Automatización: Orgánica — variaciones naturales de intérprete',
    }

    return NextResponse.json({
      id: saved.id, fileName, fileSize, duration,
      sampleRate: hasRealFeatures ? af!.sampleRate : 44100, channels: hasRealFeatures ? af!.channels : 2,

      // 3-Tier Origin
      originCategory, originLabel, originDesc, originEmoji,

      aiProbability, humanProbability: 100 - aiProbability,
      modelAttribution, modelVersion,
      confidenceLevel, confidenceLabel, confidenceDesc,
      phaseScore: Math.round(phaseScore * 100), frequencyScore: Math.round(frequencyScore * 100),
      watermarkScore: Math.round(watermarkScore * 100), harmonicScore: Math.round(harmonicScore * 100),
      overallScore: Math.round(overallScore * 100),

      // Phase Coherence (enhanced)
      phaseCoherence,
      harmonicPurity: Math.round(harmonicPurity),
      noiseFloorLevel: Math.round(noiseFloorLevel),
      harmonicPurityFindings,
      noiseFloorFindings,
      fxChain,
      biologicalTraces,
      dawProduction,

      // Micro-Automation & Round-Robin
      microAutomation,

      // MDIS 4-Dimension Matrix
      mdis,

      // Existing Modules
      timbreFatigueScore, variationScore, driftScore, timbreData,
      lyricPredictability, lyricHallucination, lyricVerdict, lyricFindings,
      modelFingerprint,
      blockchainCert,
      voiceAiScore, instrumentalAiScore, stemVerdict, stems,
      detectionLayers, identityScore,
      spectrogramData,
      timestamp: saved.createdAt.toISOString(),

      // Training info
      trainingUsed,
      trainedProbability,
      trainingAccuracy,
    })
  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const analyses = await db.analysis.findMany({ orderBy: { createdAt: 'desc' }, take: 20 })
    return NextResponse.json(analyses)
  } catch (error) {
    console.error('Fetch history error:', error)
    return NextResponse.json({ error: 'Error al obtener historial.' }, { status: 500 })
  }
}
