import { create } from 'zustand'

export interface AnalysisResult {
  id: string
  fileName: string
  fileSize: number
  duration: number
  sampleRate: number
  channels: number
  aiProbability: number
  humanProbability: number
  modelAttribution: string
  confidenceLevel: 'critical' | 'high' | 'hybrid' | 'low' | 'human'
  confidenceLabel: string
  confidenceDesc: string
  phaseScore: number
  frequencyScore: number
  watermarkScore: number
  harmonicScore: number
  overallScore: number
  spectrogramData: number[][]
  timestamp: string
}

interface AegisStore {
  // Upload state
  uploadedFile: File | null
  isAnalyzing: boolean
  analysisResult: AnalysisResult | null
  analysisHistory: AnalysisResult[]
  
  // UI state
  currentView: 'home' | 'results'
  isDarkMode: boolean
  
  // Actions
  setUploadedFile: (file: File | null) => void
  setIsAnalyzing: (isAnalyzing: boolean) => void
  setAnalysisResult: (result: AnalysisResult | null) => void
  setCurrentView: (view: 'home' | 'results') => void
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
  isDarkMode: true,
  
  setUploadedFile: (file) => set({ uploadedFile: file }),
  setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
  setAnalysisResult: (result) => set({ analysisResult: result }),
  setCurrentView: (view) => set({ currentView: view }),
  addToHistory: (result) => set((state) => ({ 
    analysisHistory: [result, ...state.analysisHistory].slice(0, 20) 
  })),
  clearHistory: () => set({ analysisHistory: [] }),
  resetAnalysis: () => set({ 
    uploadedFile: null, 
    analysisResult: null, 
    isAnalyzing: false,
    currentView: 'home' 
  }),
}))
