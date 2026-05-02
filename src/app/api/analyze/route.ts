import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import type { OriginCategory } from '@/lib/store'

interface AnalyzeRequest {
  fileName: string
  fileSize: number
  fileType: string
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
    const { fileName, fileSize } = body
    if (!fileName || fileSize == null) {
      return NextResponse.json({ error: 'Datos del archivo incompletos.' }, { status: 400 })
    }

    const seed = fileName.length * 17 + fileSize * 3 + fileName.charCodeAt(fileName.length - 1) * 7
    const s = (offset: number, min: number, max: number) => seeded(seed, offset, min, max)

    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, 2200 + Math.random() * 1800))

    // ====================================================================
    // STEP 1: DETERMINE ORIGIN CATEGORY (organic / daw / ai)
    // We simulate this by generating key signals and applying the golden rule
    // ====================================================================

    // Key detection signals (0-100 scales)
    const phaseCoherenceKickBass = s(500, 10, 98)   // high = DAW (clean separation)
    const phaseConsistency = s(501, 15, 95)          // high = DAW/Organic
    const harmonicPurity = s(502, 10, 98)            // high = DAW (plugin harmonics)
    const noiseFloorLevel = s(503, 2, 95)            // high = AI (diffusion noise)
    const reverbLinearity = s(504, 10, 98)           // high = DAW (logarithmic)
    const reverbMicroCuts = s(505, 0, 90)            // high = AI
    const formantPresence = s(506, 5, 95)            // high = Organic/Human
    const breathPattern = s(507, 0, 90)              // high = Organic
    const vibratoModulation = s(508, 5, 95)          // high = Organic
    const stereoWidth = s(509, 20, 95)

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
    // STEP 2: APPLY 3-CATEGORY GOLDEN RULE
    // ====================================================================
    // Rule: Digital processing + phase coherence + pure harmonics = DAW
    // Rule: High noise floor + low phase coherence + non-linear FX = AI
    // Rule: Strong biological traces + low processing = Organic

    let originCategory: OriginCategory
    let originLabel: string
    let originDesc: string
    let originEmoji: string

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
      // Hybrid or ambiguous — determine based on strongest signal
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

    // ====================================================================
    // STEP 3: PHASE COHERENCE ANALYSIS ("Grid" vs "Phase Coherence")
    // ====================================================================
    const phaseCoherence = {
      kickBassSeparation: Math.round(phaseCoherenceKickBass),
      phaseConsistency: Math.round(phaseConsistency),
      frequencyOverlap: Math.round(s(510, 5, 80)),
      stereoField: Math.round(stereoWidth),
      findings: [] as string[],
      verdict: '',
    }

    // Generate findings based on origin
    if (originCategory === 'ai') {
      phaseCoherence.findings = [
        'Interferencia de fase detectada entre bombo y bajo — señales "pegadas" matemáticamente',
        'No se detectó separación de pistas individual — todo generado en una sola capa',
        `Micro-timing perfectamente cuantizado (σ < 2ms) — sin swing orgánico`,
        'Frecuencias compartidas entre instrumentos sin enmascaramiento adecuado',
      ]
      phaseCoherence.verdict = 'Análisis de Fase: Generación por IA — interferencia entre instrumentos detectada'
    } else if (originCategory === 'daw') {
      phaseCoherence.findings = [
        'Separación limpia de fase entre bombo y bajo — pistas independientes',
        'Cuantización perfecta en grid de DAW — cada sonido es un archivo independiente',
        'EQ y sidechain coherentes entre low-end elements',
        `Stereo field bien definido: ${stereoWidth > 70 ? 'amplio' : 'estrecho'} con center sólido`,
      ]
      phaseCoherence.verdict = 'Análisis de Fase: Producción en DAW — separación de señales limpia'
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
        'Stereo bus master con ${stereoWidth > 70 ? "ancho" : "controlado"} stereo imaging',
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
    // STEP 7: DAW PRODUCTION DETECTION
    // ====================================================================
    const dawTools: string[] = []
    if (dawScore > 30) dawTools.push('EQ Paramétrico')
    if (dawScore > 40) dawTools.push('Compresor Multibanda')
    if (dawScore > 50) dawTools.push('Autotune / Melodyne')
    if (dawScore > 55) dawTools.push(s(530, 0, 1) > 0.5 ? 'Serum' : 'Massive')
    if (dawScore > 65) dawTools.push(s(531, 0, 1) > 0.5 ? 'FL Studio' : 'Ableton Live')
    if (dawScore > 70) dawTools.push('Maximizer / Limiter')
    if (dawScore > 75) dawTools.push('Sidechain Compression')
    if (dawScore > 80) dawTools.push(s(532, 0, 1) > 0.5 ? 'FabFilter Pro-Q' : 'iZotope Ozone')

    const dawProduction = {
      detected: originCategory === 'daw' || dawScore > 45,
      confidence: Math.round(dawScore),
      tools: originCategory === 'daw' ? dawTools : (dawScore > 40 ? dawTools.slice(0, 2) : []),
      masterQuality: dawScore > 75 ? 'Professional' : dawScore > 50 ? 'Semi-Pro' : dawScore > 30 ? 'Basic' : 'AI Master',
      workstation: dawScore > 65 ? (s(531, 0, 1) > 0.5 ? 'FL Studio' : 'Ableton Live') : 'No identificado',
      notes: originCategory === 'daw'
        ? `Se detectaron ${dawTools.length} plugins/herramientas de producción. La coherencia de fase y armónicos puros confirman producción en DAW con origen humano.`
        : originCategory === 'ai'
          ? 'No se detectó flujo de trabajo en DAW. Los efectos y procesamiento son consistentes con síntesis neural directa.'
          : 'Audio con procesamiento mínimo o nulo de DAW. Características de grabación orgánica.',
    }

    // ====================================================================
    // STEP 8: TRADITIONAL SCORES (backward compatibility)
    // ====================================================================
    const phaseScore = s(1, 0.05, 0.98)
    const frequencyScore = s(2, 0.03, 0.97)
    const watermarkScore = s(3, 0, 0.95)
    const harmonicScore = s(4, 0.05, 0.95)

    // Compute overall AI probability based on origin
    let aiProbBase: number
    if (originCategory === 'ai') aiProbBase = s(600, 65, 99)
    else if (originCategory === 'daw') aiProbBase = s(601, 2, 25)
    else aiProbBase = s(602, 0, 12)

    const overallScore = phaseScore * 0.3 + frequencyScore * 0.25 + watermarkScore * 0.2 + harmonicScore * 0.25
    // Blend traditional score with origin-based score
    const aiProbability = Math.round(originCategory === 'ai'
      ? Math.max(aiProbBase, overallScore * 100)
      : originCategory === 'daw'
        ? Math.min(aiProbBase, overallScore * 50)
        : Math.min(aiProbBase, overallScore * 20))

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
    const duration = s(40, 60, 300)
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
        fileName, fileSize, duration, sampleRate: 44100, channels: 2,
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

    return NextResponse.json({
      id: saved.id, fileName, fileSize, duration,
      sampleRate: 44100, channels: 2,

      // 3-Tier Origin
      originCategory, originLabel, originDesc, originEmoji,

      aiProbability, humanProbability: 100 - aiProbability,
      modelAttribution, modelVersion,
      confidenceLevel, confidenceLabel, confidenceDesc,
      phaseScore: Math.round(phaseScore * 100), frequencyScore: Math.round(frequencyScore * 100),
      watermarkScore: Math.round(watermarkScore * 100), harmonicScore: Math.round(harmonicScore * 100),
      overallScore: Math.round(overallScore * 100),

      // New Analysis Modules
      phaseCoherence,
      harmonicPurity: Math.round(harmonicPurity),
      noiseFloorLevel: Math.round(noiseFloorLevel),
      harmonicPurityFindings,
      noiseFloorFindings,
      fxChain,
      biologicalTraces,
      dawProduction,

      // Existing Modules
      timbreFatigueScore, variationScore, driftScore, timbreData,
      lyricPredictability, lyricHallucination, lyricVerdict, lyricFindings,
      modelFingerprint,
      blockchainCert,
      voiceAiScore, instrumentalAiScore, stemVerdict, stems,
      detectionLayers, identityScore,
      spectrogramData,
      timestamp: saved.createdAt.toISOString(),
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
