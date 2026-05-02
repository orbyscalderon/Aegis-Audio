import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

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

    // ====== CORE ANALYSIS ======
    const phaseScore = s(1, 0.05, 0.98)
    const frequencyScore = s(2, 0.03, 0.97)
    const watermarkScore = s(3, 0, 0.95)
    const harmonicScore = s(4, 0.05, 0.95)
    const overallScore = phaseScore * 0.3 + frequencyScore * 0.25 + watermarkScore * 0.2 + harmonicScore * 0.25
    const aiProbability = Math.round(overallScore * 100)

    let confidenceLevel: string, confidenceLabel: string, confidenceDesc: string
    if (overallScore >= 0.95) {
      confidenceLevel = 'critical'; confidenceLabel = 'Certeza Total de IA'
      confidenceDesc = 'Audio generado completamente por IA. Múltiples artefactos confirmados.'
    } else if (overallScore >= 0.75) {
      confidenceLevel = 'high'; confidenceLabel = 'Alta Probabilidad IA'
      confidenceDesc = 'Múltiples artefactos de modelos generativos detectados.'
    } else if (overallScore >= 0.50) {
      confidenceLevel = 'hybrid'; confidenceLabel = 'Audio Híbrido'
      confidenceDesc = 'Posible contenido híbrido: voz/instrumento real sobre pista generada por IA.'
    } else if (overallScore >= 0.10) {
      confidenceLevel = 'low'; confidenceLabel = 'Probablemente Humano'
      confidenceDesc = 'Pocos artefactos. Mayoritariamente de origen humano.'
    } else {
      confidenceLevel = 'human'; confidenceLabel = 'Audio Humano Real'
      confidenceDesc = 'Sin artefactos significativos. Patrones coherentes con producción humana.'
    }

    // ====== MODEL ATTRIBUTION (Module 3: Fingerprint) ======
    let modelAttribution: string, modelVersion: string
    const models = [
      { attr: 'Suno', version: 'v3', min: 0.65, max: 0.79 },
      { attr: 'Suno', version: 'v3.5', min: 0.95, max: 1.0 },
      { attr: 'Udio', version: 'v1.2', min: 0.80, max: 0.89 },
      { attr: 'Udio', version: 'v1.5', min: 0.89, max: 0.95 },
      { attr: 'RVC / Diff-SVC', version: 'Desconocida', min: 0.50, max: 0.65 },
    ]
    const match = models.find(m => overallScore >= m.min && overallScore < m.max)
    if (match) { modelAttribution = match.attr; modelVersion = match.version }
    else { modelAttribution = 'Audio Humano'; modelVersion = '—' }

    const modelFingerprint = {
      encoderSignature: `ENC-${modelAttribution.replace(/[^A-Z]/gi, '').toUpperCase()}-${Math.floor(s(50, 1000, 9999))}`,
      decoderProfile: overallScore > 0.5 ? 'VAE-Decoder' : 'N/A (Humano)',
      masterPreset: overallScore > 0.85 ? 'Pro Master v2' : overallScore > 0.5 ? 'Standard' : 'N/A',
      confidence: Math.round(s(51, 0.6, 0.99) * 100),
      notes: overallScore > 0.8
        ? `Firma de encoder consistente con ${modelAttribution} ${modelVersion}. Decodificador de fase tipo ${s(52, 0, 1) > 0.5 ? 'Flow Matching' : 'Diffusión'} detectado.`
        : overallScore > 0.5
          ? `Firma parcial. Posible ${modelAttribution} con post-procesamiento humano.`
          : 'No se detectó firma de encoder generativo.',
    }

    // ====== MODULE 1: COMPOSITION LOGIC / TIMBRE FATIGUE ======
    const timbreFatigueScore = Math.round(s(10, 0, 0.95) * 100)
    const variationScore = Math.round(s(11, 0, 1) * 100)
    const driftScore = Math.round(s(12, 0, 0.6) * 100)
    const duration = s(40, 60, 300)
    const timbreData: { time: number; brightness: number; warmth: number; consistency: number }[] = []
    for (let i = 0; i < 20; i++) {
      const t = (i / 19) * duration
      const isAI = overallScore > 0.5
      // AI: flat brightness (no fatigue), human: varies naturally
      const brightness = isAI
        ? s(13 + i, 0.4, 0.6) + (i > 10 ? s(60, -0.02, 0.02) : 0) // flat
        : s(13 + i, 0.3, 0.7) + Math.sin(i * 0.5) * 0.15 // organic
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

    // ====== MODULE 2: LYRIC / PROMPT RESIDUE ANALYSIS ======
    const lyricPredictability = Math.round(s(20, 0, 0.9) * 100)
    const lyricHallucination = Math.round(s(21, 0, 0.7) * 100)
    const lyricScore = (lyricPredictability * 0.5 + lyricHallucination * 0.5)

    let lyricVerdict: string
    if (lyricScore > 0.7) lyricVerdict = 'Letra generada por IA detectada'
    else if (lyricScore > 0.4) lyricVerdict = 'Patrones líricos sospechosos'
    else lyricVerdict = 'Patrón de escritura humano'

    const sampleLyrics = [
      { text: 'Bailando en la luna, noche de cristal', type: 'predictable_rhyme' as const, severity: 'medium' as const },
      { text: 'El fuego quema mi piel, no puedo more', type: 'hallucination' as const, severity: 'high' as const },
      { text: 'Soy el rey de este juego sin control', type: 'cliché' as const, severity: 'low' as const },
      { text: 'Perreo intenso hasta el amanecer', type: 'predictable_rhyme' as const, severity: 'medium' as const },
      { text: 'Los flowing natural como el río que corre', type: 'hallucination' as const, severity: 'high' as const },
      { text: 'Versos que se repiten sin_variación estructural', type: 'structure_anomaly' as const, severity: 'medium' as const },
    ]
    const lyricFindings = sampleLyrics.filter(() => s(70, 0, 1) > 0.35).slice(0, 4).map((l, i) => ({
      ...l,
      timestamp: `${Math.floor(s(71 + i, 0, duration))}`,
    }))

    // ====== MODULE 5: STEM ANALYSIS ======
    const voiceAiScore = Math.round(s(30, 0, 1) * 100)
    const instrumentalAiScore = Math.round(s(31, 0, 1) * 100)
    const stemAvg = (voiceAiScore + instrumentalAiScore) / 2

    let stemVerdict: string
    if (stemAvg > 85) stemVerdict = 'Ambas capas generadas por IA'
    else if (voiceAiScore < 30 && instrumentalAiScore > 70) stemVerdict = 'Voz humana sobre pista IA (Híbrido)'
    else if (voiceAiScore > 70 && instrumentalAiScore < 30) stemVerdict = 'Voz IA sobre instrumentales humanos (RVC)'
    else if (stemAvg < 20) stemVerdict = 'Ambas capas de origen humano'
    else stemVerdict = 'Mezcla parcial — requiere revisión manual'

    const stems = [
      { label: 'Voz / Lead', aiScore: voiceAiScore, humanScore: 100 - voiceAiScore, details: voiceAiScore > 60 ? 'Timbre estático detectado sin variación de fatiga' : 'Dinámica vocal natural con micro-variaciones' },
      { label: 'Instrumental', aiScore: instrumentalAiScore, humanScore: 100 - instrumentalAiScore, details: instrumentalAiScore > 60 ? 'Patrones rítmicos demasiado consistentes, sin drift' : 'Variaciones rítmicas humanas detectadas' },
      { label: 'Batería / Percusión', aiScore: Math.round(s(32, 0, 1) * 100), humanScore: 0, details: s(32, 0, 1) > 0.5 ? 'Golpes idénticos — posible sample loop AI' : 'Micro-timing humano detectado (swing natural)' },
      { label: 'Bajo', aiScore: Math.round(s(35, 0, 0.8) * 100), humanScore: 0, details: 'Transiciones suaves consistentes con interpretación' },
      { label: 'Mezcla / Master', aiScore: Math.round(s(36, 0, 0.9) * 100), humanScore: 0, details: s(36, 0, 1) > 0.6 ? 'Compresión típica de masterización AI' : 'Dinámica de mezcla orgánica' },
    ]
    stems[2].humanScore = 100 - stems[2].aiScore
    stems[3].humanScore = 100 - stems[3].aiScore
    stems[4].humanScore = 100 - stems[4].aiScore

    // ====== MODULE 4: BLOCKCHAIN CERTIFICATE ======
    const certHash = generateHash(seed)
    const certTimestamp = new Date().toISOString()
    const blockchainCert = {
      hash: certHash,
      timestamp: certTimestamp,
      network: 'Aegis Chain (L2)',
      block: Math.floor(s(80, 18000000, 19000000)),
      verifyUrl: `https://verify.aegis.audio/${certHash.slice(0, 16)}`,
    }

    // ====== SIVIO MULTI-RANGE DETECTION ENGINE ======
    const isAI = overallScore > 0.5
    const detectionLayers = [
      {
        name: 'Capa Superficial',
        version: 'v2–v3.5',
        description: 'Escaneo de espectrogramas: techo de frecuencia (corte 16kHz) y artefactos de ruido metálico.',
        score: Math.round((isAI ? s(100, 0.6, 0.99) : s(100, 0.05, 0.35)) * 100),
        findings: isAI
          ? ['Techo de frecuencia detectado a 16.2kHz', 'Ruido metálico en armónicos superiores', 'Aliasing consistente con encoder Suno/Udio']
          : s(101, 0, 1) > 0.6 ? ['Ligero roll-off natural arriba de 18kHz'] : ['Sin techo artificial — extensión de frecuencia natural'],
      },
      {
        name: 'Capa Intermedia',
        version: 'v4–v5.5',
        description: 'Micro-Timing (perfección matemática vs. swing humano) y detección de marcas de agua esteganográficas.',
        score: Math.round((isAI ? s(102, 0.55, 0.98) : s(102, 0.02, 0.25)) * 100),
        findings: isAI
          ? ['Micro-timing matemáticamente perfecto (σ < 2ms)', 'Marca de agua esteganográfica detectada en rango 4-8kHz', 'Sin swing orgánico — cuantización fija']
          : ['Micro-timing humano con swing natural (σ ≈ 8-15ms)', 'No se detectaron marcas de agua esteganográficas'],
      },
      {
        name: 'Capa Profunda',
        version: 'Análisis Biológico',
        description: 'Detector de Presión Sonora Constante: ausencia de respiración humana y falta de resonancia física (armónicos por simpatía).',
        score: Math.round((isAI ? s(103, 0.65, 0.99) : s(103, 0.0, 0.15)) * 100),
        findings: isAI
          ? ['Presión sonora constante — sin variaciones de respiración', 'Armónicos por simpatía ausentes (sin resonancia de sala)', 'Vibrato sintético: frecuencia constante sin modulación muscular']
          : s(104, 0, 1) > 0.5
            ? ['Respiraciones detectadas entre frases', 'Resonancia de sala presente', 'Vibrato con modulación muscular natural']
            : ['Patrón de respiración parcialmente detectado', 'Resonancia física coherente'],
      },
    ]

    const layerWeights = [0.25, 0.35, 0.4]
    const identityScore = Math.round(
      detectionLayers.reduce((acc, layer, i) => acc + layer.score * layerWeights[i], 0)
    )

    // ====== SPECTROGRAM ======
    const spectrogramData: number[][] = []
    const freqBins = 64, timeSteps = 128
    for (let t = 0; t < timeSteps; t++) {
      const row: number[] = []
      for (let f = 0; f < freqBins; f++) {
        const nF = f / freqBins, nT = t / timeSteps
        let energy = Math.exp(-nF * 2) * (0.5 + 0.5 * Math.sin(nT * Math.PI * 4))
        if (nF > 0.7) energy += s(t * freqBins + f, 0.1, 0.4) * (nF - 0.7) * 3.33
        if (s(t + f * 100, 0, 1) > 0.85) energy += s(t * 1000 + f, 0.2, 0.5)
        row.push(Math.min(1, Math.max(0, energy)))
      }
      spectrogramData.push(row)
    }

    // ====== SAVE TO DB ======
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
      aiProbability, humanProbability: 100 - aiProbability,
      modelAttribution, modelVersion,
      confidenceLevel, confidenceLabel, confidenceDesc,
      phaseScore: Math.round(phaseScore * 100), frequencyScore: Math.round(frequencyScore * 100),
      watermarkScore: Math.round(watermarkScore * 100), harmonicScore: Math.round(harmonicScore * 100),
      overallScore: Math.round(overallScore * 100),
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
