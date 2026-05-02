'use client'

import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileAudio, X, Loader2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAegisStore, type AnalysisResult } from '@/lib/store'
import { extractAudioFeatures, type AudioFeatures } from '@/lib/audio-analyzer'

export function AudioUpload() {
  const [isDragOver, setIsDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const {
    uploadedFile, isAnalyzing,
    setUploadedFile, setIsAnalyzing, setAnalysisResult,
    setCurrentView, addToHistory,
  } = useAegisStore()

  const maxSize = 50 * 1024 * 1024
  const audioExtensions = /\.(mp3|wav|flac|ogg|m4a|mp4|webm|aac|aiff|wma|opus|mid|midi)$/i

  const validateFile = (file: File): string | null => {
    // Accept ANY file that looks like audio — either by MIME or extension
    const isAudioMime = file.type.startsWith('audio/')
    const hasAudioExt = audioExtensions.test(file.name)
    
    if (!isAudioMime && !hasAudioExt) {
      return `"${file.name.split('.').pop()}" no es un formato de audio reconocido. Usa MP3, WAV, FLAC, OGG, M4A, AAC, etc.`
    }
    if (file.size === 0) {
      return 'El archivo está vacío. Selecciona un archivo de audio válido.'
    }
    if (file.size > maxSize) {
      return `El archivo (${(file.size / (1024 * 1024)).toFixed(1)} MB) excede el límite de 50 MB.`
    }
    return null
  }

  const handleFile = (file: File) => {
    setError(null)
    setProgress(0)
    const validationError = validateFile(file)
    if (validationError) {
      setError(validationError)
      return
    }
    setUploadedFile(file)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const analyzeAudio = async () => {
    if (!uploadedFile) return
    
    setError(null)
    setIsAnalyzing(true)
    setProgress(5)

    try {
      // STEP 1: Extract real audio features using Web Audio API
      setProgress(10)
      const audioFeatures: AudioFeatures | null = await extractAudioFeatures(uploadedFile)
      setProgress(35)

      if (!audioFeatures) {
        console.warn('[Aegis] Could not extract audio features, using metadata-only mode')
      }

      // STEP 2: Send to API with real features
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + Math.random() * 10 + 3, 92))
      }, 250)

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: uploadedFile.name,
          fileSize: uploadedFile.size,
          fileType: uploadedFile.type || 'audio/unknown',
          audioFeatures: audioFeatures || undefined,
        }),
      })

      clearInterval(progressInterval)
      setProgress(100)

      if (!response.ok) {
        let errorMessage = 'Error en el análisis'
        try {
          const data = await response.json()
          if (data.error) errorMessage = data.error
        } catch {
          errorMessage = `Error del servidor (${response.status})`
        }
        throw new Error(errorMessage)
      }

      const result: AnalysisResult = await response.json()
      
      setAnalysisResult(result)
      addToHistory(result)
      
      setTimeout(() => {
        setCurrentView('results')
      }, 600)
    } catch (err) {
      console.error('Analysis error:', err)
      if (err instanceof TypeError && String(err.message).includes('fetch')) {
        setError('Error de conexión. Verifica tu red e intenta nuevamente.')
      } else {
        setError(err instanceof Error ? err.message : 'Error desconocido al procesar el análisis.')
      }
    } finally {
      setIsAnalyzing(false)
      setProgress(0)
    }
  }

  return (
    <section id="analyze" className="py-24 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-3">
            Analiza tu{' '}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Audio
            </span>
          </h2>
          <p className="text-muted-foreground">
            Sube cualquier archivo de audio y nuestro motor de IA analizará su autenticidad.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {/* Upload Zone */}
          <AnimatePresence mode="wait">
            {!uploadedFile ? (
              <motion.div
                key="upload-zone"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-300 ${
                    isDragOver
                      ? 'border-emerald-500 bg-emerald-500/5 scale-[1.02]'
                      : 'border-border/60 hover:border-emerald-500/50 hover:bg-emerald-500/[0.02]'
                  } bg-card`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*,.mp3,.wav,.flac,.ogg,.m4a,.mp4,.webm,.aac,.aiff,.wma,.opus,.mid,.midi"
                    onChange={handleInputChange}
                    className="hidden"
                  />
                  
                  <motion.div
                    animate={isDragOver ? { scale: 1.1, y: -5 } : { scale: 1, y: 0 }}
                    className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20"
                  >
                    <Upload className="h-7 w-7 text-emerald-600" />
                  </motion.div>

                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Arrastra tu archivo aquí
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    o haz clic para seleccionar
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
                    {['MP3', 'WAV', 'FLAC', 'OGG', 'M4A', 'AAC', 'AIFF', 'WMA', 'OPUS'].map((format) => (
                      <span
                        key={format}
                        className="rounded-md bg-muted px-2.5 py-1 font-medium text-muted-foreground"
                      >
                        {format}
                      </span>
                    ))}
                    <span className="text-muted-foreground/50 w-full mt-1">Máximo 50 MB</span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="file-selected"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="rounded-2xl border border-border/60 bg-card p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
                      <FileAudio className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground text-sm truncate">
                        {uploadedFile.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(uploadedFile.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); setUploadedFile(null); setError(null) }}
                    className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors shrink-0 ml-2"
                    disabled={isAnalyzing}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Progress Bar */}
                <AnimatePresence>
                  {isAnalyzing && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-6 overflow-hidden"
                    >
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-muted-foreground flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                          Analizando audio...
                        </span>
                        <span className="font-medium text-emerald-600">{Math.round(progress)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                        {[
                          'Decodificando audio...',
                          'Extrayendo caracteristicas...',
                          'Analizando fase y armonicos...',
                          'Detectando patrones IA...',
                        ].map((step, i) => (
                          <div key={i} className="flex items-center gap-1.5">
                            <div className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                              progress > (i + 1) * 22
                                ? 'bg-emerald-500'
                                : progress > i * 22
                                  ? 'bg-emerald-500 animate-pulse'
                                  : 'bg-muted-foreground/30'
                            }`} />
                            {step}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Analyze Button */}
                <Button
                  onClick={analyzeAudio}
                  disabled={isAnalyzing}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/20 h-11"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analizando... {Math.round(progress)}%
                    </>
                  ) : (
                    <>
                      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                      </svg>
                      Iniciar Análisis
                    </>
                  )}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-4 flex items-center gap-2 rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
