'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FolderOpen, Upload, FileAudio, Trash2, X, Loader2,
  Bot, User, Music, Clock, HardDrive, AlertCircle,
  ChevronRight, FolderSync, Brain, Cpu, Target,
  CheckCircle2, Sparkles, BarChart3, TrendingUp, Zap,
  Info
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { extractAudioFeatures, type AudioFeatures } from '@/lib/audio-analyzer'

interface AudioFileRecord {
  id: string
  fileName: string
  fileSize: number
  fileType: string | null
  category: string
  duration: number | null
  notes: string | null
  features: string | null
  createdAt: string
}

interface TrainingStatus {
  aiSamples: number
  humanSamples: number
  totalSamples: number
  hasTrained: boolean
  lastTraining: string | null
  canTrain: boolean
  history: { id: string; aiSamples: number; humanSamples: number; accuracy: number | null; createdAt: string }[]
}

interface TrainingResult {
  success: boolean
  sessionId: string
  aiSamples: number
  humanSamples: number
  accuracy: number
  featureImportance: { name: string; importance: number; aiMean: number; humanMean: number; separation: number }[]
  createdAt: string
}

type FolderTab = 'ai' | 'human'

export function AudioLibrary() {
  const [activeFolder, setActiveFolder] = useState<FolderTab>('ai')
  const [files, setFiles] = useState<AudioFileRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [uploadingFileName, setUploadingFileName] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Training state
  const [trainingStatus, setTrainingStatus] = useState<TrainingStatus | null>(null)
  const [isTraining, setIsTraining] = useState(false)
  const [lastTrainResult, setLastTrainResult] = useState<TrainingResult | null>(null)
  const [showTrainDetails, setShowTrainDetails] = useState(false)

  const maxSize = 50 * 1024 * 1024
  const audioExtensions = /\.(mp3|wav|flac|ogg|m4a|mp4|webm|aac|aiff|wma|opus|mid|midi)$/i

  const fetchFiles = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/files?category=${activeFolder}`)
      if (!res.ok) throw new Error('Error al cargar archivos')
      const data = await res.json()
      setFiles(data)
    } catch (err) {
      console.error(err)
      setError('Error al cargar los archivos')
    } finally {
      setIsLoading(false)
    }
  }, [activeFolder])

  const fetchTrainingStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/train')
      if (!res.ok) return
      const data = await res.json()
      setTrainingStatus(data)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    fetchFiles()
    fetchTrainingStatus()
  }, [fetchFiles, fetchTrainingStatus])

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const formatDate = (dateStr: string): string => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('es-DO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const handleFileUpload = async (file: File) => {
    setError(null)

    const isAudioMime = file.type.startsWith('audio/')
    const hasAudioExt = audioExtensions.test(file.name)

    if (!isAudioMime && !hasAudioExt) {
      setError(`"${file.name.split('.').pop()}" no es un formato de audio reconocido.`)
      return
    }
    if (file.size === 0) {
      setError('El archivo esta vacio.')
      return
    }
    if (file.size > maxSize) {
      setError(`El archivo excede el limite de 50 MB.`)
      return
    }

    setIsUploading(true)
    setUploadingFileName(file.name)
    setUploadProgress('Extrayendo caracteristicas del audio...')

    try {
      // Extract features client-side using Web Audio API
      let audioFeatures: AudioFeatures | null = null
      try {
        audioFeatures = await extractAudioFeatures(file)
      } catch {
        console.warn('Could not extract audio features')
      }

      setUploadProgress('Guardando archivo...')

      // Send as FormData with actual file binary + features
      const formData = new FormData()
      formData.append('file', file)
      formData.append('metadata', JSON.stringify({
        category: activeFolder,
      }))
      if (audioFeatures) {
        formData.append('features', JSON.stringify(audioFeatures))
      }

      const res = await fetch('/api/files', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Error al guardar archivo')
      }

      await fetchFiles()
      await fetchTrainingStatus()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al subir archivo')
    } finally {
      setIsUploading(false)
      setUploadingFileName(null)
      setUploadProgress('')
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const file = e.dataTransfer.files[0]
    if (file) handleFileUpload(file)
  }, [activeFolder])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFileUpload(file)
    e.target.value = ''
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/files?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Error al eliminar')
      setFiles(prev => prev.filter(f => f.id !== id))
      setDeleteConfirm(null)
      await fetchTrainingStatus()
    } catch {
      setError('Error al eliminar el archivo')
    }
  }

  const handleTrain = async () => {
    setIsTraining(true)
    setError(null)
    try {
      const res = await fetch('/api/train', { method: 'POST' })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Error al entrenar')
      }
      const result: TrainingResult = await res.json()
      setLastTrainResult(result)
      setShowTrainDetails(true)
      await fetchTrainingStatus()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error durante el entrenamiento')
    } finally {
      setIsTraining(false)
    }
  }

  const hasFeatures = files.filter(f => f.features).length

  return (
    <div className="min-h-screen pt-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
              <FolderOpen className="h-5 w-5 text-emerald-600" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Biblioteca de Audio
            </h1>
          </div>
          <p className="text-muted-foreground ml-[52px]">
            Sube archivos de audio a cada carpeta para que la IA aprenda a reconocer patrones.
          </p>
        </motion.div>

        {/* Folder Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6"
        >
          <div className="grid grid-cols-2 gap-4">
            {/* AI Folder */}
            <button
              onClick={() => setActiveFolder('ai')}
              className={`relative overflow-hidden rounded-2xl border-2 p-5 text-left transition-all duration-300 ${
                activeFolder === 'ai'
                  ? 'border-violet-500/60 bg-violet-500/5 shadow-lg shadow-violet-500/10'
                  : 'border-border/60 bg-card hover:border-violet-500/30 hover:bg-violet-500/[0.02]'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                  activeFolder === 'ai' ? 'bg-violet-500/20' : 'bg-muted'
                }`}>
                  <Bot className={`h-5 w-5 transition-colors ${
                    activeFolder === 'ai' ? 'text-violet-600' : 'text-muted-foreground'
                  }`} />
                </div>
                <div>
                  <h3 className={`font-semibold text-sm transition-colors ${
                    activeFolder === 'ai' ? 'text-violet-700 dark:text-violet-400' : 'text-foreground'
                  }`}>
                    Audio IA
                  </h3>
                  <p className="text-xs text-muted-foreground">Suno, Udio, etc.</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant={activeFolder === 'ai' ? 'default' : 'secondary'} className={
                  activeFolder === 'ai' ? 'bg-violet-600 text-white' : ''
                }>
                  {trainingStatus?.aiSamples ?? 0} archivos
                </Badge>
                {activeFolder === 'ai' && (
                  <motion.div initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
                    <ChevronRight className="h-5 w-5 text-violet-500" />
                  </motion.div>
                )}
              </div>
            </button>

            {/* Human Folder */}
            <button
              onClick={() => setActiveFolder('human')}
              className={`relative overflow-hidden rounded-2xl border-2 p-5 text-left transition-all duration-300 ${
                activeFolder === 'human'
                  ? 'border-amber-500/60 bg-amber-500/5 shadow-lg shadow-amber-500/10'
                  : 'border-border/60 bg-card hover:border-amber-500/30 hover:bg-amber-500/[0.02]'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
                  activeFolder === 'human' ? 'bg-amber-500/20' : 'bg-muted'
                }`}>
                  <User className={`h-5 w-5 transition-colors ${
                    activeFolder === 'human' ? 'text-amber-600' : 'text-muted-foreground'
                  }`} />
                </div>
                <div>
                  <h3 className={`font-semibold text-sm transition-colors ${
                    activeFolder === 'human' ? 'text-amber-700 dark:text-amber-400' : 'text-foreground'
                  }`}>
                    Audio Humano
                  </h3>
                  <p className="text-xs text-muted-foreground">Grabaciones, DAW</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant={activeFolder === 'human' ? 'default' : 'secondary'} className={
                  activeFolder === 'human' ? 'bg-amber-600 text-white' : ''
                }>
                  {trainingStatus?.humanSamples ?? 0} archivos
                </Badge>
                {activeFolder === 'human' && (
                  <motion.div initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
                    <ChevronRight className="h-5 w-5 text-amber-500" />
                  </motion.div>
                )}
              </div>
            </button>
          </div>
        </motion.div>

        {/* Upload Zone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mb-6"
        >
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-300 ${
              activeFolder === 'ai'
                ? isUploading
                  ? 'border-violet-500/30 bg-violet-500/5'
                  : 'border-border/60 hover:border-violet-500/50 hover:bg-violet-500/[0.02]'
                : isUploading
                  ? 'border-amber-500/30 bg-amber-500/5'
                  : 'border-border/60 hover:border-amber-500/50 hover:bg-amber-500/[0.02]'
            } bg-card`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*,.mp3,.wav,.flac,.ogg,.m4a,.mp4,.webm,.aac,.aiff,.wma,.opus,.mid,.midi"
              onChange={handleInputChange}
              className="hidden"
              disabled={isUploading}
            />

            <AnimatePresence mode="wait">
              {isUploading ? (
                <motion.div
                  key="uploading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-3"
                >
                  <Loader2 className={`h-8 w-8 animate-spin ${
                    activeFolder === 'ai' ? 'text-violet-500' : 'text-amber-500'
                  }`} />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {uploadProgress}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 truncate max-w-xs">
                      {uploadingFileName}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-3"
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                    activeFolder === 'ai'
                      ? 'bg-violet-500/10 border border-violet-500/20'
                      : 'bg-amber-500/10 border border-amber-500/20'
                  }`}>
                    <Upload className={`h-5 w-5 ${
                      activeFolder === 'ai' ? 'text-violet-600' : 'text-amber-600'
                    }`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Arrastra un archivo para agregarlo a{' '}
                      <span className={activeFolder === 'ai' ? 'text-violet-600' : 'text-amber-600'}>
                        {activeFolder === 'ai' ? 'Audio IA' : 'Audio Humano'}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      o haz clic para seleccionar
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Training Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-6"
        >
          <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/[0.02] to-teal-500/[0.02]">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
                  <Brain className="h-5 w-5 text-emerald-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-foreground text-sm">
                      Motor de Aprendizaje
                    </h3>
                    {trainingStatus?.hasTrained && (
                      <Badge variant="secondary" className="text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Entrenado
                      </Badge>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground mb-3">
                    Los archivos que subas se usan para entrenar el motor de deteccion.
                    Entre mas archivos, mejor sera la precision.
                  </p>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="rounded-lg bg-background/60 border border-border/40 p-2.5 text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Bot className="h-3.5 w-3.5 text-violet-500" />
                        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                          IA
                        </span>
                      </div>
                      <span className="text-lg font-bold text-foreground">
                        {trainingStatus?.aiSamples ?? 0}
                      </span>
                      <span className="text-[10px] text-muted-foreground block">muestras</span>
                    </div>
                    <div className="rounded-lg bg-background/60 border border-border/40 p-2.5 text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <User className="h-3.5 w-3.5 text-amber-500" />
                        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                          Humano
                        </span>
                      </div>
                      <span className="text-lg font-bold text-foreground">
                        {trainingStatus?.humanSamples ?? 0}
                      </span>
                      <span className="text-[10px] text-muted-foreground block">muestras</span>
                    </div>
                    <div className="rounded-lg bg-background/60 border border-border/40 p-2.5 text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Target className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                          Precision
                        </span>
                      </div>
                      <span className="text-lg font-bold text-foreground">
                        {lastTrainResult?.accuracy ?? (trainingStatus?.hasTrained ? '--' : 'N/A')}
                        {lastTrainResult && '%'}
                      </span>
                      <span className="text-[10px] text-muted-foreground block">
                        {lastTrainResult ? 'self-test' : 'sin datos'}
                      </span>
                    </div>
                  </div>

                  {/* Train Button */}
                  <div className="flex items-center gap-3">
                    <Button
                      onClick={handleTrain}
                      disabled={isTraining || !(trainingStatus?.canTrain)}
                      className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/20"
                    >
                      {isTraining ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Entrenando...
                        </>
                      ) : (
                        <>
                          <Cpu className="mr-2 h-4 w-4" />
                          Entrenar Modelo
                        </>
                      )}
                    </Button>
                    {!trainingStatus?.canTrain && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Info className="h-3.5 w-3.5" />
                        <span>
                          Necesitas al menos 1 archivo en cada carpeta
                        </span>
                      </div>
                    )}
                    {lastTrainResult && (
                      <button
                        onClick={() => setShowTrainDetails(!showTrainDetails)}
                        className="text-xs text-emerald-600 hover:text-emerald-500 transition-colors flex items-center gap-1"
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                        {showTrainDetails ? 'Ocultar detalles' : 'Ver detalles'}
                      </button>
                    )}
                  </div>

                  {/* Training Details */}
                  <AnimatePresence>
                    {showTrainDetails && lastTrainResult && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 pt-4 border-t border-border/40 space-y-3">
                          <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                            <TrendingUp className="h-3.5 w-3.5" />
                            Caracteristicas mas discriminantes:
                          </p>
                          {lastTrainResult.featureImportance.map((feat, i) => (
                            <div key={feat.name} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-foreground font-medium">
                                  {i + 1}. {feat.name.replace(/([A-Z])/g, ' $1').trim()}
                                </span>
                                <span className="text-muted-foreground">
                                  Separacion: {feat.separation}x
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-violet-500/30 text-violet-600">
                                  IA: {feat.aiMean}
                                </Badge>
                                <Progress value={(1 - feat.importance) * 100} className="h-1.5 flex-1" />
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-500/30 text-amber-600">
                                  Hum: {feat.humanMean}
                                </Badge>
                              </div>
                            </div>
                          ))}
                          <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
                            <Zap className="h-3 w-3" />
                            Entrenado con {lastTrainResult.aiSamples} muestras IA + {lastTrainResult.humanSamples} muestras humanas
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Training History */}
                  {trainingStatus && trainingStatus.history.length > 0 && !showTrainDetails && (
                    <p className="text-[10px] text-muted-foreground mt-2">
                      {trainingStatus.history.length} sesion(es) de entrenamiento completada(s)
                      {trainingStatus.lastTraining && ` - Ultima: ${formatDate(trainingStatus.lastTraining)}`}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 flex items-center justify-between rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button onClick={() => setError(null)} className="p-1 hover:bg-destructive/20 rounded">
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* File List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Music className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-lg font-semibold text-foreground">
                {activeFolder === 'ai' ? 'Audio IA' : 'Audio Humano'}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <FolderSync
                className={`h-4 w-4 cursor-pointer text-muted-foreground hover:text-foreground transition-colors ${
                  isLoading ? 'animate-spin' : ''
                }`}
                onClick={fetchFiles}
              />
              <Badge variant="secondary" className="text-xs">
                {files.length} {files.length === 1 ? 'archivo' : 'archivos'}
              </Badge>
              {hasFeatures < files.length && hasFeatures > 0 && (
                <Badge variant="outline" className="text-[10px]">
                  <Sparkles className="h-3 w-3 mr-0.5" />
                  {hasFeatures}/{files.length} con features
                </Badge>
              )}
            </div>
          </div>

          {isLoading ? (
            <Card className="border-border/60">
              <CardContent className="p-12 flex flex-col items-center gap-3">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Cargando archivos...</p>
              </CardContent>
            </Card>
          ) : files.length === 0 ? (
            <Card className="border-border/60 border-dashed">
              <CardContent className="p-12 flex flex-col items-center gap-3">
                <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${
                  activeFolder === 'ai'
                    ? 'bg-violet-500/5 border border-violet-500/10'
                    : 'bg-amber-500/5 border border-amber-500/10'
                }`}>
                  {activeFolder === 'ai' ? (
                    <Bot className={`h-6 w-6 ${activeFolder === 'ai' ? 'text-violet-500/40' : 'text-amber-500/40'}`} />
                  ) : (
                    <User className={`h-6 w-6 ${activeFolder === 'human' ? 'text-amber-500/40' : 'text-violet-500/40'}`} />
                  )}
                </div>
                <p className="text-sm font-medium text-muted-foreground">
                  No hay archivos en esta carpeta
                </p>
                <p className="text-xs text-muted-foreground/70">
                  Arrastra archivos aqui para que la IA aprenda a reconocer esta categoria
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1 custom-scrollbar">
              <AnimatePresence>
                {files.map((file, index) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2, delay: index * 0.03 }}
                  >
                    <div className="group flex items-center gap-3 rounded-xl border border-border/60 bg-card p-3.5 hover:border-border transition-colors">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        activeFolder === 'ai' ? 'bg-violet-500/10' : 'bg-amber-500/10'
                      }`}>
                        <FileAudio className={`h-5 w-5 ${
                          activeFolder === 'ai' ? 'text-violet-500' : 'text-amber-500'
                        }`} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {file.fileName}
                        </p>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <HardDrive className="h-3 w-3" />
                            {formatFileSize(file.fileSize)}
                          </span>
                          {file.fileType && (
                            <span className="text-xs text-muted-foreground/70 px-1.5 py-0.5 bg-muted rounded">
                              {file.fileType.replace('audio/', '').toUpperCase()}
                            </span>
                          )}
                          {file.features && (
                            <Badge variant="outline" className="text-[10px] h-4 px-1.5 border-emerald-500/30 text-emerald-600">
                              <Sparkles className="h-2.5 w-2.5 mr-0.5" />
                              Listo
                            </Badge>
                          )}
                          <span className="flex items-center gap-1 text-xs text-muted-foreground/70">
                            <Clock className="h-3 w-3" />
                            {formatDate(file.createdAt)}
                          </span>
                        </div>
                      </div>

                      <AnimatePresence>
                        {deleteConfirm === file.id ? (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="flex items-center gap-1.5 shrink-0"
                          >
                            <span className="text-xs text-muted-foreground hidden sm:inline">
                              Eliminar?
                            </span>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="h-7 px-2.5 text-xs"
                              onClick={(e) => { e.stopPropagation(); handleDelete(file.id) }}
                            >
                              Si
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-2.5 text-xs"
                              onClick={(e) => { e.stopPropagation(); setDeleteConfirm(null) }}
                            >
                              No
                            </Button>
                          </motion.div>
                        ) : (
                          <button
                            onClick={(e) => { e.stopPropagation(); setDeleteConfirm(file.id) }}
                            className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground/50 hover:text-destructive transition-all opacity-0 group-hover:opacity-100 shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
