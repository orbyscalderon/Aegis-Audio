'use client'

import { motion } from 'framer-motion'
import {
  Grid3X3,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Activity,
  AudioWaveform,
  Mic,
  Wind,
  Waves,
  Heart,
  FlaskConical,
  Monitor,
  Music,
  Sparkles,
  Gauge,
  Radio,
  ScanLine,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { AnalysisResult } from '@/lib/store'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const originConfig = {
  organic: {
    emoji: '🟢',
    label: 'Origen Humano Orgánico',
    desc: 'El audio presenta características consistentes con una producción humana natural, sin señales de herramientas de IA.',
    border: 'border-emerald-500/30',
    bg: 'bg-gradient-to-br from-emerald-500/[0.04] to-teal-500/[0.04]',
    textColor: 'text-emerald-500',
    badgeCls: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  },
  daw: {
    emoji: '🔵',
    label: 'Producido en DAW — Origen Humano',
    desc: 'El audio fue producido en una estación de trabajo de audio digital (DAW) con herramientas profesionales. Los patrones de fase, armonía y FX son consistentes con producción humana asistida por software.',
    border: 'border-blue-500/30',
    bg: 'bg-gradient-to-br from-blue-500/[0.04] to-cyan-500/[0.04]',
    textColor: 'text-blue-500',
    badgeCls: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  },
  ai: {
    emoji: '🔴',
    label: 'Generado por IA',
    desc: 'El audio presenta múltiples indicadores de generación por inteligencia artificial. Se detectaron patrones de difusión, coherencia de fase anómala y ruido neuronal.',
    border: 'border-red-500/30',
    bg: 'bg-gradient-to-br from-red-500/[0.04] to-orange-500/[0.04]',
    textColor: 'text-red-500',
    badgeCls: 'bg-red-500/10 text-red-600 border-red-500/20',
  },
} as const

// ---------------------------------------------------------------------------
// MetricBar
// ---------------------------------------------------------------------------

function MetricBar({
  label,
  value,
  invert = false,
  desc,
}: {
  label: string
  value: number
  invert?: boolean
  desc: string
}) {
  const displayValue = invert ? 100 - value : value
  const isGood = displayValue > 65
  const isMid = displayValue > 35

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium">{label}</span>
        <span
          className={`text-xs font-bold ${
            isGood ? 'text-emerald-500' : isMid ? 'text-amber-500' : 'text-red-500'
          }`}
        >
          {displayValue}%
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${displayValue}%` }}
          transition={{ duration: 0.8 }}
          className={`h-full rounded-full ${
            isGood ? 'bg-emerald-500' : isMid ? 'bg-amber-500' : 'bg-red-500'
          }`}
        />
      </div>
      <p className="text-[10px] text-muted-foreground">{desc}</p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// FindingsList
// ---------------------------------------------------------------------------

function FindingsList({
  findings,
  isGood,
}: {
  findings: string[]
  isGood?: boolean
}) {
  return (
    <div className="space-y-2">
      {findings.map((f, i) => (
        <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-card/50">
          {isGood ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-500" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-500" />
          )}
          <p className="text-xs text-muted-foreground leading-relaxed">{f}</p>
        </div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// SectionTitle
// ---------------------------------------------------------------------------

function SectionTitle({
  icon: Icon,
  iconColor,
  title,
  subtitle,
}: {
  icon: React.ElementType
  iconColor: string
  title: string
  subtitle?: string
}) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${iconColor} shadow-lg shrink-0`}
      >
        <Icon className="h-4 w-4 text-white" />
      </div>
      <div>
        <p className="text-sm font-bold text-foreground">{title}</p>
        {subtitle && (
          <p className="text-[10px] text-muted-foreground leading-relaxed">{subtitle}</p>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// ReverbTailSVG — visual decay curve
// ---------------------------------------------------------------------------

function ReverbTailSVG({ isAI }: { isAI: boolean }) {
  const width = 400
  const height = 120
  const steps = 60

  // Build smooth logarithmic decay (DAW)
  const dawPoints: string[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const amplitude = Math.exp(-3.5 * t)
    const x = (t * width).toFixed(1)
    const y = (height / 2 - amplitude * (height / 2 - 8)).toFixed(1)
    dawPoints.push(`${x},${y}`)
  }
  const dawPath = dawPoints.join(' ')

  // Build AI decay with micro-cuts
  const aiPoints: string[] = []
  const microCuts: { x: number; y1: number; y2: number }[] = []
  // Use a deterministic "random" based on fixed seed
  const seed = [0.17, 0.42, 0.61, 0.33, 0.78, 0.25, 0.55, 0.89, 0.12, 0.66, 0.04, 0.93]
  let cutIdx = 0
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    // Non-linear decay for AI
    const base = Math.exp(-3.5 * t)
    const wobble = Math.sin(t * 28) * 0.06 + Math.cos(t * 15) * 0.04
    const amplitude = Math.max(0, base + wobble)
    const x = t * width
    const y = height / 2 - amplitude * (height / 2 - 8)
    aiPoints.push(`${x.toFixed(1)},${y.toFixed(1)}`)

    // Add micro-cuts at semi-regular intervals
    if (i > 8 && i % 5 === 0 && cutIdx < seed.length) {
      const cutDepth = seed[cutIdx] * 12 + 4
      microCuts.push({ x, y1: y - cutDepth, y2: y + cutDepth })
      cutIdx++
    }
  }
  const aiPath = aiPoints.join(' ')

  return (
    <div className="relative w-full rounded-xl bg-muted/50 border border-border/50 overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        preserveAspectRatio="none"
        style={{ height: 100 }}
      >
        {/* Axis */}
        <line
          x1="0"
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke="currentColor"
          strokeWidth="0.5"
          className="text-muted-foreground/20"
        />

        {/* DAW curve (smooth) */}
        <polyline
          fill="none"
          stroke="#14b8a6"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={dawPath}
          opacity={isAI ? 0.3 : 1}
        />

        {/* AI curve */}
        {isAI && (
          <>
            <polyline
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={aiPath}
            />
            {/* Micro-cuts markers */}
            {microCuts.map((cut, i) => (
              <line
                key={i}
                x1={cut.x}
                y1={cut.y1}
                x2={cut.x}
                y2={cut.y2}
                stroke="#f43f5e"
                strokeWidth="1"
                opacity="0.6"
                strokeDasharray="2 2"
              />
            ))}
          </>
        )}
      </svg>

      {/* Labels */}
      <div className="absolute bottom-2 left-3 flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <div
            className={`h-2 w-2 rounded-full ${isAI ? 'bg-muted-foreground/30' : 'bg-teal-500'}`}
          />
          <span className={`text-[9px] ${isAI ? 'text-muted-foreground/40' : 'text-foreground'}`}>
            DAW (logarítmico)
          </span>
        </div>
        {isAI && (
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-rose-500" />
            <span className="text-[9px] text-foreground">
              IA (no lineal + micro-cortes)
            </span>
          </div>
        )}
      </div>
      <div className="absolute top-2 right-3">
        <span className="text-[9px] text-muted-foreground/50">Cola de Reverb →</span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// DawVsAiComparison — visual side-by-side for Phase Coherence
// ---------------------------------------------------------------------------

function DawVsAiComparison({ isAI }: { isAI: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 mb-5">
      {/* DAW Side */}
      <div
        className={`rounded-xl border p-4 transition-colors ${
          !isAI
            ? 'border-emerald-500/30 bg-emerald-500/[0.04]'
            : 'border-border/50 bg-muted/30'
        }`}
      >
        <div className="flex items-center gap-2 mb-2.5">
          <Grid3X3 className={`h-4 w-4 ${!isAI ? 'text-emerald-500' : 'text-muted-foreground/50'}`} />
          <span className={`text-xs font-bold ${!isAI ? 'text-emerald-500' : 'text-muted-foreground/60'}`}>
            En un DAW
          </span>
        </div>
        {/* Simple grid icon representation */}
        <svg viewBox="0 0 80 60" className="w-full mb-2.5" style={{ height: 48 }}>
          {/* Separate tracks */}
          <rect x="4" y="4" width="72" height="10" rx="2" fill="#14b8a6" opacity={0.3} />
          <rect x="4" y="18" width="72" height="10" rx="2" fill="#14b8a6" opacity={0.5} />
          <rect x="4" y="32" width="72" height="10" rx="2" fill="#14b8a6" opacity={0.7} />
          <rect x="4" y="46" width="72" height="10" rx="2" fill="#14b8a6" opacity={0.9} />
          {/* Separation lines */}
          <line x1="0" y1="16" x2="80" y2="16" stroke="currentColor" strokeWidth="0.5" className="text-muted-foreground/30" />
          <line x1="0" y1="30" x2="80" y2="30" stroke="currentColor" strokeWidth="0.5" className="text-muted-foreground/30" />
          <line x1="0" y1="44" x2="80" y2="44" stroke="currentColor" strokeWidth="0.5" className="text-muted-foreground/30" />
        </svg>
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          Cada instrumento está en una capa separada con fase limpia y sin interferencia.
        </p>
      </div>

      {/* AI Side */}
      <div
        className={`rounded-xl border p-4 transition-colors ${
          isAI
            ? 'border-red-500/30 bg-red-500/[0.04]'
            : 'border-border/50 bg-muted/30'
        }`}
      >
        <div className="flex items-center gap-2 mb-2.5">
          <Layers className={`h-4 w-4 ${isAI ? 'text-red-500' : 'text-muted-foreground/50'}`} />
          <span className={`text-xs font-bold ${isAI ? 'text-red-500' : 'text-muted-foreground/60'}`}>
            En IA (Suno/Udio)
          </span>
        </div>
        {/* Merged layers icon */}
        <svg viewBox="0 0 80 60" className="w-full mb-2.5" style={{ height: 48 }}>
          <rect x="4" y="8" width="72" height="44" rx="3" fill="#f43f5e" opacity={0.2} />
          {/* Overlapping wave shapes */}
          <path
            d="M4 20 Q20 10, 40 22 T76 18"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="1.5"
            opacity="0.5"
          />
          <path
            d="M4 30 Q20 38, 40 28 T76 34"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="1.5"
            opacity="0.7"
          />
          <path
            d="M4 26 Q25 18, 50 32 T76 26"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="1.5"
            opacity="0.4"
          />
          <path
            d="M4 34 Q30 24, 55 36 T76 30"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="1.5"
            opacity="0.6"
          />
          {/* Interference markers */}
          <circle cx="30" cy="26" r="3" fill="#f43f5e" opacity="0.3" />
          <circle cx="55" cy="30" r="3" fill="#f43f5e" opacity="0.3" />
        </svg>
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          Todo se genera en una sola capa, creando interferencia de fase y solapamiento.
        </p>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function DawTab({ result }: { result: AnalysisResult }) {
  const { phaseCoherence, fxChain, biologicalTraces, dawProduction } = result
  const origin = originConfig[result.originCategory]
  const isAI = result.originCategory === 'ai'
  const isDAW = result.originCategory === 'daw'
  const isOrganic = result.originCategory === 'organic'

  // Phase coherence findings good/bad heuristic
  const phaseIsGood = phaseCoherence.kickBassSeparation > 50

  // Noise floor good/bad heuristic (high = bad = AI)
  const noiseIsBad = result.noiseFloorLevel > 50

  return (
    <div className="space-y-6">
      {/* ================================================================== */}
      {/* 1. Origin Verdict Banner                                          */}
      {/* ================================================================== */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl border-2 p-6 text-center ${origin.border} ${origin.bg}`}
      >
        <p className="text-3xl mb-2">{origin.emoji}</p>
        <p className={`text-lg font-black ${origin.textColor}`}>{origin.label}</p>
        <p className="text-xs text-muted-foreground mt-2 max-w-xl mx-auto leading-relaxed">
          {result.originDesc}
        </p>
        <div className="flex items-center justify-center gap-3 mt-4">
          <Badge className={origin.badgeCls}>
            <Gauge className="h-3 w-3 mr-1" />
            Clasificación de Origen
          </Badge>
          <Badge variant="outline" className="border-border/50">
            <Sparkles className="h-3 w-3 mr-1 text-muted-foreground" />
            IA: {result.aiProbability}% · Humano: {result.humanProbability}%
          </Badge>
        </div>
      </motion.div>

      {/* ================================================================== */}
      {/* 2. Phase Coherence Section                                        */}
      {/* ================================================================== */}
      <Card>
        <CardHeader className="pb-3">
          <SectionTitle
            icon={Grid3X3}
            iconColor="from-teal-500 to-cyan-500"
            title="Coherencia de Fase: DAW vs IA"
            subtitle="Análisis de separación de fases entre canales. En un DAW cada instrumento ocupa su propia capa."
          />
        </CardHeader>
        <CardContent className="space-y-5">
          {/* DAW vs AI visual comparison */}
          <DawVsAiComparison isAI={isAI} />

          {/* Metric bars */}
          <div className="space-y-4">
            <MetricBar
              label="Separación Kick/Bass"
              value={phaseCoherence.kickBassSeparation}
              desc="Alta = separación limpia entre kick y bass (DAW). Baja = solapamiento (IA)."
            />
            <MetricBar
              label="Consistencia de Fase"
              value={phaseCoherence.phaseConsistency}
              desc="La coherencia de fase a través de todo el espectro. DAW mantiene fase estable."
            />
            <MetricBar
              label="Solapamiento de Frecuencia"
              value={phaseCoherence.frequencyOverlap}
              invert
              desc="Invertido: bajo solapamiento = buena mezcla (DAW). Alto solapamiento = capas fusionadas (IA)."
            />
            <MetricBar
              label="Campo Estéreo"
              value={phaseCoherence.stereoField}
              desc="Calidad de la imagen estéreo. DAW usa panning preciso, IA tiende a centrar."
            />
          </div>

          {/* Verdict */}
          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs font-medium text-muted-foreground">
              {phaseCoherence.verdict}
            </p>
          </div>

          {/* Findings */}
          {phaseCoherence.findings.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Hallazgos
              </p>
              <FindingsList findings={phaseCoherence.findings} isGood={phaseIsGood} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* ================================================================== */}
      {/* 3. Harmonic Purity & Noise Floor                                  */}
      {/* ================================================================== */}
      <Card>
        <CardHeader className="pb-3">
          <SectionTitle
            icon={FlaskConical}
            iconColor="from-violet-500 to-purple-500"
            title="Pureza Armónica: Plugins vs Redes Neuronales"
            subtitle="Los plugins DAW (Serum, Massive) generan armónicos matemáticamente perfectos. La IA deja trazas de ruido de difusión."
          />
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Harmonic Purity */}
          <div className="space-y-4">
            <MetricBar
              label="Pureza Armónica"
              value={result.harmonicPurity}
              desc="Alta = armónicos limpios tipo plugin (DAW). Baja = artefactos neuronales (IA)."
            />
            {result.harmonicPurityFindings.length > 0 && (
              <FindingsList
                findings={result.harmonicPurityFindings}
                isGood={result.harmonicPurity > 50}
              />
            )}
          </div>

          {/* Separator */}
          <div className="border-t border-border/30" />

          {/* Noise Floor */}
          <div className="space-y-4">
            <MetricBar
              label="Nivel de Ruido de Suelo"
              value={result.noiseFloorLevel}
              invert
              desc="Invertido: bajo ruido = mezcla limpia (DAW). Alto ruido = trazas de difusión (IA)."
            />
            {result.noiseFloorFindings.length > 0 && (
              <FindingsList
                findings={result.noiseFloorFindings}
                isGood={!noiseIsBad}
              />
            )}
          </div>

          {/* Insight */}
          <div className="rounded-xl border border-border/50 bg-muted/20 p-4">
            <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
              Explicación Técnica
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Los sintetizadores profesionales (Serum, Massive, Diva) generan armónicos usando
              algoritmos matemáticos precisos (tablas de ondas, modelado analógico). Los modelos
              de IA generan audio mediante redes de difusión que añaden un{' '}
              <strong className="text-foreground">ruido de suelo característico</strong> que no
              aparece en producciones DAW convencionales.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ================================================================== */}
      {/* 4. FX Chain Analysis                                              */}
      {/* ================================================================== */}
      <Card>
        <CardHeader className="pb-3">
          <SectionTitle
            icon={Waves}
            iconColor="from-amber-500 to-orange-500"
            title="Cadena de Efectos (FX Chain)"
            subtitle="Análisis de reverb, compresión y delay. Los plugins DAW producen curvas de decaimiento logarítmicas perfectas."
          />
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Reverb Tail Visualization */}
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Visualización de Cola de Reverb
            </p>
            <ReverbTailSVG isAI={isAI} />
          </div>

          {/* Metric bars */}
          <div className="space-y-4">
            <MetricBar
              label="Linealidad del Reverb"
              value={fxChain.reverbLinearity}
              desc="Alta = curva logarítmica perfecta (DAW). Baja = decaimiento irregular (IA)."
            />
            <MetricBar
              label="Micro-cortes en Reverb"
              value={fxChain.reverbMicroCuts}
              invert
              desc="Invertido: pocos micro-cortes = procesamiento DAW. Muchos = artefacto de IA."
            />
            <MetricBar
              label="Compresión Natural"
              value={fxChain.compressionNaturalness}
              desc="Alta = compresión orgánica con transientes. Baja = compresión plana (IA)."
            />
            <MetricBar
              label="Consistencia de Delay"
              value={fxChain.delayConsistency}
              desc="Patrón de delay constante. DAW usa syncing de BPM preciso."
            />
            <MetricBar
              label="Ancho Estéreo"
              value={fxChain.stereoWidth}
              desc="Imaging estéreo. DAW usa procesamiento estéreo sofisticado."
            />
          </div>

          {/* Verdict */}
          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs font-medium text-muted-foreground">
              {fxChain.verdict}
            </p>
          </div>

          {/* Findings */}
          {fxChain.findings.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Hallazgos
              </p>
              <FindingsList
                findings={fxChain.findings}
                isGood={fxChain.reverbLinearity > 50 && fxChain.compressionNaturalness > 50}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* ================================================================== */}
      {/* 5. Biological Traces                                              */}
      {/* ================================================================== */}
      <Card>
        <CardHeader className="pb-3">
          <SectionTitle
            icon={Mic}
            iconColor="from-rose-500 to-pink-500"
            title="Trazas Biológicas"
            subtitle="Respiraciones, formantes de garganta, vibrato muscular y resonancia de sala — imposibles de replicar con IA actual."
          />
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Metric bars */}
          <div className="space-y-4">
            <MetricBar
              label="Formante de Garganta"
              value={biologicalTraces.formantPresence}
              desc="Formantes vocales creados por el tracto vocal físico. IA no tiene garganta."
            />
            <MetricBar
              label="Patrones de Respiración"
              value={biologicalTraces.breathPattern}
              desc="Respiraciones entre frases. Patrón biológico de inhalar/exhalar."
            />
            <MetricBar
              label="Modulación de Vibrato"
              value={biologicalTraces.vibratoModulation}
              desc="Vibrato muscular con variación. IA produce vibrato constante/sintético."
            />
            <MetricBar
              label="Resonancia Armónica"
              value={biologicalTraces.resonanceHarmonics}
              desc="Resonancia simpática del cuerpo y la sala de grabación."
            />
            <MetricBar
              label="Fatiga Vocal"
              value={biologicalTraces.vocalFatigue}
              desc="Degradación progresiva de la voz. IA mantiene consistencia perfecta."
            />
          </div>

          {/* Verdict */}
          <div className="rounded-lg bg-muted/30 p-3">
            <p className="text-xs font-medium text-muted-foreground">
              {biologicalTraces.verdict}
            </p>
          </div>

          {/* Findings */}
          {biologicalTraces.findings.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Hallazgos
              </p>
              <FindingsList
                findings={biologicalTraces.findings}
                isGood={
                  biologicalTraces.formantPresence > 50 &&
                  biologicalTraces.breathPattern > 50
                }
              />
            </div>
          )}

          {/* Insight */}
          <div className="rounded-xl border border-border/50 bg-muted/20 p-4">
            <p className="text-[10px] font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
              ¿Por qué importa?
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Las trazas biológicas son el{' '}
              <strong className="text-foreground">sello irreplicable del ser humano</strong>.
              Una respiración antes de una frase no es solo aire — es la preparación muscular del
              diafragma, la apertura de las cuerdas vocales y la resonancia del tracto nasal. Los
              modelos actuales de IA (Suno, Udio) generan audio directamente en el dominio
              espectral sin un cuerpo físico que produzca el sonido.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ================================================================== */}
      {/* 6. DAW Production Detection (conditional)                         */}
      {/* ================================================================== */}
      {dawProduction.detected && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/[0.02] to-cyan-500/[0.02]">
            <CardHeader className="pb-3">
              <SectionTitle
                icon={Monitor}
                iconColor="from-blue-500 to-indigo-500"
                title="Producción DAW Detectada"
                subtitle={`Estación de trabajo identificada: ${dawProduction.workstation || 'No determinada'}`}
              />
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Confidence */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <span className="text-xs font-medium text-muted-foreground">
                  Confianza de Detección
                </span>
                <span
                  className={`text-sm font-bold ${
                    dawProduction.confidence > 75
                      ? 'text-emerald-500'
                      : dawProduction.confidence > 45
                        ? 'text-amber-500'
                        : 'text-red-500'
                  }`}
                >
                  {dawProduction.confidence}%
                </span>
              </div>

              {/* Tools */}
              {dawProduction.tools.length > 0 && (
                <div>
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Herramientas / Plugins Detectados
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {dawProduction.tools.map((tool) => (
                      <Badge
                        key={tool}
                        variant="outline"
                        className="border-blue-500/20 text-blue-500"
                      >
                        <Music className="h-3 w-3 mr-1" />
                        {tool}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Master Quality */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-[10px] text-muted-foreground mb-1">
                    Calidad de Master
                  </p>
                  <p className="text-sm font-bold text-foreground">
                    {dawProduction.masterQuality}
                  </p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-[10px] text-muted-foreground mb-1">
                    Estación de Trabajo
                  </p>
                  <p className="text-sm font-bold text-foreground">
                    {dawProduction.workstation || '—'}
                  </p>
                </div>
              </div>

              {/* Notes */}
              {dawProduction.notes && (
                <div className="rounded-lg bg-muted/20 p-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {dawProduction.notes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
