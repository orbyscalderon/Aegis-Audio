'use client'

import { motion } from 'framer-motion'
import {
  Atom,
  MonitorSpeaker,
  Sliders,
  FileSearch,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Fingerprint,
  Cpu,
  Waves,
  Activity,
  ArrowRight,
  GitBranch,
  CircleDot,
  ScanSearch,
  Puzzle,
  CircuitBoard,
  type LucideIcon,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { AnalysisResult } from '@/lib/store'

// ---------------------------------------------------------------------------
// Config helpers
// ---------------------------------------------------------------------------

const originStyles = {
  organic: {
    border: 'border-emerald-500/30',
    bg: 'bg-gradient-to-br from-emerald-500/[0.05] to-teal-500/[0.03]',
    text: 'text-emerald-500',
    glow: 'shadow-emerald-500/10',
    ring: 'ring-emerald-500/20',
  },
  daw: {
    border: 'border-blue-500/30',
    bg: 'bg-gradient-to-br from-blue-500/[0.05] to-cyan-500/[0.03]',
    text: 'text-blue-500',
    glow: 'shadow-blue-500/10',
    ring: 'ring-blue-500/20',
  },
  ai: {
    border: 'border-red-500/30',
    bg: 'bg-gradient-to-br from-red-500/[0.05] to-orange-500/[0.03]',
    text: 'text-red-500',
    glow: 'shadow-red-500/10',
    ring: 'ring-red-500/20',
  },
} as const

const synthesisTypeConfig = {
  neural: {
    label: 'Huella Neuronal',
    color: 'text-red-500',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    gradient: 'from-red-500 to-rose-500',
    dot: 'bg-red-500',
  },
  algorithmic: {
    label: 'Huella Algorítmica',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    gradient: 'from-blue-500 to-cyan-500',
    dot: 'bg-blue-500',
  },
  biological: {
    label: 'Huella Biológica',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    gradient: 'from-emerald-500 to-teal-500',
    dot: 'bg-emerald-500',
  },
} as const

const pluginCategoryConfig: Record<
  string,
  { label: string; color: string; bg: string; border: string }
> = {
  tuning: {
    label: 'Afinación',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
  },
  synth: {
    label: 'Sintetizador',
    color: 'text-cyan-500',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20',
  },
  analog_emulation: {
    label: 'Analógico',
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20',
  },
  dynamics: {
    label: 'Dinámica',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
  },
  reverb: {
    label: 'Reverb',
    color: 'text-sky-500',
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/20',
  },
  effect: {
    label: 'Efecto',
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/20',
  },
  mastering: {
    label: 'Mastering',
    color: 'text-violet-500',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
  },
}

// ---------------------------------------------------------------------------
// Micro components
// ---------------------------------------------------------------------------

function ConfidenceBar({
  value,
  invert = false,
  size = 'sm',
}: {
  value: number
  invert?: boolean
  size?: 'sm' | 'md'
}) {
  const display = invert ? 100 - value : value
  const h = size === 'md' ? 'h-3' : 'h-2'
  return (
    <div className={`w-full rounded-full bg-muted/60 overflow-hidden ${h}`}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${display}%` }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className={`h-full rounded-full transition-colors ${
          display > 65
            ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
            : display > 35
              ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
              : 'bg-gradient-to-r from-red-500 to-rose-400'
        }`}
      />
    </div>
  )
}

function MetricCell({
  label,
  value,
  invert = false,
}: {
  label: string
  value: number
  invert?: boolean
}) {
  const display = invert ? 100 - value : value
  return (
    <div className="rounded-lg bg-muted/40 p-2.5 space-y-1.5">
      <p className="text-[10px] text-muted-foreground leading-tight">{label}</p>
      <p
        className={`text-sm font-bold ${
          display > 65
            ? 'text-emerald-500'
            : display > 35
              ? 'text-amber-500'
              : 'text-red-500'
        }`}
      >
        {display}%
      </p>
      <ConfidenceBar value={value} invert={invert} />
    </div>
  )
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/40 p-2.5 space-y-0.5">
      <p className="text-[10px] text-muted-foreground leading-tight">{label}</p>
      <p className="text-xs font-semibold text-foreground leading-snug">{value}</p>
    </div>
  )
}

function FindingItem({ text, isGood }: { text: string; isGood?: boolean }) {
  return (
    <div className="flex items-start gap-2 p-2 rounded-lg bg-card/50">
      {isGood ? (
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-500" />
      ) : (
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
      )}
      <p className="text-xs text-muted-foreground leading-relaxed">{text}</p>
    </div>
  )
}

function SectionHeader({
  icon: Icon,
  iconGradient,
  title,
  subtitle,
  badge,
  badgeClass,
}: {
  icon: LucideIcon
  iconGradient: string
  title: string
  subtitle?: string
  badge?: string
  badgeClass?: string
}) {
  return (
    <div className="flex items-start gap-3 mb-5">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${iconGradient} shadow-lg shrink-0`}
      >
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-bold text-foreground">{title}</p>
          {badge && (
            <Badge
              variant="outline"
              className={`text-[10px] px-2 py-0 ${badgeClass ?? ''}`}
            >
              {badge}
            </Badge>
          )}
        </div>
        {subtitle && (
          <p className="text-[10px] text-muted-foreground leading-relaxed mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Stagger animation wrapper
// ---------------------------------------------------------------------------

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: 'easeOut' as const },
  },
}

// ---------------------------------------------------------------------------
// 1. Unified Verdict Banner
// ---------------------------------------------------------------------------

function UnifiedVerdictBanner({
  result,
}: {
  result: AnalysisResult
}) {
  const { mdis, originEmoji, originLabel, originCategory } = result
  const style = originStyles[originCategory]
  const confidenceColor =
    mdis.unifiedConfidence > 80
      ? 'text-emerald-500'
      : mdis.unifiedConfidence > 50
        ? 'text-amber-500'
        : 'text-red-500'

  const dimensionScores = [
    { label: 'Síntesis', score: mdis.synthesis.score },
    { label: 'Motor', score: mdis.audioEngine.confidence },
    { label: 'Procesamiento', score: mdis.processing.detectedPlugins.length > 0 ? 75 : 30 },
    { label: 'Forense', score: mdis.forensicFile.bwfMetadata ? 80 : 45 },
  ]

  return (
    <motion.div
      variants={itemVariants}
      className={`relative rounded-2xl border-2 ${style.border} ${style.bg} shadow-xl ${style.glow} overflow-hidden`}
    >
      {/* Subtle top accent line */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
          originCategory === 'ai'
            ? 'from-red-500 via-orange-500 to-red-500'
            : originCategory === 'daw'
              ? 'from-blue-500 via-cyan-500 to-blue-500'
              : 'from-emerald-500 via-teal-500 to-emerald-500'
        }`}
      />

      <div className="p-6 sm:p-8">
        {/* Top row: emoji + label + verdict */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
          <span className="text-5xl leading-none">{originEmoji}</span>
          <div className="flex-1 min-w-0">
            <p className={`text-xl font-black ${style.text}`}>{originLabel}</p>
            <p className="text-sm text-muted-foreground leading-relaxed mt-1">
              {mdis.unifiedVerdict}
            </p>
          </div>
          {/* H6M ID */}
          <Badge
            variant="outline"
            className="font-mono text-xs px-3 py-1.5 border-border/60 bg-muted/50 shrink-0"
          >
            <Fingerprint className="h-3 w-3 mr-1.5 text-muted-foreground" />
            {mdis.h6mId}
          </Badge>
        </div>

        {/* Confidence + mini scores row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
          {/* Large confidence */}
          <div className="shrink-0">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
              Confianza Unificada MDIS
            </p>
            <div className="flex items-baseline gap-1.5">
              <span className={`text-6xl font-black tabular-nums ${confidenceColor}`}>
                {mdis.unifiedConfidence}
              </span>
              <span className={`text-2xl font-bold ${confidenceColor}`}>%</span>
            </div>
          </div>

          {/* Mini dimension scores */}
          <div className="flex-1 w-full">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Puntuaciones por Dimensión
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {dimensionScores.map((d) => (
                <div
                  key={d.label}
                  className="rounded-lg bg-background/60 backdrop-blur-sm border border-border/40 p-2.5 text-center"
                >
                  <p className="text-[10px] text-muted-foreground mb-0.5">
                    {d.label}
                  </p>
                  <p
                    className={`text-lg font-bold tabular-nums ${
                      d.score > 65
                        ? 'text-emerald-500'
                        : d.score > 35
                          ? 'text-amber-500'
                          : 'text-red-500'
                    }`}
                  >
                    {d.score}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// 2. Decision Tree Path
// ---------------------------------------------------------------------------

function DecisionTreePath({ steps }: { steps: string[] }) {
  return (
    <motion.div variants={itemVariants}>
      <Card>
        <CardHeader className="pb-4">
          <SectionHeader
            icon={GitBranch}
            iconGradient="from-violet-500 to-purple-500"
            title="Árbol de Decisión"
            subtitle="Ruta de análisis forense seguida por el motor MDIS para determinar el origen del audio"
            badge={`${steps.length} pasos`}
            badgeClass="border-violet-500/20 text-violet-500"
          />
        </CardHeader>
        <CardContent>
          <div className="relative pl-8">
            {/* Vertical line */}
            <div className="absolute left-[13px] top-2 bottom-2 w-px bg-gradient-to-b from-violet-500/40 via-violet-500/20 to-transparent" />

            <div className="space-y-4">
              {steps.map((step, i) => {
                const isLast = i === steps.length - 1
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.12, duration: 0.35 }}
                    className="relative flex items-start gap-3"
                  >
                    {/* Circle node */}
                    <div className="absolute -left-8 top-0.5 z-10">
                      <div
                        className={`flex h-[26px] w-[26px] items-center justify-center rounded-full border-2 text-[10px] font-bold ${
                          isLast
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                            : 'border-violet-500/40 bg-background text-violet-500'
                        }`}
                      >
                        {isLast ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          i + 1
                        )}
                      </div>
                    </div>

                    {/* Step content */}
                    <div
                      className={`flex-1 rounded-lg p-3 ${
                        isLast
                          ? 'bg-emerald-500/5 border border-emerald-500/20'
                          : 'bg-muted/40 border border-border/30'
                      }`}
                    >
                      <p className="text-xs font-medium text-foreground leading-relaxed">
                        {step}
                      </p>
                    </div>

                    {/* Arrow between steps */}
                    {!isLast && (
                      <div className="flex items-center text-muted-foreground/30">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// 3a. Synthesis Dimension Card
// ---------------------------------------------------------------------------

function SynthesisCard({
  data,
}: {
  data: AnalysisResult['mdis']['synthesis']
}) {
  const typeCfg = synthesisTypeConfig[data.type]

  return (
    <motion.div variants={itemVariants}>
      <Card className="h-full">
        <CardHeader className="pb-3">
          <SectionHeader
            icon={Atom}
            iconGradient={typeCfg.gradient}
            title="Síntesis Sonora"
            subtitle="Análisis del método de generación del audio: neural, algorítmico o biológico"
            badge={typeCfg.label}
            badgeClass={`${typeCfg.bg} ${typeCfg.color} ${typeCfg.border}`}
          />
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Score + label */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <div className="flex items-center gap-2">
              <div className={`h-2.5 w-2.5 rounded-full ${typeCfg.dot}`} />
              <span className="text-xs font-medium text-muted-foreground">
                Tipo Dominante
              </span>
            </div>
            <span className={`text-sm font-bold ${typeCfg.color}`}>
              {data.label}
            </span>
          </div>

          {/* Metrics grid */}
          <div className="grid grid-cols-2 gap-2">
            <MetricCell label="Pureza del Oscilador" value={data.oscillatorPurity} />
            <MetricCell label="SNHR (Armónico/Ruido)" value={data.harmonicNoiseRatio} />
            <MetricCell label="Claridad de Transitorios" value={data.transientClarity} />
            <MetricCell
              label="Colapso Estéreo"
              value={data.stereoCollapse}
              invert
            />
          </div>

          {/* Extra info */}
          <div className="grid grid-cols-2 gap-2">
            <InfoCell label="Ruido de Difusión" value={`${data.diffusionNoiseResidue}%`} />
            <InfoCell label="Caos Natural" value={`${data.naturalChaos}%`} />
            <InfoCell label="Tipo de Estructura" value={data.structureType} />
          </div>

          {/* Findings */}
          {data.findings.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Hallazgos
              </p>
              <div className="space-y-1.5">
                {data.findings.map((f, i) => (
                  <FindingItem
                    key={i}
                    text={f}
                    isGood={data.type === 'biological' || data.type === 'algorithmic'}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Verdict */}
          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs font-medium text-muted-foreground leading-relaxed">
              {data.verdict}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// 3b. Audio Engine Dimension Card
// ---------------------------------------------------------------------------

function AudioEngineCard({
  data,
}: {
  data: AnalysisResult['mdis']['audioEngine']
}) {
  const isDetected = !!(
    data.detectedEngine &&
    data.detectedEngine !== 'Ninguno detectado' &&
    data.detectedEngine !== 'N/A (IA)'
  )

  return (
    <motion.div variants={itemVariants}>
      <Card className="h-full">
        <CardHeader className="pb-3">
          <SectionHeader
            icon={MonitorSpeaker}
            iconGradient="from-blue-500 to-indigo-500"
            title="Motor de Audio"
            subtitle="Identificación de la estación de trabajo digital (DAW) utilizada en la producción"
          />
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Detected engine - large display */}
          {isDetected ? (
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                Motor Detectado
              </p>
              <p className="text-lg font-black text-blue-500">
                {data.engineVersion}
              </p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Badge
                  variant="outline"
                  className={`text-xs border-blue-500/20 ${
                    data.confidence > 75
                      ? 'text-emerald-500'
                      : 'text-amber-500'
                  }`}
                >
                  <ShieldCheck className="h-3 w-3 mr-1" />
                  {data.confidence}% confianza
                </Badge>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                Motor No Detectado
              </p>
              <p className="text-sm font-bold text-red-500">
                N/A — Patrón de compresión neuronal IA
              </p>
              <p className="text-[10px] text-muted-foreground mt-1">
                No se identificó firma de DAW. Se detectan patrones consistentes con generación por IA.
              </p>
            </div>
          )}

          {/* Metrics */}
          <div className="grid grid-cols-2 gap-2">
            <InfoCell label="Patrón de Summing" value={data.summingPattern} />
            <InfoCell label="Dithering" value={data.ditheringPattern} />
            <InfoCell label="Cuantización" value={data.quantizationBits} />
            <InfoCell label="Artefactos de Warping" value={data.warpingArtifacts} />
          </div>

          {/* Swing Curve */}
          {data.swingCurve && (
            <InfoCell label="Curva de Swing" value={data.swingCurve} />
          )}

          {/* Findings */}
          {data.findings.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Hallazgos
              </p>
              <div className="space-y-1.5">
                {data.findings.map((f, i) => (
                  <FindingItem key={i} text={f} isGood={isDetected} />
                ))}
              </div>
            </div>
          )}

          {/* Verdict */}
          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs font-medium text-muted-foreground leading-relaxed">
              {data.verdict}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// 3c. Processing Dimension Card
// ---------------------------------------------------------------------------

function ProcessingCard({
  data,
}: {
  data: AnalysisResult['mdis']['processing']
}) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="h-full">
        <CardHeader className="pb-3">
          <SectionHeader
            icon={Sliders}
            iconGradient="from-amber-500 to-orange-500"
            title="Procesamiento y Plugins"
            subtitle="Detección de cadena de efectos, plugins VST y lógica de parámetros"
            badge={
              data.fxChainLogicDetected
                ? 'Lógica DAW detectada'
                : 'Sin lógica secuencial'
            }
            badgeClass={
              data.fxChainLogicDetected
                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                : 'bg-red-500/10 text-red-500 border-red-500/20'
            }
          />
        </CardHeader>
        <CardContent className="space-y-4">
          {/* FX Chain Order */}
          {data.fxChainOrder.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Cadena de Efectos
              </p>
              <div className="flex items-center flex-wrap gap-1.5">
                {data.fxChainOrder.map((fx, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    <Badge
                      variant="outline"
                      className="border-amber-500/20 text-amber-500 text-xs"
                    >
                      <CircuitBoard className="h-3 w-3 mr-1" />
                      {fx}
                    </Badge>
                    {i < data.fxChainOrder.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-muted-foreground/40" />
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tuning + Warmth */}
          <div className="grid grid-cols-2 gap-2">
            <InfoCell label="Origen de Afinación" value={data.tuningOrigin} />
            <InfoCell label="Calidez Analógica" value={data.analogWarmth} />
          </div>

          {/* Logic checks */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-muted/40 p-2.5 flex items-center gap-2">
              {data.fxChainLogicDetected ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              ) : (
                <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
              )}
              <span className="text-[10px] text-muted-foreground">
                Lógica secuencial FX
              </span>
            </div>
            <div className="rounded-lg bg-muted/40 p-2.5 flex items-center gap-2">
              {data.reverbOnTopOfCompressed ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              ) : (
                <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
              )}
              <span className="text-[10px] text-muted-foreground">
                Reverb post-compresión
              </span>
            </div>
          </div>

          <InfoCell
            label="Lógica de Parámetros"
            value={data.pluginParameterLogic}
          />

          {/* Findings */}
          {data.findings.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Hallazgos
              </p>
              <div className="space-y-1.5">
                {data.findings.map((f, i) => (
                  <FindingItem
                    key={i}
                    text={f}
                    isGood={data.fxChainLogicDetected}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Verdict */}
          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs font-medium text-muted-foreground leading-relaxed">
              {data.verdict}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// 3d. Forensic File Dimension Card
// ---------------------------------------------------------------------------

function ForensicFileCard({
  data,
}: {
  data: AnalysisResult['mdis']['forensicFile']
}) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="h-full">
        <CardHeader className="pb-3">
          <SectionHeader
            icon={FileSearch}
            iconGradient="from-rose-500 to-pink-500"
            title="Forense de Archivo"
            subtitle="Análisis de metadatos, encabezados binarios y patrón de renderizado del archivo"
            badge={
              data.bwfMetadata
                ? 'BWF Detectado'
                : 'Sin metadatos BWF'
            }
            badgeClass={
              data.bwfMetadata
                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                : 'bg-muted text-muted-foreground border-border'
            }
          />
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Technical specs */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg bg-muted/40 p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground mb-0.5">
                Formato
              </p>
              <p className="text-xs font-bold text-foreground">
                {data.containerFormat}
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground mb-0.5">
                Bit Depth
              </p>
              <p className="text-xs font-bold text-foreground">
                {data.bitDepth}
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground mb-0.5">
                Sample Rate
              </p>
              <p className="text-xs font-bold text-foreground">
                {(data.sampleRateActual / 1000).toFixed(1)} kHz
              </p>
            </div>
          </div>

          {/* Additional info */}
          <div className="grid grid-cols-2 gap-2">
            <InfoCell label="Conversiones" value={`${data.conversionCount} veces`} />
            <InfoCell label="Patrón de Bitrate" value={data.bitratePattern} />
            <InfoCell
              label="DAW en Encabezado"
              value={data.dawHeaderChunks || 'No detectado'}
            />
            <InfoCell label="Fuente de Renderizado" value={data.renderingSource} />
          </div>

          {/* BWF metadata indicator */}
          <div
            className={`rounded-lg p-3 flex items-center gap-3 border ${
              data.bwfMetadata
                ? 'bg-emerald-500/5 border-emerald-500/20'
                : 'bg-red-500/5 border-red-500/20'
            }`}
          >
            {data.bwfMetadata ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 text-red-500 shrink-0" />
            )}
            <div>
              <p className="text-xs font-medium text-foreground">
                {data.bwfMetadata
                  ? 'Metadatos BWF (Broadcast Wave Format) presentes'
                  : 'Sin metadatos BWF'}
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {data.bwfMetadata
                  ? 'El archivo contiene metadatos profesionales consistentes con una DAW profesional.'
                  : 'Los archivos generados por IA no suelen incluir metadatos BWF. Esto es un indicador de compresión neuronal.'}
              </p>
            </div>
          </div>

          {/* Findings */}
          {data.findings.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Hallazgos
              </p>
              <div className="space-y-1.5">
                {data.findings.map((f, i) => (
                  <FindingItem key={i} text={f} isGood={data.bwfMetadata} />
                ))}
              </div>
            </div>
          )}

          {/* Verdict */}
          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs font-medium text-muted-foreground leading-relaxed">
              {data.verdict}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// 4. Differentiation Matrix (MDIS Table)
// ---------------------------------------------------------------------------

function DifferentiationMatrix({ result }: { result: AnalysisResult }) {
  const { mdis, originCategory } = result

  // Build comparison rows based on synthesis data
  const isAISynthesis = mdis.synthesis.type === 'neural'
  const isDAWSynthesis = mdis.synthesis.type === 'algorithmic'
  const isBiological = mdis.synthesis.type === 'biological'

  const rows = [
    {
      characteristic: 'Transitorios',
      found: mdis.synthesis.transientClarity > 60 ? 'Definidos' : 'Borrosos',
      foundOk: mdis.synthesis.transientClarity > 60,
      expectedDAW: 'Definidos y limpios',
      expectedAI: 'Borrosos / suavizados',
      matchDAW: mdis.synthesis.transientClarity > 60,
      matchAI: mdis.synthesis.transientClarity <= 60,
    },
    {
      characteristic: 'Armónicos',
      found:
        mdis.synthesis.oscillatorPurity > 60 ? 'Puros (VST)' : 'Con ruido de fondo',
      foundOk: mdis.synthesis.oscillatorPurity > 60,
      expectedDAW: 'Líneas puras matemáticas',
      expectedAI: 'Con ruido de fondo neuronal',
      matchDAW: mdis.synthesis.oscillatorPurity > 60,
      matchAI: mdis.synthesis.oscillatorPurity <= 60,
    },
    {
      characteristic: 'Espacio Estéreo',
      found:
        mdis.synthesis.stereoCollapse < 50
          ? 'Separación clara'
          : 'Colapsada / artificial',
      foundOk: mdis.synthesis.stereoCollapse < 50,
      expectedDAW: 'Separación clara (Pan L/R)',
      expectedAI: 'Colapsada / artificial',
      matchDAW: mdis.synthesis.stereoCollapse < 50,
      matchAI: mdis.synthesis.stereoCollapse >= 50,
    },
    {
      characteristic: 'Estructura',
      found: mdis.synthesis.structureType,
      foundOk: mdis.synthesis.structureType.includes('Bloques'),
      expectedDAW: 'Bloques definidos',
      expectedAI: 'Transiciones tipo morphing',
      matchDAW: mdis.synthesis.structureType.includes('Bloques') as boolean,
      matchAI: (mdis.synthesis.structureType.includes('morphing') || mdis.synthesis.structureType.includes('Transicion')) as boolean,
    },
  ]

  return (
    <motion.div variants={itemVariants}>
      <Card>
        <CardHeader className="pb-4">
          <SectionHeader
            icon={Puzzle}
            iconGradient="from-cyan-500 to-blue-500"
            title="Matriz de Diferenciación (MDIS)"
            subtitle="Comparación forense de las características acústicas encontradas vs. lo esperado para DAW e IA"
          />
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border border-border/50">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 bg-muted/30">
                  <th className="text-left p-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Característica
                  </th>
                  <th className="text-left p-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider min-w-[160px]">
                    Encontrado
                  </th>
                  <th className="text-left p-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider min-w-[160px]">
                    Esperado DAW
                  </th>
                  <th className="text-left p-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider min-w-[160px]">
                    Esperado IA
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr
                    key={row.characteristic}
                    className="border-b border-border/20 last:border-0"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <CircleDot
                          className={`h-3.5 w-3.5 ${
                            row.foundOk ? 'text-emerald-500' : 'text-red-500'
                          }`}
                        />
                        <span className="text-xs font-semibold text-foreground">
                          {row.characteristic}
                        </span>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {row.foundOk ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                        )}
                        <span
                          className={`text-xs font-medium ${
                            row.foundOk ? 'text-emerald-500' : 'text-red-500'
                          }`}
                        >
                          {row.found}
                        </span>
                      </div>
                    </td>
                    <td
                      className={`p-3 ${
                        row.matchDAW
                          ? 'bg-emerald-500/5'
                          : 'bg-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {row.matchDAW ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <div className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="text-xs text-muted-foreground">
                          {row.expectedDAW}
                        </span>
                      </div>
                    </td>
                    <td
                      className={`p-3 ${
                        row.matchAI
                          ? 'bg-red-500/5'
                          : 'bg-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {row.matchAI ? (
                          <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                        ) : (
                          <div className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="text-xs text-muted-foreground">
                          {row.expectedAI}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Matrix summary */}
          <div className="mt-4 rounded-lg bg-muted/30 p-3">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
              Resumen de Matriz
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {rows.filter((r) => r.matchDAW).length >= 3
                ? 'La mayoría de las características coinciden con una producción en DAW. Los armónicos, transitorios y estructura son consistentes con herramientas profesionales.'
                : rows.filter((r) => r.matchAI).length >= 3
                  ? 'La mayoría de las características coinciden con patrones de IA. Se detectan artefactos de difusión, colapso estéreo y estructura de morphing.'
                  : 'Las características presentan una mezcla de patrones DAW e IA. Posible producción híbrida o post-procesamiento sobre contenido generado.'}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// 5. VST Plugin Catalog
// ---------------------------------------------------------------------------

function VstPluginCatalog({
  plugins,
}: {
  plugins: AnalysisResult['mdis']['processing']['detectedPlugins']
}) {
  if (plugins.length === 0) return null

  return (
    <motion.div variants={itemVariants}>
      <Card>
        <CardHeader className="pb-4">
          <SectionHeader
            icon={ScanSearch}
            iconGradient="from-fuchsia-500 to-violet-500"
            title="Catálogo de Plugins VST"
            subtitle="Firmas de plugins profesionales detectadas en la señal de audio"
            badge={`${plugins.filter((p) => p.detected).length} detectados`}
            badgeClass="border-violet-500/20 text-violet-500"
          />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {plugins.map((plugin, i) => {
              const catCfg =
                pluginCategoryConfig[plugin.category] ??
                pluginCategoryConfig.effect

              return (
                <motion.div
                  key={`${plugin.name}-${i}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.05 + i * 0.06, duration: 0.3 }}
                  className={`rounded-xl border p-3.5 space-y-2.5 ${
                    plugin.detected
                      ? `${catCfg.bg} ${catCfg.border}`
                      : 'bg-muted/30 border-border/30 opacity-50'
                  }`}
                >
                  {/* Header: name + category */}
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-foreground leading-tight">
                      {plugin.name}
                    </p>
                    <Badge
                      variant="outline"
                      className={`text-[9px] px-1.5 py-0 shrink-0 ${catCfg.bg} ${catCfg.color} ${catCfg.border}`}
                    >
                      {catCfg.label}
                    </Badge>
                  </div>

                  {/* Detection status + confidence */}
                  <div className="flex items-center gap-2">
                    {plugin.detected ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    )}
                    <span
                      className={`text-[10px] font-medium ${
                        plugin.detected ? 'text-emerald-500' : 'text-muted-foreground'
                      }`}
                    >
                      {plugin.detected ? 'Detectado' : 'No detectado'}
                    </span>
                    <span className="text-[10px] text-muted-foreground ml-auto">
                      {plugin.confidence}%
                    </span>
                  </div>

                  {/* Signature */}
                  {plugin.signature && (
                    <p className="text-[10px] font-mono text-muted-foreground leading-tight bg-background/50 rounded px-2 py-1.5 overflow-x-auto">
                      {plugin.signature}
                    </p>
                  )}

                  {/* Notes */}
                  {plugin.notes && (
                    <p className="text-[10px] text-muted-foreground/80 leading-relaxed">
                      {plugin.notes}
                    </p>
                  )}
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function MdisTab({ result }: { result: AnalysisResult }) {
  const { mdis } = result

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* ================================================================== */}
      {/* 1. Unified Verdict Banner                                          */}
      {/* ================================================================== */}
      <UnifiedVerdictBanner result={result} />

      {/* ================================================================== */}
      {/* 2. Decision Tree Path                                              */}
      {/* ================================================================== */}
      <DecisionTreePath steps={mdis.decisionTree} />

      {/* ================================================================== */}
      {/* 3. Four Dimension Cards (2×2 grid)                                 */}
      {/* ================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SynthesisCard data={mdis.synthesis} />
        <AudioEngineCard data={mdis.audioEngine} />
        <ProcessingCard data={mdis.processing} />
        <ForensicFileCard data={mdis.forensicFile} />
      </div>

      {/* ================================================================== */}
      {/* 4. Differentiation Matrix (MDIS Table)                             */}
      {/* ================================================================== */}
      <DifferentiationMatrix result={result} />

      {/* ================================================================== */}
      {/* 5. VST Plugin Catalog                                              */}
      {/* ================================================================== */}
      <VstPluginCatalog plugins={mdis.processing.detectedPlugins} />
    </motion.div>
  )
}
