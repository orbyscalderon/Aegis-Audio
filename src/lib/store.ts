import { create } from 'zustand'

export interface StemResult {
  label: string
  aiScore: number
  humanScore: number
  details: string
}

export interface LyricFinding {
  type: 'predictable_rhyme' | 'hallucination' | 'cliché' | 'structure_anomaly'
  text: string
  severity: 'low' | 'medium' | 'high'
  timestamp?: string
}

export interface TimbrePoint {
  time: number
  brightness: number
  warmth: number
  consistency: number
}

export interface BlockchainCert {
  hash: string
  timestamp: string
  network: string
  block: number
  verifyUrl: string
}

export interface DetectionLayer {
  name: string
  version: string
  description: string
  score: number
  findings: string[]
}

export interface FXChainAnalysis {
  reverbLinearity: number      // 0-100: how logarithmic the reverb tail is (high = DAW plugin)
  reverbMicroCuts: number       // 0-100: micro-cuts in reverb tail (high = AI)
  compressionNaturalness: number // 0-100: natural vs AI compression
  delayConsistency: number      // 0-100: delay effect consistency
  stereoWidth: number           // 0-100: stereo imaging quality
  findings: string[]
  verdict: string
}

export interface BiologicalTraces {
  formantPresence: number       // 0-100: throat/vocal tract formant detection
  breathPattern: number         // 0-100: breathing between phrases
  vibratoModulation: number     // 0-100: muscular vibrato vs constant synthetic
  resonanceHarmonics: number    // 0-100: sympathetic resonance (room/body)
  vocalFatigue: number          // 0-100: biological fatigue over time
  findings: string[]
  verdict: string
}

export interface DAWProduction {
  detected: boolean
  confidence: number
  tools: string[]               // detected plugins/tools
  masterQuality: string         // 'Professional' | 'Semi-Pro' | 'Basic' | 'AI Master'
  workstation: string           // likely DAW
  notes: string
}

export interface PhaseCoherenceData {
  kickBassSeparation: number    // 0-100: how separated kick and bass are
  phaseConsistency: number      // 0-100: overall phase coherence across tracks
  frequencyOverlap: number      // 0-100: frequency overlap between elements
  stereoField: number           // 0-100: stereo imaging coherence
  findings: string[]
  verdict: string
}

export type OriginCategory = 'organic' | 'daw' | 'ai'

export interface AnalysisResult {
  id: string
  fileName: string
  fileSize: number
  duration: number
  sampleRate: number
  channels: number

  // === 3-TIER ORIGIN CLASSIFICATION ===
  originCategory: OriginCategory
  originLabel: string           // "Origen Humano Orgánico" | "Producido en DAW - Origen Humano" | "Generado por IA"
  originDesc: string            // Professional analysis description
  originEmoji: string           // "🟢" | "🔵" | "🔴"

  // Core
  aiProbability: number
  humanProbability: number
  modelAttribution: string
  modelVersion: string
  confidenceLevel: 'critical' | 'high' | 'hybrid' | 'low' | 'human'
  confidenceLabel: string
  confidenceDesc: string

  // Core scores
  phaseScore: number
  frequencyScore: number
  watermarkScore: number
  harmonicScore: number
  overallScore: number

  // === NEW: Phase Coherence ("Grid" vs "Phase Coherence") ===
  phaseCoherence: PhaseCoherenceData

  // === NEW: Harmonic Purity & Noise Floor ===
  harmonicPurity: number        // 0-100: plugin harmonics vs AI noise
  noiseFloorLevel: number       // 0-100: AI diffusion noise floor detection
  harmonicPurityFindings: string[]
  noiseFloorFindings: string[]

  // === NEW: FX Chain Analysis ===
  fxChain: FXChainAnalysis

  // === NEW: Biological Traces ===
  biologicalTraces: BiologicalTraces

  // === NEW: DAW Production Detection ===
  dawProduction: DAWProduction

  // 1. Composition Logic / Timbre Fatigue
  timbreFatigueScore: number
  variationScore: number
  driftScore: number
  timbreData: TimbrePoint[]

  // 2. Lyric / Prompt Residue Analysis
  lyricPredictability: number
  lyricHallucination: number
  lyricVerdict: string
  lyricFindings: LyricFinding[]

  // 3. Model Fingerprint / Version Attribution
  modelFingerprint: {
    encoderSignature: string
    decoderProfile: string
    masterPreset: string
    confidence: number
    notes: string
  }

  // 4. Blockchain Certificate
  blockchainCert: BlockchainCert

  // 5. Stem Analysis
  voiceAiScore: number
  instrumentalAiScore: number
  stemVerdict: string
  stems: StemResult[]

  // SIVIO Multi-Range Engine
  detectionLayers: DetectionLayer[]
  identityScore: number

  // Spectrogram
  spectrogramData: number[][]

  timestamp: string
}

interface AegisStore {
  uploadedFile: File | null
  isAnalyzing: boolean
  analysisResult: AnalysisResult | null
  analysisHistory: AnalysisResult[]
  currentView: 'home' | 'results'
  resultsTab: string

  setUploadedFile: (file: File | null) => void
  setIsAnalyzing: (isAnalyzing: boolean) => void
  setAnalysisResult: (result: AnalysisResult | null) => void
  setCurrentView: (view: 'home' | 'results') => void
  setResultsTab: (tab: string) => void
  addToHistory: (result: AnalysisResult) => void
  clearHistory: () => void
  resetAnalysis: () => void
}

export const useAegisStore = create<AegisStore>((set) => ({
  uploadedFile: null,
  isAnalyzing: false,
  analysisResult: null,
  analysisHistory: [],
  currentView: 'home',
  resultsTab: 'overview',

  setUploadedFile: (file) => set({ uploadedFile: file }),
  setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
  setAnalysisResult: (result) => set({ analysisResult: result, resultsTab: 'overview' }),
  setCurrentView: (view) => set({ currentView: view }),
  setResultsTab: (tab) => set({ resultsTab: tab }),
  addToHistory: (result) => set((state) => ({
    analysisHistory: [result, ...state.analysisHistory].slice(0, 20)
  })),
  clearHistory: () => set({ analysisHistory: [] }),
  resetAnalysis: () => set({
    uploadedFile: null,
    analysisResult: null,
    isAnalyzing: false,
    currentView: 'home',
    resultsTab: 'overview',
  }),
}))
