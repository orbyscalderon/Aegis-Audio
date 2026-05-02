'use client'

import { motion } from 'framer-motion'
import {
  Shield, ShieldAlert, ShieldCheck, Bot, User,
  Waves, Fingerprint, BarChart3, Activity,
  ArrowLeft, Clock, FileAudio, Headphones,
  AlertTriangle, Eye, CheckCircle2, CircleSlash, Shuffle,
  Layers, FileText, Link2, ScanSearch, Cpu, Sparkles
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useAegisStore } from '@/lib/store'
import { Spectrogram } from './spectrogram'
import { StemsTab } from './results/stems-tab'
import { LyricsTab } from './results/lyrics-tab'
import { ForensicsTab } from './results/forensics-tab'
import { CertificateTab } from './results/certificate-tab'
import { EngineTab } from './results/engine-tab'
import { ReportTab } from './results/report-tab'
import { DawTab } from './results/daw-tab'
import { MdisTab } from './results/mdis-tab'

const CONFIDENCE_CONFIG = {
  critical: { label: 'Certeza Total de IA', icon: CircleSlash, gradient: 'url(#criticalGradient)', bgBadge: 'bg-red-500/10 text-red-600 border-red-500/20', textColor: 'text-red-500', desc: 'Audio generado completamente por IA.', indicatorColor: 'bg-red-500' },
  high: { label: 'Alta Probabilidad IA', icon: AlertTriangle, gradient: 'url(#highGradient)', bgBadge: 'bg-orange-500/10 text-orange-600 border-orange-500/20', textColor: 'text-orange-500', desc: 'Múltiples artefactos de IA detectados.', indicatorColor: 'bg-orange-500' },
  hybrid: { label: 'Audio Híbrido', icon: Shuffle, gradient: 'url(#hybridGradient)', bgBadge: 'bg-amber-500/10 text-amber-600 border-amber-500/20', textColor: 'text-amber-500', desc: 'Posible voz real sobre pista IA.', indicatorColor: 'bg-amber-500' },
  low: { label: 'Probablemente Humano', icon: Eye, gradient: 'url(#lowGradient)', bgBadge: 'bg-teal-500/10 text-teal-600 border-teal-500/20', textColor: 'text-teal-500', desc: 'Pocos artefactos, mayoritariamente humano.', indicatorColor: 'bg-teal-500' },
  human: { label: 'Audio Humano Real', icon: CheckCircle2, gradient: 'url(#humanGradient)', bgBadge: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20', textColor: 'text-emerald-500', desc: 'Sin artefactos de IA.', indicatorColor: 'bg-emerald-500' },
} as const

type ConfidenceLevel = keyof typeof CONFIDENCE_CONFIG
const getConfidence = (score: number): ConfidenceLevel => {
  if (score >= 95) return 'critical'
  if (score >= 75) return 'high'
  if (score >= 50) return 'hybrid'
  if (score >= 10) return 'low'
  return 'human'
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'engine', label: 'Motor SIVIO', icon: Activity },
  { id: 'stems', label: 'Stems', icon: Layers },
  { id: 'lyrics', label: 'Letra', icon: FileText },
  { id: 'forensics', label: 'Forense', icon: Fingerprint },
  { id: 'daw', label: 'DAW vs IA', icon: Cpu },
  { id: 'report', label: 'Ficha Técnica', icon: FileText },
  { id: 'certificate', label: 'Blockchain', icon: Link2 },
]

function CircularProgress({ value, confidence }: { value: number, confidence: ConfidenceLevel }) {
  const config = CONFIDENCE_CONFIG[confidence]
  const size = 180, strokeWidth = 10, radius = (size - strokeWidth) / 2, circumference = radius * 2 * Math.PI, center = size / 2
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={center} cy={center} r={radius} fill="none" stroke="currentColor" strokeWidth={strokeWidth} className="text-muted/20" />
        <motion.circle cx={center} cy={center} r={radius} fill="none" stroke={config.gradient} strokeWidth={strokeWidth} strokeLinecap="round" strokeDasharray={circumference} initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: circumference - (value / 100) * circumference }} transition={{ duration: 1.5, ease: 'easeOut' }} />
        <defs>
          <linearGradient id="criticalGradient" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#dc2626" /><stop offset="100%" stopColor="#ef4444" /></linearGradient>
          <linearGradient id="highGradient" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#f97316" /><stop offset="100%" stopColor="#f59e0b" /></linearGradient>
          <linearGradient id="hybridGradient" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#f59e0b" /><stop offset="100%" stopColor="#eab308" /></linearGradient>
          <linearGradient id="lowGradient" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#14b8a6" /><stop offset="100%" stopColor="#06b6d4" /></linearGradient>
          <linearGradient id="humanGradient" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#22c55e" /></linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, duration: 0.5 }} className="text-center">
          <div className="text-4xl font-bold text-foreground">{value}%</div>
          <div className={`text-xs font-semibold uppercase tracking-wider mt-1 ${config.textColor}`}>IA</div>
        </motion.div>
      </div>
    </div>
  )
}

function ScoreBar({ label, value, icon: Icon, color }: { label: string, value: number, icon: React.ElementType, color: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2"><Icon className={`h-4 w-4 ${color}`} /><span className="text-sm font-medium">{label}</span></div>
        <span className={`text-sm font-bold ${value > 70 ? 'text-red-500' : value > 40 ? 'text-amber-500' : 'text-emerald-500'}`}>{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }} className={`h-full rounded-full ${value > 70 ? 'bg-gradient-to-r from-red-500 to-orange-500' : value > 40 ? 'bg-gradient-to-r from-amber-500 to-yellow-500' : 'bg-gradient-to-r from-emerald-500 to-teal-500'}`} />
      </div>
    </div>
  )
}

export function AnalysisResults() {
  const { analysisResult, resetAnalysis, resultsTab, setResultsTab } = useAegisStore()
  if (!analysisResult) return null

  const confidence = getConfidence(analysisResult.aiProbability)
  const config = CONFIDENCE_CONFIG[confidence]
  const ConfidenceIcon = config.icon

  const formatFileSize = (b: number) => b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / (1024 * 1024)).toFixed(1)} MB`
  const formatDuration = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`

  return (
    <motion.section id="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="py-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="mb-6">
          <Button variant="ghost" onClick={resetAnalysis} className="text-muted-foreground hover:text-foreground"><ArrowLeft className="mr-2 h-4 w-4" />Nuevo Análisis</Button>
        </motion.div>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            {/* Origin Category — 3-Tier Classification */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`inline-flex items-center gap-3 px-5 py-3 rounded-2xl border-2 ${
                analysisResult.originCategory === 'ai'
                  ? 'border-red-500/30 bg-red-500/5'
                  : analysisResult.originCategory === 'daw'
                    ? 'border-blue-500/30 bg-blue-500/5'
                    : 'border-emerald-500/30 bg-emerald-500/5'
              }`}
            >
              <span className="text-2xl">{analysisResult.originEmoji}</span>
              <div>
                <p className={`text-sm font-bold ${
                  analysisResult.originCategory === 'ai'
                    ? 'text-red-500'
                    : analysisResult.originCategory === 'daw'
                      ? 'text-blue-500'
                      : 'text-emerald-500'
                }`}>
                  {analysisResult.originLabel}
                </p>
                <p className="text-[10px] text-muted-foreground leading-relaxed max-w-md">
                  {analysisResult.originDesc}
                </p>
              </div>
            </motion.div>
            <Badge className={`gap-1.5 px-3 py-1 text-sm border ${config.bgBadge}`}><ConfidenceIcon className="h-3.5 w-3.5" />{config.label}</Badge>
            <Badge variant="outline" className="border-border/50 text-muted-foreground">{new Date(analysisResult.timestamp).toLocaleString('es-DO')}</Badge>
            <Badge variant="outline" className="border-violet-500/20 text-violet-500">{analysisResult.modelAttribution} {analysisResult.modelVersion}</Badge>
            {(analysisResult as Record<string, unknown>).trainingUsed && (
              <Badge variant="outline" className="border-emerald-500/20 text-emerald-500 gap-1">
                <Sparkles className="h-3 w-3" />
                Modelo Entrenado
              </Badge>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold">Resultados del Análisis</h2>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1.5"><FileAudio className="h-4 w-4" />{analysisResult.fileName}</span>
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" />{formatDuration(analysisResult.duration)}</span>
            <span>{formatFileSize(analysisResult.fileSize)}</span>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 overflow-x-auto pb-1 scrollbar-none">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setResultsTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                resultsTab === tab.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <motion.div key={resultsTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          {resultsTab === 'overview' && (
            <div className="grid gap-6 lg:grid-cols-3 mb-8">
              {/* Score Card */}
              <Card className="lg:col-span-1">
                <CardContent className="flex flex-col items-center p-6">
                  <CircularProgress value={analysisResult.aiProbability} confidence={confidence} />
                  {/* Origin Badge */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.4 }}
                    className="mt-4 flex items-center gap-2 rounded-full px-4 py-2 border"
                    style={{
                      borderColor: analysisResult.originCategory === 'ai'
                        ? 'rgba(239, 68, 68, 0.2)'
                        : analysisResult.originCategory === 'daw'
                          ? 'rgba(59, 130, 246, 0.2)'
                          : 'rgba(16, 185, 129, 0.2)',
                      backgroundColor: analysisResult.originCategory === 'ai'
                        ? 'rgba(239, 68, 68, 0.05)'
                        : analysisResult.originCategory === 'daw'
                          ? 'rgba(59, 130, 246, 0.05)'
                          : 'rgba(16, 185, 129, 0.05)',
                    }}
                  >
                    <span className="text-sm">{analysisResult.originEmoji}</span>
                    <span className={`text-sm font-semibold ${
                      analysisResult.originCategory === 'ai'
                        ? 'text-red-500'
                        : analysisResult.originCategory === 'daw'
                          ? 'text-blue-500'
                          : 'text-emerald-500'
                    }`}>
                      {analysisResult.originLabel}
                    </span>
                  </motion.div>
                  {/* Confidence Badge */}
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.4 }} className={`mt-2 flex items-center gap-2 rounded-full px-4 py-2 border ${config.bgBadge}`}>
                    <ConfidenceIcon className="h-4 w-4" />
                    <span className={`text-sm font-semibold ${config.textColor}`}>{config.label}</span>
                  </motion.div>
                  <div className="mt-3 w-full text-center text-xs text-muted-foreground">{analysisResult.originDesc}</div>
                  <Separator className="my-5" />
                  <div className="w-full text-center mb-4">
                    <p className="text-xs text-muted-foreground mb-2">Atribución</p>
                    <Badge className="text-sm px-4 py-1.5">{analysisResult.modelAttribution} {analysisResult.modelVersion}</Badge>
                  </div>
                  <div className="w-full grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-muted/50 p-3 text-center"><Headphones className="h-4 w-4 text-muted-foreground mx-auto mb-1" /><p className="text-xs text-muted-foreground">Rate</p><p className="text-sm font-bold">{(analysisResult.sampleRate / 1000).toFixed(1)}kHz</p></div>
                    <div className="rounded-lg bg-muted/50 p-3 text-center"><Activity className="h-4 w-4 text-muted-foreground mx-auto mb-1" /><p className="text-xs text-muted-foreground">Canales</p><p className="text-sm font-bold">{analysisResult.channels === 2 ? 'Stereo' : 'Mono'}</p></div>
                  </div>
                  {/* Quick access to other modules */}
                  <Separator className="my-5" />
                  <div className="w-full space-y-2">
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Módulos Avanzados</p>
                    {[
                      { id: 'stems' as const, label: 'Separación de Stems', score: analysisResult.instrumentalAiScore, icon: Layers },
                      { id: 'lyrics' as const, label: 'Análisis de Letra', score: analysisResult.lyricPredictability, icon: FileText },
                      { id: 'forensics' as const, label: 'Huella del Modelo', score: analysisResult.modelFingerprint.confidence, icon: ScanSearch },
                      { id: 'daw' as const, label: 'DAW vs IA', score: analysisResult.dawProduction.detected ? analysisResult.dawProduction.confidence : (100 - analysisResult.noiseFloorLevel), icon: Cpu },
                    ].map((m) => (
                      <button key={m.id} onClick={() => setResultsTab(m.id)} className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-accent transition-colors text-left">
                        <div className="flex items-center gap-2"><m.icon className="h-4 w-4 text-muted-foreground" /><span className="text-xs font-medium">{m.label}</span></div>
                        <span className={`text-xs font-bold ${m.score > 60 ? 'text-red-500' : m.score > 30 ? 'text-amber-500' : 'text-emerald-500'}`}>{m.score}%</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Scores */}
              <Card className="lg:col-span-2">
                <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><BarChart3 className="h-5 w-5 text-emerald-600" />Puntuaciones del Core Engine</CardTitle></CardHeader>
                <CardContent className="space-y-5">
                  <ScoreBar label="Inconsistencias de Fase" value={analysisResult.phaseScore} icon={Waves} color="text-rose-500" />
                  <ScoreBar label="Anomalías de Frecuencia (>16kHz)" value={analysisResult.frequencyScore} icon={Activity} color="text-amber-500" />
                  <ScoreBar label="Marcas de Agua" value={analysisResult.watermarkScore} icon={Fingerprint} color="text-violet-500" />
                  <ScoreBar label="Coherencia Armónica" value={analysisResult.harmonicScore} icon={Activity} color="text-cyan-500" />
                  <ScoreBar label="Fatiga Biológica (Timbre)" value={analysisResult.timbreFatigueScore} icon={Activity} color="text-rose-400" />
                  <ScoreBar label="Stems — Instrumental IA" value={analysisResult.instrumentalAiScore} icon={Layers} color="text-orange-500" />
                  <Separator />
                  <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${confidence === 'human' || confidence === 'low' ? 'bg-emerald-500/10' : confidence === 'hybrid' ? 'bg-amber-500/10' : 'bg-red-500/10'}`}>
                        {confidence === 'human' || confidence === 'low' ? <ShieldCheck className="h-5 w-5 text-emerald-500" /> : confidence === 'hybrid' ? <Shield className="h-5 w-5 text-amber-500" /> : <ShieldAlert className={`h-5 w-5 ${confidence === 'critical' ? 'text-red-500' : 'text-orange-500'}`} />}
                      </div>
                      <div><p className="text-sm font-semibold">Score Global</p><p className="text-xs text-muted-foreground">{config.desc}</p></div>
                    </div>
                    <span className={`text-2xl font-bold ${config.textColor}`}>{analysisResult.overallScore}%</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {resultsTab === 'overview' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Waves className="h-5 w-5 text-emerald-600" />Heatmap Espectral</CardTitle></CardHeader>
                <CardContent>
                  <Spectrogram data={analysisResult.spectrogramData} />
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/5 border border-red-500/10"><div className="h-2 w-2 rounded-full bg-red-500 mt-1.5 shrink-0" /><div><p className="font-medium text-red-600">Zona Roja</p><p className="text-xs text-muted-foreground">Aliasing &gt;16kHz — común en Suno/Udio.</p></div></div>
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/10"><div className="h-2 w-2 rounded-full bg-amber-500 mt-1.5 shrink-0" /><div><p className="font-medium text-amber-600">Zona Amarilla</p><p className="text-xs text-muted-foreground">Inconsistencias de fase del decodificador.</p></div></div>
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10"><div className="h-2 w-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" /><div><p className="font-medium text-emerald-600">Zona Verde</p><p className="text-xs text-muted-foreground">Energía coherente — producción humana.</p></div></div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {resultsTab === 'engine' && <EngineTab result={analysisResult} />}
          {resultsTab === 'stems' && <StemsTab result={analysisResult} />}
          {resultsTab === 'lyrics' && <LyricsTab result={analysisResult} />}
          {resultsTab === 'forensics' && <ForensicsTab result={analysisResult} />}
          {resultsTab === 'daw' && <DawTab result={analysisResult} />}
          {resultsTab === 'report' && <ReportTab result={analysisResult} />}
          {resultsTab === 'certificate' && <CertificateTab result={analysisResult} />}
        </motion.div>
      </div>
    </motion.section>
  )
}
