import { promises as fs } from 'fs'
import path from 'path'

// ====================================================================
// AEGIS AUDIO — Training Profile Engine
// Builds reference profiles from labeled audio samples to improve
// classification accuracy. Works like a simple nearest-centroid classifier.
// ====================================================================

export interface FeatureVector {
  dynamicRangeScore: number
  energyConsistency: number
  noiseFloorScore: number
  transientScore: number
  stereoWidthScore: number
  clippingScore: number
  spectralFlatnessEst: number
  aiProbability: number
  dynamicRangeDb: number
  noiseFloorDb: number
  transientDensity: number
  stereoCorrelation: number
  duration: number
}

export interface CategoryProfile {
  mean: FeatureVector
  std: FeatureVector
  count: number
}

export interface TrainingProfile {
  ai: CategoryProfile
  human: CategoryProfile
  createdAt: string
  accuracy: number
  featureWeights: Record<string, number>
  featureImportance: { name: string; importance: number; aiMean: number; humanMean: number; separation: number }[]
}

const FEATURE_KEYS: (keyof FeatureVector)[] = [
  'dynamicRangeScore', 'energyConsistency', 'noiseFloorScore',
  'transientScore', 'stereoWidthScore', 'clippingScore',
  'spectralFlatnessEst', 'aiProbability', 'dynamicRangeDb',
  'noiseFloorDb', 'transientDensity', 'stereoCorrelation', 'duration',
]

const DISCRIMINATING_WEIGHTS: Record<string, number> = {
  dynamicRangeScore: 0.18,
  energyConsistency: 0.15,
  noiseFloorScore: 0.15,
  transientScore: 0.13,
  stereoWidthScore: 0.12,
  clippingScore: 0.07,
  spectralFlatnessEst: 0.08,
  dynamicRangeDb: 0.04,
  noiseFloorDb: 0.04,
  transientDensity: 0.02,
  stereoCorrelation: 0.02,
}

// In-memory cache
let cachedProfile: TrainingProfile | null = null
let profileTimestamp: string | null = null

// ====================================================================
// BUILD PROFILE from labeled features
// ====================================================================

export function buildProfile(aiFeatures: FeatureVector[], humanFeatures: FeatureVector[]): TrainingProfile {
  const ai = buildCategoryProfile(aiFeatures)
  const human = buildCategoryProfile(humanFeatures)

  // Compute feature importance (separation between classes)
  const featureImportance = FEATURE_KEYS
    .filter(k => DISCRIMINATING_WEIGHTS[k])
    .map(k => {
      const aiMean = ai.mean[k]
      const humanMean = human.mean[k]
      const aiStd = ai.std[k]
      const humanStd = human.std[k]
      const pooledStd = Math.sqrt((aiStd * aiStd + humanStd * humanStd) / 2) || 1
      const separation = Math.abs(aiMean - humanMean) / pooledStd
      return {
        name: k,
        importance: Math.min(1, separation / 3), // normalize to 0-1
        aiMean: Math.round(aiMean * 100) / 100,
        humanMean: Math.round(humanMean * 100) / 100,
        separation: Math.round(separation * 100) / 100,
      }
    })
    .sort((a, b) => b.separation - a.separation)

  // Estimate self-test accuracy
  const allCorrect = [...aiFeatures.map(f => ({ f, label: 'ai' })), ...humanFeatures.map(f => ({ f, label: 'human' }))]
  let correct = 0
  for (const { f, label } of allCorrect) {
    const score = classifyAgainstProfile(f, ai, human)
    if ((score > 50 && label === 'ai') || (score <= 50 && label === 'human')) correct++
  }
  const accuracy = allCorrect.length > 0 ? correct / allCorrect.length : 0

  const profile: TrainingProfile = {
    ai, human,
    createdAt: new Date().toISOString(),
    accuracy: Math.round(accuracy * 100),
    featureWeights: DISCRIMINATING_WEIGHTS,
    featureImportance,
  }

  // Cache it
  cachedProfile = profile
  profileTimestamp = profile.createdAt

  return profile
}

function buildCategoryProfile(features: FeatureVector[]): CategoryProfile {
  if (features.length === 0) {
    const zero = {} as FeatureVector
    for (const k of FEATURE_KEYS) zero[k] = 0
    return { mean: zero, std: zero, count: 0 }
  }

  const n = features.length
  const mean = {} as FeatureVector
  const std = {} as FeatureVector

  for (const k of FEATURE_KEYS) {
    const values = features.map(f => f[k]).filter(v => typeof v === 'number' && !isNaN(v))
    if (values.length === 0) {
      mean[k] = 0
      std[k] = 0
      continue
    }
    mean[k] = values.reduce((a, b) => a + b, 0) / values.length
    const variance = values.reduce((sum, v) => sum + (v - mean[k]) ** 2, 0) / values.length
    std[k] = Math.sqrt(variance)
  }

  return { mean, std, count: n }
}

// ====================================================================
// CLASSIFY a new sample against a profile
// ====================================================================

export function classifyAgainstProfile(
  features: FeatureVector,
  aiProfile: CategoryProfile,
  humanProfile: CategoryProfile,
): number {
  // Weighted distance-based classification
  // Lower distance to a centroid = more likely that class
  let aiDistance = 0
  let humanDistance = 0
  let totalWeight = 0

  for (const k of FEATURE_KEYS) {
    const weight = DISCRIMINATING_WEIGHTS[k] || 0
    if (weight === 0) continue

    const value = features[k]
    if (typeof value !== 'number' || isNaN(value)) continue

    const aiStd = Math.max(aiProfile.std[k], 0.1)
    const humanStd = Math.max(humanProfile.std[k], 0.1)

    // Normalized z-score distance
    const dAi = Math.abs((value - aiProfile.mean[k]) / aiStd)
    const dHuman = Math.abs((value - humanProfile.mean[k]) / humanStd)

    aiDistance += dAi * weight
    humanDistance += dHuman * weight
    totalWeight += weight
  }

  if (totalWeight === 0) return 50

  aiDistance /= totalWeight
  humanDistance /= totalWeight

  // Convert distances to probability: closer to AI → higher probability
  // Using softmax-like conversion
  const temp = 2.0 // temperature parameter
  const aiExp = Math.exp(-aiDistance * temp)
  const humanExp = Math.exp(-humanDistance * temp)
  const aiProb = (aiExp / (aiExp + humanExp)) * 100

  return Math.round(Math.max(0, Math.min(100, aiProb)))
}

// ====================================================================
// GET / SET cached profile
// ====================================================================

export function getCachedProfile(): TrainingProfile | null {
  return cachedProfile
}

export function setCachedProfile(profile: TrainingProfile): void {
  cachedProfile = profile
  profileTimestamp = profile.createdAt
}

export function clearCachedProfile(): void {
  cachedProfile = null
  profileTimestamp = null
}

// ====================================================================
// BLEND trained probability with original probability
// ====================================================================

export function blendProbabilities(
  originalProb: number,
  trainedProb: number,
  confidence: number, // 0-1, based on sample count and accuracy
): number {
  // Higher confidence = more weight to trained result
  // Start blending at 3+ samples per category, full weight at 15+
  const blendWeight = Math.min(0.8, confidence)
  const blended = originalProb * (1 - blendWeight) + trainedProb * blendWeight
  return Math.round(Math.max(0, Math.min(100, blended)))
}

// ====================================================================
// PARSE features from JSON (stored in DB)
// ====================================================================

export function parseFeatures(json: string | null): FeatureVector | null {
  if (!json) return null
  try {
    const parsed = JSON.parse(json)
    return {
      dynamicRangeScore: parsed.dynamicRangeScore ?? 0,
      energyConsistency: parsed.energyConsistency ?? 0,
      noiseFloorScore: parsed.noiseFloorScore ?? 0,
      transientScore: parsed.transientScore ?? 0,
      stereoWidthScore: parsed.stereoWidthScore ?? 0,
      clippingScore: parsed.clippingScore ?? 0,
      spectralFlatnessEst: parsed.spectralFlatnessEst ?? 0,
      aiProbability: parsed.aiProbability ?? 0,
      dynamicRangeDb: parsed.dynamicRangeDb ?? 0,
      noiseFloorDb: parsed.noiseFloorDb ?? 0,
      transientDensity: parsed.transientDensity ?? 0,
      stereoCorrelation: parsed.stereoCorrelation ?? 0,
      duration: parsed.duration ?? 0,
    }
  } catch {
    return null
  }
}
