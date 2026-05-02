'use client'

import { motion } from 'framer-motion'
import {
  Shield, ShieldAlert, ShieldCheck, Bot, User,
  Waves, Fingerprint, BarChart3, Activity,
  ArrowLeft, Clock, FileAudio, Headphones,
  AlertTriangle, Eye, CheckCircle2, CircleSlash, Shuffle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useAegisStore } from '@/lib/store'
import { Spectrogram } from './spectrogram'

// Confidence level configuration
const CONFIDENCE_CONFIG = {
  critical: {
    label: 'Certeza Total de IA',
    icon: CircleSlash,
    gradient: 'from-red-600 to-rose-600',
    circleGradient: 'url(#criticalGradient)',
    ringColor: 'ring-red-500/20',
    bgBadge: 'bg-red-500/10 text-red-600 border-red-500/20',
    textColor: 'text-red-500',
    desc: 'Audio generado completamente por IA.',
    indicatorColor: 'bg-red-500',
  },
  high: {
    label: 'Alta Probabilidad IA',
    icon: AlertTriangle,
    gradient: 'from-orange-500 to-amber-600',
    circleGradient: 'url(#highGradient)',
    ringColor: 'ring-orange-500/20',
    bgBadge: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
    textColor: 'text-orange-500',
    desc: 'Múltiples artefactos de IA detectados.',
    indicatorColor: 'bg-orange-500',
  },
  hybrid: {
    label: 'Audio Híbrido',
    icon: Shuffle,
    gradient: 'from-amber-500 to-yellow-500',
    circleGradient: 'url(#hybridGradient)',
    ringColor: 'ring-amber-500/20',
    bgBadge: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    textColor: 'text-amber-500',
    desc: 'Posible voz real sobre pista de IA.',
    indicatorColor: 'bg-amber-500',
  },
  low: {
    label: 'Probablemente Humano',
    icon: Eye,
    gradient: 'from-teal-500 to-cyan-500',
    circleGradient: 'url(#lowGradient)',
    ringColor: 'ring-teal-500/20',
    bgBadge: 'bg-teal-500/10 text-teal-600 border-teal-500/20',
    textColor: 'text-teal-500',
    desc: 'Pocos artefactos, mayoritariamente humano.',
    indicatorColor: 'bg-teal-500',
  },
  human: {
    label: 'Audio Humano Real',
    icon: CheckCircle2,
    gradient: 'from-emerald-500 to-green-500',
    circleGradient: 'url(#humanGradient)',
    ringColor: 'ring-emerald-500/20',
    bgBadge: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    textColor: 'text-emerald-500',
    desc: 'Sin artefactos significativos de IA.',
    indicatorColor: 'bg-emerald-500',
  },
} as const

type ConfidenceLevel = keyof typeof CONFIDENCE_CONFIG

function getConfidence(score: number): ConfidenceLevel {
  if (score >= 95) return 'critical'
  if (score >= 75) return 'high'
  if (score >= 50) return 'hybrid'
  if (score >= 10) return 'low'
  return 'human'
}

function CircularProgress({ value, confidence }: { value: number, confidence: ConfidenceLevel }) {
  const config = CONFIDENCE_CONFIG[confidence]
  const size = 200
  const strokeWidth = 10
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const center = size / 2

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/20"
        />
        {/* Track zones */}
        {/* Human zone: 0-10% */}
        <circle
          cx={center} cy={center} r={radius}
          fill="none" stroke="rgba(16,185,129,0.08)" strokeWidth={strokeWidth}
          strokeDasharray={`${(10 / 100) * circumference} ${circumference}`}
          strokeLinecap="butt"
        />
        {/* Low zone: 10-50% */}
        <circle
          cx={center} cy={center} r={radius}
          fill="none" stroke="rgba(20,184,166,0.08)" strokeWidth={strokeWidth}
          strokeDasharray={`${(40 / 100) * circumference} ${circumference}`}
          strokeDashoffset={`${-10 / 100 * circumference}`}
          strokeLinecap="butt"
        />
        {/* Hybrid zone: 50-75% */}
        <circle
          cx={center} cy={center} r={radius}
          fill="none" stroke="rgba(245,158,11,0.08)" strokeWidth={strokeWidth}
          strokeDasharray={`${(25 / 100) * circumference} ${circumference}`}
          strokeDashoffset={`${-50 / 100 * circumference}`}
          strokeLinecap="butt"
        />
        {/* High zone: 75-95% */}
        <circle
          cx={center} cy={center} r={radius}
          fill="none" stroke="rgba(249,115,22,0.08)" strokeWidth={strokeWidth}
          strokeDasharray={`${(20 / 100) * circumference} ${circumference}`}
          strokeDashoffset={`${-75 / 100 * circumference}`}
          strokeLinecap="butt"
        />
        {/* Critical zone: 95-100% */}
        <circle
          cx={center} cy={center} r={radius}
          fill="none" stroke="rgba(239,68,68,0.08)" strokeWidth={strokeWidth}
          strokeDasharray={`${(5 / 100) * circumference} ${circumference}`}
          strokeDashoffset={`${-95 / 100 * circumference}`}
          strokeLinecap="butt"
        />
        {/* Progress circle */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={config.circleGradient}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - (value / 100) * circumference }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
        {/* Gradients */}
        <defs>
          <linearGradient id="criticalGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
          <linearGradient id="highGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="hybridGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#eab308" />
          </linearGradient>
          <linearGradient id="lowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <linearGradient id="humanGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="text-center"
        >
          <div className="text-5xl font-bold text-foreground">
            {value}%
          </div>
          <div className={`text-xs font-semibold uppercase tracking-wider mt-1 ${config.textColor}`}>
            IA
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function ScoreBar({ label, value, icon: Icon, color }: { label: string, value: number, icon: React.ElementType, color: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`h-4 w-4 ${color}`} />
          <span className="text-sm font-medium text-foreground">{label}</span>
        </div>
        <span className={`text-sm font-bold ${value > 70 ? 'text-red-500' : value > 40 ? 'text-amber-500' : 'text-emerald-500'}`}>
          {value}%
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
          className={`h-full rounded-full ${
            value > 70 
              ? 'bg-gradient-to-r from-red-500 to-orange-500' 
              : value > 40 
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500' 
                : 'bg-gradient-to-r from-emerald-500 to-teal-500'
          }`}
        />
      </div>
    </div>
  )
}

function ConfidenceScale() {
  const zones = [
    { label: 'Humano Real', range: '0-10%', color: 'bg-emerald-500', width: '10%' },
    { label: 'Prob. Humano', range: '10-50%', color: 'bg-teal-500', width: '40%' },
    { label: 'Híbrido', range: '50-75%', color: 'bg-amber-500', width: '25%' },
    { label: 'Prob. IA', range: '75-95%', color: 'bg-orange-500', width: '20%' },
    { label: 'Certeza IA', range: '95-100%', color: 'bg-red-500', width: '5%' },
  ]

  return (
    <div className="space-y-1.5">
      {zones.map((zone) => (
        <div key={zone.label} className="flex items-center gap-2">
          <div className={`h-2.5 rounded-sm ${zone.color} shrink-0`} style={{ width: `${Math.max(zone.width, '12px')}` }} />
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            <span className="font-medium text-foreground">{zone.label}</span>
            <span className="ml-1 opacity-60">{zone.range}</span>
          </span>
        </div>
      ))}
    </div>
  )
}

export function AnalysisResults() {
  const { analysisResult, resetAnalysis } = useAegisStore()
  
  if (!analysisResult) return null

  const confidence = getConfidence(analysisResult.aiProbability)
  const config = CONFIDENCE_CONFIG[confidence]
  const ConfidenceIcon = config.icon

  const getAttributionColor = (attr: string) => {
    if (attr.includes('Humano')) return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
    if (attr.includes('Suno')) return 'bg-red-500/10 text-red-600 border-red-500/20'
    if (attr.includes('Udio')) return 'bg-orange-500/10 text-orange-600 border-orange-500/20'
    if (attr.includes('RVC')) return 'bg-amber-500/10 text-amber-600 border-amber-500/20'
    return 'bg-violet-500/10 text-violet-600 border-violet-500/20'
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const formatDuration = (seconds: number): string => {
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <motion.section
      id="results"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={resetAnalysis}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Nuevo Análisis
          </Button>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <Badge className={`gap-1.5 px-3 py-1 text-sm border ${config.bgBadge}`}>
                <ConfidenceIcon className="h-3.5 w-3.5" />
                {config.label}
              </Badge>
              <Badge variant="outline" className="border-border/50 text-muted-foreground">
                {new Date(analysisResult.timestamp).toLocaleString('es-DO')}
              </Badge>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              Resultados del Análisis
            </h2>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1.5">
                <FileAudio className="h-4 w-4" />
                {analysisResult.fileName}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {formatDuration(analysisResult.duration)}
              </span>
              <span>{formatFileSize(analysisResult.fileSize)}</span>
            </div>
          </div>
        </motion.div>

        {/* Main Results Grid */}
        <div className="grid gap-6 lg:grid-cols-3 mb-8">
          {/* Circular Score + Confidence */}
          <Card className="lg:col-span-1">
            <CardContent className="flex flex-col items-center p-6">
              <CircularProgress value={analysisResult.aiProbability} confidence={confidence} />
              
              {/* Confidence label */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.4 }}
                className={`mt-5 flex items-center gap-2 rounded-full px-4 py-2 border ${config.bgBadge}`}
              >
                <ConfidenceIcon className="h-4 w-4" />
                <span className={`text-sm font-semibold ${config.textColor}`}>{config.label}</span>
              </motion.div>

              <div className="mt-5 text-center w-full">
                <div className="flex items-center justify-between text-sm mb-3">
                  <div className="flex items-center gap-2">
                    <Bot className="h-4 w-4 text-red-500" />
                    <span className="text-muted-foreground">IA</span>
                  </div>
                  <span className="font-bold text-red-500">{analysisResult.aiProbability}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden mb-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${analysisResult.aiProbability}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500" 
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-emerald-500" />
                    <span className="text-muted-foreground">Humano</span>
                  </div>
                  <span className="font-bold text-emerald-500">{analysisResult.humanProbability}%</span>
                </div>
              </div>

              <Separator className="my-6" />

              {/* Confidence description */}
              <div className="w-full text-center mb-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {analysisResult.confidenceDesc}
                </p>
              </div>

              {/* Model Attribution */}
              <div className="w-full text-center">
                <p className="text-xs text-muted-foreground mb-2">Atribución del Modelo</p>
                <Badge className={`text-sm px-4 py-1.5 border ${getAttributionColor(analysisResult.modelAttribution)}`}>
                  {analysisResult.modelAttribution}
                </Badge>
              </div>

              <Separator className="my-6" />

              {/* Confidence Scale */}
              <div className="w-full">
                <p className="text-xs text-muted-foreground mb-3 font-medium">Escala de Confianza</p>
                <ConfidenceScale />
              </div>

              {/* Audio Info */}
              <div className="w-full mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-muted/50 p-3 text-center">
                  <Headphones className="h-4 w-4 text-muted-foreground mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">Sample Rate</p>
                  <p className="text-sm font-bold">{(analysisResult.sampleRate / 1000).toFixed(1)}kHz</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3 text-center">
                  <Activity className="h-4 w-4 text-muted-foreground mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">Canales</p>
                  <p className="text-sm font-bold">{analysisResult.channels === 2 ? 'Stereo' : 'Mono'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Scores */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BarChart3 className="h-5 w-5 text-emerald-600" />
                Puntuaciones Detalladas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <ScoreBar
                label="Inconsistencias de Fase"
                value={analysisResult.phaseScore}
                icon={Waves}
                color="text-rose-500"
              />
              <ScoreBar
                label="Anomalías de Frecuencia (>16kHz)"
                value={analysisResult.frequencyScore}
                icon={Activity}
                color="text-amber-500"
              />
              <ScoreBar
                label="Marcas de Agua Detectadas"
                value={analysisResult.watermarkScore}
                icon={Fingerprint}
                color="text-violet-500"
              />
              <ScoreBar
                label="Coherencia Armónica"
                value={analysisResult.harmonicScore}
                icon={Activity}
                color="text-cyan-500"
              />

              <Separator />

              {/* Overall Score */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    confidence === 'critical' || confidence === 'high'
                      ? 'bg-red-500/10'
                      : confidence === 'hybrid'
                        ? 'bg-amber-500/10'
                        : 'bg-emerald-500/10'
                  }`}>
                    {confidence === 'human' || confidence === 'low' ? (
                      <ShieldCheck className="h-5 w-5 text-emerald-500" />
                    ) : confidence === 'hybrid' ? (
                      <Shield className="h-5 w-5 text-amber-500" />
                    ) : (
                      <ShieldAlert className={`h-5 w-5 ${confidence === 'critical' ? 'text-red-500' : 'text-orange-500'}`} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Score Global</p>
                    <p className="text-xs text-muted-foreground">{config.desc}</p>
                  </div>
                </div>
                <span className={`text-2xl font-bold ${config.textColor}`}>
                  {analysisResult.overallScore}%
                </span>
              </div>

              <Separator />

              {/* Threshold reference */}
              <div className="rounded-xl border border-border/50 p-4 bg-muted/20">
                <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Umbrales de Referencia</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-red-500/5">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-500 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-red-600">&ge;95%</p>
                      <p className="text-[10px] text-muted-foreground">Certeza total de IA</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-amber-500/5">
                    <div className="h-2.5 w-2.5 rounded-full bg-amber-500 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-amber-600">~50%</p>
                      <p className="text-[10px] text-muted-foreground">Audio híbrido</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-emerald-500/5">
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-emerald-600">&le;10%</p>
                      <p className="text-[10px] text-muted-foreground">Audio humano real</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Spectrogram Heatmap */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Waves className="h-5 w-5 text-emerald-600" />
                Heatmap Espectral
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Spectrogram data={analysisResult.spectrogramData} />
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/5 border border-red-500/10">
                  <div className="h-2 w-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-red-600">Zona Roja</p>
                    <p className="text-xs text-muted-foreground">Artefactos de alta frecuencia (aliasing). Común en Suno/Udio por encima de 16kHz.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
                  <div className="h-2 w-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-amber-600">Zona Amarilla</p>
                    <p className="text-xs text-muted-foreground">Inconsistencias de fase en la reconstrucción de la señal del decodificador.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-emerald-600">Zona Verde</p>
                    <p className="text-xs text-muted-foreground">Patrones de energía coherentes típicos de producción humana.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.section>
  )
}
