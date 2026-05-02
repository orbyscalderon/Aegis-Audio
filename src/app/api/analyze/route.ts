import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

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
  const seed = fileName.length + fileSize
  const pseudoRandom = (min: number, max: number, offset: number = 0) => {
    const x = Math.sin(seed + offset) * 10000
    return min + (x - Math.floor(x)) * (max - min)
  }
  
  // Generate spectrogram data (simplified frequency bins x time steps)
  const spectrogramData: number[][] = []
  const freqBins = 64
  const timeSteps = 128
  
  for (let t = 0; t < timeSteps; t++) {
    const row: number[] = []
    for (let f = 0; f < freqBins; f++) {
      const normalizedF = f / freqBins
      const normalizedT = t / timeSteps
      
      // Base energy curve
      let energy = Math.exp(-normalizedF * 2) * (0.5 + 0.5 * Math.sin(normalizedT * Math.PI * 4))
      
      // Add AI artifacts at high frequencies (16k+ equivalent zone)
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
  const phaseScore = pseudoRandom(0.15, 0.95, 1)
  const frequencyScore = pseudoRandom(0.1, 0.92, 2)
  const watermarkScore = pseudoRandom(0, 0.88, 3)
  const harmonicScore = pseudoRandom(0.1, 0.9, 4)
  
  const overallScore = (phaseScore * 0.3 + frequencyScore * 0.25 + watermarkScore * 0.2 + harmonicScore * 0.25)
  
  const aiProbability = Math.round(overallScore * 100)
  const humanProbability = 100 - aiProbability
  
  // Model attribution based on scores
  let modelAttribution = 'Indeterminado'
  if (overallScore > 0.85) {
    modelAttribution = 'Suno v3.5'
  } else if (overallScore > 0.75) {
    modelAttribution = 'Udio v1.5'
  } else if (overallScore > 0.65) {
    modelAttribution = 'Suno v3'
  } else if (overallScore > 0.5) {
    modelAttribution = 'RVC / Diff-SVC'
  } else {
    modelAttribution = 'Audio Humano Detectado'
  }
  
  return {
    aiProbability,
    humanProbability,
    modelAttribution,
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
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { error: 'No se proporcionó ningún archivo de audio' },
        { status: 400 }
      )
    }
    
    // Validate file type
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg', 'audio/flac', 'audio/webm', 'audio/x-wav']
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(mp3|wav|mp4|m4a|ogg|flac|webm)$/i)) {
      return NextResponse.json(
        { error: 'Formato de archivo no soportado. Use MP3, WAV, FLAC, OGG o M4A.' },
        { status: 400 }
      )
    }
    
    // Validate file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'El archivo excede el límite de 50MB' },
        { status: 400 }
      )
    }
    
    // Simulate analysis processing time
    await new Promise(resolve => setTimeout(resolve, 2500 + Math.random() * 1500))
    
    const analysis = generateAnalysis(file.name, file.size)
    
    // Save to database
    const savedAnalysis = await db.analysis.create({
      data: {
        fileName: file.name,
        fileSize: file.size,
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
      fileName: file.name,
      fileSize: file.size,
      ...analysis,
      timestamp: savedAnalysis.createdAt.toISOString(),
    })
  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json(
      { error: 'Error al procesar el análisis. Intente nuevamente.' },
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
      { error: 'Error al obtener el historial' },
      { status: 500 }
    )
  }
}
