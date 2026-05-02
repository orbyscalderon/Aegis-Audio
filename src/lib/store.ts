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
  reverbLinearity: number
  reverbMicroCuts: number
  compressionNaturalness: number
  delayConsistency: number
  stereoWidth: number
  findings: string[]
  verdict: string
}

export interface BiologicalTraces {
  formantPresence: number
  breathPattern: number
  vibratoModulation: number
  resonanceHarmonics: number
  vocalFatigue: number
  findings: string[]
  verdict: string
}

export interface DAWProduction {
  detected: boolean
  confidence: number
  tools: string[]
  masterQuality: string
  workstation: string
  workstationVersion: string   // e.g. "FL Studio 21"
  notes: string
}

export interface PhaseCoherenceData {
  kickBassSeparation: number
  phaseConsistency: number
  frequencyOverlap: number
  stereoField: number
  phaseCorrelation: number      // 0-100: phase correlation score
  sourceSeparability: number    // 0-100: how separable via Spleeter (high = DAW)
  findings: string[]
  verdict: string
}

// ==================== MDIS 4-DIMENSION TYPES ====================

export interface SynthesisDimension {
  label: string                  // 'Huella Neuronal' | 'Huella Algorítmica' | 'Huella Biológica'
  type: 'neural' | 'algorithmic' | 'biological'
  score: number                  // 0-100 confidence
  diffusionNoiseResidue: number  // neural noise trace
  oscillatorPurity: number       // mathematical purity of harmonics
  naturalChaos: number           // complexity of physical sound
  harmonicNoiseRatio: number     // Signal-to-Noise Harmonic Ratio (SNHR)
  transientClarity: number       // 0-100: attack definition
  stereoCollapse: number         // 0-100: stereo image collapse (high = AI)
  structureType: string          // 'Bloques definidos' | 'Transiciones tipo morphing'
  findings: string[]
  verdict: string
}

export interface AudioEngineDimension {
  detectedEngine: string         // 'FL Studio' | 'Ableton Live' | 'Logic Pro' | 'Cubase' | 'Ninguno detectado' | 'N/A (IA)'
  engineVersion: string          // e.g. 'FL Studio 21', 'Ableton Live 12'
  confidence: number             // 0-100
  summingPattern: string         // description of summing algorithm
  ditheringPattern: string       // 64-bit / 32-bit float / aggressive
  quantizationBits: string       // '24 bits' | '32 bits float' | '16 bits (IA compression)'
  warpingArtifacts: string       // 'Ninguno' | 'Beats mode detectado' etc.
  swingCurve: string             // description
  findings: string[]
  verdict: string
}

export interface VSTPluginSignature {
  name: string
  category: 'tuning' | 'synth' | 'analog_emulation' | 'dynamics' | 'reverb' | 'effect' | 'mastering'
  detected: boolean
  confidence: number
  signature: string
  notes: string
}

export interface ProcessingDimension {
  detectedPlugins: VSTPluginSignature[]
  fxChainOrder: string[]         // detected order: ['Autotune', 'Compresor', 'Reverb']
  fxChainLogicDetected: boolean  // sequential processing detected
  reverbOnTopOfCompressed: boolean
  pluginParameterLogic: string   // 'Lógica de parámetros (DAW)' | 'Error de renderizado (IA)'
  tuningOrigin: string           // 'Voz movida hacia nota (DAW)' | 'Voz nació afinada (IA/Real)'
  analogWarmth: string           // 'Emulación SSL/UAD' | 'Ruido sucio de difusión'
  findings: string[]
  verdict: string
}

export interface ForensicFileDimension {
  containerFormat: string        // 'BWF', 'Standard WAV', 'MP3', 'AAC'
  bitDepth: string               // '24 bits', '32 bits float', '16 bits'
  sampleRateActual: number
  bwfMetadata: boolean           // Broadcast Wave Format metadata
  dawHeaderChunks: string        // detected DAW in header
  conversionCount: number        // how many times converted
  renderingSource: string        // 'Renderizado DAW profesional' | 'Compresión neuronal IA' | 'Grabación directa'
  bitratePattern: string         // description
  findings: string[]
  verdict: string
}

export interface MDISMatrix {
  synthesis: SynthesisDimension
  audioEngine: AudioEngineDimension
  processing: ProcessingDimension
  forensicFile: ForensicFileDimension
  unifiedVerdict: string
  unifiedConfidence: number
  decisionTree: string[]         // the path of decisions made
  h6mId: string                  // H6M-AUDIT-2026-XXXXX
}

export interface MicroAutomationData {
  detected: boolean
  pitchAutomation: number        // smoothness of pitch changes (0-100)
  filterAutomation: number       // smoothness of filter cutoff changes
  volumeAutomation: number       // smoothness of volume changes
  automationSmoothness: number   // overall: high = DAW smooth curves, low = AI abrupt
  morphingPatterns: number       // 0-100: morphing detection (high = AI)
  roundRobinVariation: number    // 0-100: round-robin in VIs (high = Kontakt/human)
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
  originLabel: string
  originDesc: string
  originEmoji: string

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

  // Phase Coherence
  phaseCoherence: PhaseCoherenceData

  // Harmonic Purity & Noise Floor
  harmonicPurity: number
  noiseFloorLevel: number
  harmonicPurityFindings: string[]
  noiseFloorFindings: string[]

  // FX Chain Analysis
  fxChain: FXChainAnalysis

  // Biological Traces
  biologicalTraces: BiologicalTraces

  // DAW Production Detection
  dawProduction: DAWProduction

  // Micro-Automation & Round-Robin
  microAutomation: MicroAutomationData

  // MDIS 4-Dimension Matrix
  mdis: MDISMatrix

  // Timbre Fatigue / Composition
  timbreFatigueScore: number
  variationScore: number
  driftScore: number
  timbreData: TimbrePoint[]

  // Lyric / Prompt Residue
  lyricPredictability: number
  lyricHallucination: number
  lyricVerdict: string
  lyricFindings: LyricFinding[]

  // Model Fingerprint
  modelFingerprint: {
    encoderSignature: string
    decoderProfile: string
    masterPreset: string
    confidence: number
    notes: string
  }

  // Blockchain Certificate
  blockchainCert: BlockchainCert

  // Stem Analysis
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
