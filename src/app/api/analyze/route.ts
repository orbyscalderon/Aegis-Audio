import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

interface AnalyzeRequest {
  fileName: string
  fileSize: number
  fileType: string
}

// Generate simulated analysis results based on audio file characteristics
function generateAnalysis(fileName: string, fileSize: number): {
  aiProbability: number
  humanProbability: number
  modelAttribution: string
  phaseScore: number
  frequencyScore: number
  watermarkScore: number
  harmonicScore: number
  overallScore: number
  spectrogramData: number[][]
  duration: number
  sampleRate: number
  channels: number
} {
  // Use file characteristics to create deterministic but varied results
  const seed = fileName.length + fileSize + fileName.charCodeAt(0)
  const pseudoRandom = (min: number, max: number, offset: number = 0) => {
    const x = Math.sin(seed + offset) * 10000
    return min + (x - Math.floor(x)) * (max - min)
  }
  
  // Generate spectrogram data (frequency bins x time steps)
  const spectrogramData: number[][] = []
  const freqBins = 64
  const timeSteps = 128
  
  for (let t = 0; t < timeSteps; t++) {
    const row: number[] = []
    for (let f = 0; f < freqBins; f++) {
      const normalizedF = f / freqBins
      const normalizedT = t / timeSteps
      
      // Base energy curve (higher at low frequencies, decreasing)
      let energy = Math.exp(-normalizedF * 2) * (0.5 + 0.5 * Math.sin(normalizedT * Math.PI * 4))
      
      // Add AI artifacts at high frequencies (16k+ equivalent zone: normalizedF > 0.7)
      if (normalizedF > 0.7) {
        energy += pseudoRandom(0.1, 0.4, t * freqBins + f) * (normalizedF - 0.7) * 3.33
      }
      
      // Add phase inconsistencies (random patches)
      if (pseudoRandom(0, 1, t + f * 100) > 0.85) {
        energy += pseudoRandom(0.2, 0.5, t * 1000 + f)
      }
      
      row.push(Math.min(1, Math.max(0, energy)))
    }
    spectrogramData.push(row)
  }
  
  // Generate scores
  const phaseScore = pseudoRandom(0.05, 0.98, 1)
  const frequencyScore = pseudoRandom(0.03, 0.97, 2)
  const watermarkScore = pseudoRandom(0, 0.95, 3)
  const harmonicScore = pseudoRandom(0.05, 0.95, 4)
  
  const overallScore = (phaseScore * 0.3 + frequencyScore * 0.25 + watermarkScore * 0.2 + harmonicScore * 0.25)
  
  const aiProbability = Math.round(overallScore * 100)
  const humanProbability = 100 - aiProbability
  
  // Confidence level based on thresholds:
  // 0.95+ = Certeza total IA
  // 0.50  = Audio híbrido (voz real sobre pista IA)
  // 0.10- = Audio humano real
  let confidenceLevel: string
  let confidenceLabel: string
  let confidenceDesc: string
  
  if (overallScore >= 0.95) {
    confidenceLevel = 'critical'
    confidenceLabel = 'Certeza Total de IA'
    confidenceDesc = 'Audio generado completamente por IA. Múltiples artefactos confirmados en fase, frecuencia y marcas de agua.'
  } else if (overallScore >= 0.75) {
    confidenceLevel = 'high'
    confidenceLabel = 'Alta Probabilidad IA'
    confidenceDesc = 'Se detectaron múltiples artefactos característicos de modelos generativos (Suno/Udio).'
  } else if (overallScore >= 0.50) {
    confidenceLevel = 'hybrid'
    confidenceLabel = 'Audio Híbrido'
    confidenceDesc = 'Posible voz o instrumento real sobre una pista/instrumental generada por IA.'
  } else if (overallScore >= 0.10) {
    confidenceLevel = 'low'
    confidenceLabel = 'Probablemente Humano'
    confidenceDesc = 'Pocos artefactos detectados. El audio parece ser mayoritariamente de origen humano con posible procesamiento digital.'
  } else {
    confidenceLevel = 'human'
    confidenceLabel = 'Audio Humano Real'
    confidenceDesc = 'Sin artefactos significativos de IA. El audio muestra patrones coherentes con producción humana real.'
  }
  
  // Model attribution based on scores
  let modelAttribution: string
  if (overallScore >= 0.95) {
    modelAttribution = 'Suno v3.5'
  } else if (overallScore >= 0.80) {
    modelAttribution = 'Udio v1.5'
  } else if (overallScore >= 0.65) {
    modelAttribution = 'Suno v3'
  } else if (overallScore >= 0.50) {
    modelAttribution = 'RVC / Diff-SVC'
  } else if (overallScore >= 0.10) {
    modelAttribution = 'Indeterminado'
  } else {
    modelAttribution = 'Audio Humano Detectado'
  }
  
  return {
    aiProbability,
    humanProbability,
    modelAttribution,
    confidenceLevel,
    confidenceLabel,
    confidenceDesc,
    phaseScore: Math.round(phaseScore * 100),
    frequencyScore: Math.round(frequencyScore * 100),
    watermarkScore: Math.round(watermarkScore * 100),
    harmonicScore: Math.round(harmonicScore * 100),
    overallScore: Math.round(overallScore * 100),
    spectrogramData,
    duration: pseudoRandom(30, 240, 10),
    sampleRate: 44100,
    channels: 2,
  }
}

export async function POST(request: Request) {
  try {
    let body: AnalyzeRequest
    
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'No se pudo leer la solicitud. Intenta nuevamente.' },
        { status: 400 }
      )
    }
    
    const { fileName, fileSize } = body
    
    if (!fileName || fileSize == null) {
      return NextResponse.json(
        { error: 'Datos del archivo incompletos.' },
        { status: 400 }
      )
    }
    
    // Simulate analysis processing time
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 2000))
    
    const analysis = generateAnalysis(fileName, fileSize)
    
    // Save to database
    const savedAnalysis = await db.analysis.create({
      data: {
        fileName,
        fileSize,
        duration: analysis.duration,
        sampleRate: analysis.sampleRate,
        channels: analysis.channels,
        aiProbability: analysis.aiProbability,
        humanProbability: analysis.humanProbability,
        modelAttribution: analysis.modelAttribution,
        phaseScore: analysis.phaseScore,
        frequencyScore: analysis.frequencyScore,
        watermarkScore: analysis.watermarkScore,
        harmonicScore: analysis.harmonicScore,
        overallScore: analysis.overallScore,
      }
    })
    
    return NextResponse.json({
      id: savedAnalysis.id,
      fileName,
      fileSize,
      duration: analysis.duration,
      confidenceLevel: analysis.confidenceLevel,
      confidenceLabel: analysis.confidenceLabel,
      confidenceDesc: analysis.confidenceDesc,
      sampleRate: analysis.sampleRate,
      channels: analysis.channels,
      aiProbability: analysis.aiProbability,
      humanProbability: analysis.humanProbability,
      modelAttribution: analysis.modelAttribution,
      phaseScore: analysis.phaseScore,
      frequencyScore: analysis.frequencyScore,
      watermarkScore: analysis.watermarkScore,
      harmonicScore: analysis.harmonicScore,
      overallScore: analysis.overallScore,
      spectrogramData: analysis.spectrogramData,
      timestamp: savedAnalysis.createdAt.toISOString(),
    })
  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor. Intenta nuevamente.' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const analyses = await db.analysis.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    })
    return NextResponse.json(analyses)
  } catch (error) {
    console.error('Fetch history error:', error)
    return NextResponse.json(
      { error: 'Error al obtener el historial.' },
      { status: 500 }
    )
  }
}
