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
  time: number     // seconds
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

export interface AnalysisResult {
  id: string
  fileName: string
  fileSize: number
  duration: number
  sampleRate: number
  channels: number
  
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
  resultsTab: 'overview' | 'engine' | 'stems' | 'lyrics' | 'forensics' | 'report' | 'certificate'
  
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
  setResultsTab: (tab) => set({ resultsTab: tab as 'overview' | 'stems' | 'lyrics' | 'forensics' | 'certificate' }),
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
