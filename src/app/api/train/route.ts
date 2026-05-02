import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import {
  buildProfile,
  getCachedProfile,
  parseFeatures,
  setCachedProfile,
} from '@/lib/training-profile'

// GET /api/train - Get current training status
export async function GET() {
  try {
    // Count files in each category
    const aiFiles = await db.audioFile.findMany({
      where: { category: 'ai', features: { not: null } },
    })
    const humanFiles = await db.audioFile.findMany({
      where: { category: 'human', features: { not: null } },
    })

    const aiCount = aiFiles.length
    const humanCount = humanFiles.length

    // Get latest training session
    const latestSession = await db.trainingSession.findFirst({
      orderBy: { createdAt: 'desc' },
    })

    // Get cached profile
    const cached = getCachedProfile()

    // Training history
    const history = await db.trainingSession.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
    })

    return NextResponse.json({
      aiSamples: aiCount,
      humanSamples: humanCount,
      totalSamples: aiCount + humanCount,
      hasTrained: !!cached || !!latestSession,
      currentProfile: cached || (latestSession?.profileData ? JSON.parse(latestSession.profileData) : null),
      lastTraining: latestSession?.createdAt || null,
      history,
      canTrain: aiCount >= 1 && humanCount >= 1,
    })
  } catch (error) {
    console.error('Error getting training status:', error)
    return NextResponse.json(
      { error: 'Error al obtener estado del entrenamiento' },
      { status: 500 }
    )
  }
}

// POST /api/train - Run training on all library files
export async function POST(request: NextRequest) {
  try {
    // Get all files with features
    const aiFiles = await db.audioFile.findMany({
      where: { category: 'ai', features: { not: null } },
    })
    const humanFiles = await db.audioFile.findMany({
      where: { category: 'human', features: { not: null } },
    })

    if (aiFiles.length === 0 || humanFiles.length === 0) {
      return NextResponse.json(
        { error: 'Se necesita al menos 1 archivo en cada categoria para entrenar' },
        { status: 400 }
      )
    }

    // Parse features
    const aiFeatures = aiFiles
      .map(f => parseFeatures(f.features))
      .filter((f): f is NonNullable<typeof f> => f !== null)

    const humanFeatures = humanFiles
      .map(f => parseFeatures(f.features))
      .filter((f): f is NonNullable<typeof f> => f !== null)

    if (aiFeatures.length === 0 || humanFeatures.length === 0) {
      return NextResponse.json(
        { error: 'No se pudieron extraer caracteristicas de los archivos' },
        { status: 400 }
      )
    }

    // Build the profile
    const profile = buildProfile(aiFeatures, humanFeatures)

    // Save training session to DB
    const session = await db.trainingSession.create({
      data: {
        aiSamples: aiFeatures.length,
        humanSamples: humanFeatures.length,
        accuracy: profile.accuracy,
        profileData: JSON.stringify(profile),
      },
    })

    return NextResponse.json({
      success: true,
      sessionId: session.id,
      aiSamples: aiFeatures.length,
      humanSamples: humanFeatures.length,
      accuracy: profile.accuracy,
      featureImportance: profile.featureImportance.slice(0, 7),
      createdAt: session.createdAt,
    })
  } catch (error) {
    console.error('Error training:', error)
    return NextResponse.json(
      { error: 'Error durante el entrenamiento' },
      { status: 500 }
    )
  }
}
