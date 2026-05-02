'use client'

import { motion } from 'framer-motion'
import {
  Shield, FileText, Clock, Hash, Fingerprint, Layers, CheckCircle2, AlertTriangle,
  Printer, Download, Cpu, MonitorSpeaker, Waves, Activity,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import type { AnalysisResult, VSTPluginSignature } from '@/lib/store'

/* ─── animation helpers ──────────────────────────────────────────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.45, ease: 'easeOut' as const },
  }),
}

/* ─── palette maps ─────────────────────────────────────────────────────────── */

const categoryPalette: Record<
  string,
  {
    ring: string
    glow: string
    bg: string
    border: string
    bar: string
    text: string
    badge: string
    icon: string
    verdictBg: string
  }
> = {
  organic: {
    ring: 'ring-emerald-400/60',
    glow: 'shadow-[0_0_24px_6px_rgba(52,211,153,0.35)]',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    bar: 'bg-emerald-500',
    text: 'text-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    icon: 'text-emerald-500',
    verdictBg: 'from-emerald-950/80 via-emerald-900/60 to-emerald-950/80 border-emerald-500/30',
  },
  daw: {
    ring: 'ring-blue-400/60',
    glow: 'shadow-[0_0_24px_6px_rgba(96,165,250,0.35)]',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    bar: 'bg-blue-500',
    text: 'text-blue-400',
    badge: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
    icon: 'text-blue-500',
    verdictBg: 'from-blue-950/80 via-blue-900/60 to-blue-950/80 border-blue-500/30',
  },
  ai: {
    ring: 'ring-red-400/60',
    glow: 'shadow-[0_0_24px_6px_rgba(248,113,113,0.35)]',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    bar: 'bg-red-500',
    text: 'text-red-400',
    badge: 'bg-red-500/15 text-red-400 border-red-500/25',
    icon: 'text-red-500',
    verdictBg: 'from-red-950/80 via-red-900/60 to-red-950/80 border-red-500/30',
  },
}

/* ─── verdict text per category ─────────────────────────────────────────────── */

function getVerdictLine(r: AnalysisResult): string {
  switch (r.originCategory) {
    case 'daw':
      return `Resultado: ${r.originEmoji} HUMANO (PRODUCCIÓN DIGITAL)`
    case 'organic':
      return `Resultado: ${r.originEmoji} ORIGEN HUMANO ORGÁNICO`
    case 'ai':
      return `Resultado: ${r.originEmoji} GENERADO POR IA`
    default:
      return `Resultado: ${r.originEmoji} ${r.originLabel.toUpperCase()}`
  }
}

/* ─── plugin category icons ─────────────────────────────────────────────────── */

const pluginCategoryIcon: Record<VSTPluginSignature['category'], string> = {
  tuning: '🎵',
  synth: '🎹',
  analog_emulation: '🔥',
  dynamics: '📊',
  reverb: '🌀',
  effect: '✨',
  mastering: '🎛️',
}

/* ─── certification labels & icons ─────────────────────────────────────────── */

const certLabel: Record<string, string> = {
  organic: 'Certificado de Origen Humano Orgánico',
  daw: 'Certificado de Producción Digital — Origen Humano',
  ai: 'Declaración de Contenido Artificial',
}

const certIcon: Record<string, typeof CheckCircle2> = {
  organic: CheckCircle2,
  daw: CheckCircle2,
  ai: AlertTriangle,
}

/* ─── metric cell ───────────────────────────────────────────────────────────── */

function MetricCell({
  label,
  value,
  color = 'text-foreground',
}: {
  label: string
  value: string | number
  color?: string
}) {
  return (
    <div className="rounded-lg bg-muted/30 border border-border/40 px-3 py-2.5 flex items-center justify-between gap-3">
      <span className="text-[10px] text-muted-foreground uppercase tracking-wider leading-tight">
        {label}
      </span>
      <span className={`text-xs font-bold tabular-nums ${color}`}>{value}</span>
    </div>
  )
}

/* ─── section label ─────────────────────────────────────────────────────────── */

function SectionLabel({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-1.5 text-muted-foreground">
      {icon}
      <span className="text-[10px] font-semibold uppercase tracking-widest">{text}</span>
    </div>
  )
}

/* ─── MDIS dimension row ────────────────────────────────────────────────────── */

function DimRow({
  dim,
  label,
  value,
  color,
}: {
  dim: string
  label: string
  value: string | number
  color: string
}) {
  return (
    <div className="flex items-center gap-2 text-xs py-1.5">
      <Badge variant="outline" className={`text-[9px] border-border/50 font-mono shrink-0 ${color}`}>
        {dim}
      </Badge>
      <span className="text-muted-foreground shrink-0">{label}:</span>
      <span className="font-medium truncate">{value}</span>
    </div>
  )
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* ─── MAIN COMPONENT ──────────────────────────────────────────────────────── */
/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

export function ReportTab({ result }: { result: AnalysisResult }) {
  const pal = categoryPalette[result.originCategory] ?? categoryPalette.ai
  const CertIcon = certIcon[result.originCategory] ?? AlertTriangle
  const isAI = result.originCategory === 'ai'
  const isDAW = result.originCategory === 'daw'

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border-2 border-border/60 overflow-hidden bg-card shadow-xl"
      >
        {/* ═══════════════════════════════════════════════════════════════════
            HEADER — CERTIFICADO DE ORIGEN DIGITAL
        ═══════════════════════════════════════════════════════════════════ */}
        <div className="relative bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-6 py-6 text-white overflow-hidden">
          {/* Subtle diagonal pattern */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(135deg, #fff 0px, #fff 1px, transparent 1px, transparent 14px)',
            }}
          />
          {/* Glow orb */}
          <div className={`pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full blur-[100px] ${pal.bg} opacity-40`} />

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <p className="text-lg font-black tracking-tight uppercase">
                  Certificado de Origen Digital
                </p>
                <p className="text-[11px] text-white/50 tracking-wide mt-0.5">
                  Aegis Audio — MDIS v2.0
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <Badge className="bg-white/10 text-white/80 border-white/15 text-[10px]">
                Documento Oficial
              </Badge>
              <Badge className="bg-white/8 text-white/60 border-white/10 text-[10px] font-mono">
                DOC {result.id.slice(0, 12)}
              </Badge>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════
            BODY
        ═══════════════════════════════════════════════════════════════════ */}
        <div className="p-6 space-y-7">
          {/* ── 1. VERDICT (prominent colored card) ──────────────────────── */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
          >
            <div
              className={`relative rounded-xl border bg-gradient-to-br ${pal.verdictBg} p-6 text-center overflow-hidden`}
            >
              {/* Glow accent */}
              <div className={`pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 h-32 w-64 rounded-full blur-[80px] ${pal.bg} opacity-50`} />

              <div className="relative">
                <p className={`text-2xl font-black tracking-tight ${pal.text}`}>
                  {getVerdictLine(result)}
                </p>
                <p className="mt-2 text-xs text-muted-foreground/80 leading-relaxed max-w-lg mx-auto">
                  {result.originDesc}
                </p>
              </div>
            </div>
          </motion.div>

          {/* ── 2. TOOL DETECTION (DAW only) ─────────────────────────────── */}
          {isDAW && result.dawProduction.detected && (
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={1}
            >
              <SectionLabel icon={<MonitorSpeaker className="h-3 w-3" />} text="Herramienta Detectada" />
              <div className="mt-2 rounded-lg border border-blue-500/20 bg-blue-500/5 p-4">
                <p className="text-sm font-medium leading-relaxed">
                  <span className="text-blue-400 font-semibold">
                    {result.dawProduction.workstation} {result.dawProduction.workstationVersion}
                  </span>{' '}
                  ({result.dawProduction.confidence}% de coincidencia en motor de suma).
                </p>
                {result.dawProduction.tools.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {result.dawProduction.tools.map((tool) => (
                      <Badge
                        key={tool}
                        variant="outline"
                        className="text-[10px] border-blue-500/20 text-blue-300"
                      >
                        {tool}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ── 3. PROCESSING DETECTED ───────────────────────────────────── */}
          {result.mdis.processing.detectedPlugins.length > 0 && (
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={2}
            >
              <SectionLabel icon={<Waves className="h-3 w-3" />} text="Procesamiento Encontrado" />
              <div className="mt-2 rounded-lg border border-border/50 bg-muted/20 p-4 space-y-3">
                <p className="text-sm font-medium">
                  {result.mdis.processing.detectedPlugins
                    .map((p) => `${pluginCategoryIcon[p.category] ?? '🔌'} ${p.name}${p.confidence >= 80 ? '' : ` (${p.confidence}%)`}`)
                    .join(' + ')}
                  .
                </p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {result.mdis.processing.verdict}
                </p>
                {result.mdis.processing.fxChainOrder.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] text-muted-foreground">Orden de cadena:</span>
                    {result.mdis.processing.fxChainOrder.map((fx, i) => (
                      <span key={fx} className="flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[9px] border-border/40">
                          {fx}
                        </Badge>
                        {i < result.mdis.processing.fxChainOrder.length - 1 && (
                          <span className="text-[10px] text-muted-foreground">→</span>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ── 4. VERSION ANALYSIS ──────────────────────────────────────── */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={3}
          >
            <SectionLabel icon={<Fingerprint className="h-3 w-3" />} text="Análisis de Versión" />
            <div className="mt-2 rounded-lg border border-border/50 bg-muted/20 p-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                <span className="font-semibold text-foreground">Análisis de Versión:</span>{' '}
                {result.mdis.audioEngine.verdict}
              </p>
              {result.modelAttribution !== 'Ninguno detectado' && (
                <div className="mt-3 flex items-center gap-2">
                  <Cpu className="h-3.5 w-3.5 text-violet-500 shrink-0" />
                  <p className="text-xs">
                    <span className="text-muted-foreground">Modelo atribuido:</span>{' '}
                    <span className="font-semibold">{result.modelAttribution}</span>{' '}
                    <span className="font-mono text-muted-foreground text-[10px]">{result.modelVersion}</span>
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          <Separator />

          {/* ── 5. UNIQUE ID ─────────────────────────────────────────────── */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={4}
          >
            <SectionLabel icon={<Hash className="h-3 w-3" />} text="Identificador Único" />
            <div className="mt-2 rounded-lg border-2 border-dashed border-border/60 bg-muted/15 p-4 text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">
                ID Único
              </p>
              <p className="text-lg font-black font-mono tracking-widest text-foreground">
                {result.mdis.h6mId}
              </p>
            </div>
          </motion.div>

          <Separator />

          {/* ── 6. MDIS 4-DIMENSION SUMMARY ──────────────────────────────── */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={5}
          >
            <SectionLabel icon={<Layers className="h-3 w-3" />} text="Resumen MDIS — 4 Dimensiones" />
            <div className="mt-2 rounded-lg border border-border/50 bg-muted/20 p-4 space-y-1">
              <DimRow
                dim="DIM 1"
                label="Síntesis"
                value={`${result.mdis.synthesis.label} (${result.mdis.synthesis.score}%)`}
                color={result.mdis.synthesis.type === 'biological' ? 'text-emerald-500' : result.mdis.synthesis.type === 'algorithmic' ? 'text-blue-500' : 'text-red-500'}
              />
              <DimRow
                dim="DIM 2"
                label="Motor"
                value={`${result.mdis.audioEngine.detectedEngine} (${result.mdis.audioEngine.confidence}%)`}
                color={result.mdis.audioEngine.detectedEngine === 'N/A (IA)' ? 'text-red-500' : 'text-blue-400'}
              />
              <DimRow
                dim="DIM 3"
                label="Procesamiento"
                value={result.mdis.processing.verdict}
                color="text-amber-400"
              />
              <DimRow
                dim="DIM 4"
                label="Forense"
                value={result.mdis.forensicFile.verdict}
                color="text-sky-400"
              />
              <div className="mt-2 pt-2 border-t border-border/40">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Veredicto Unificado</span>
                  <span className={`font-bold ${pal.text}`}>
                    {result.mdis.unifiedVerdict} ({result.mdis.unifiedConfidence}%)
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          <Separator />

          {/* ── 7. PHASE & TRANSIENT SUMMARY ─────────────────────────────── */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={6}
          >
            <SectionLabel icon={<Activity className="h-3 w-3" />} text="Coherencia de Fase y Separabilidad" />
            <div className="mt-2 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border/50 bg-muted/20 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Correlación de Fase</span>
                  <span className="text-sm font-bold tabular-nums text-violet-400">
                    {result.phaseCoherence.phaseCorrelation}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.phaseCoherence.phaseCorrelation}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full rounded-full bg-violet-500"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">{result.phaseCoherence.verdict}</p>
              </div>
              <div className="rounded-lg border border-border/50 bg-muted/20 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Separabilidad (Spleeter)</span>
                  <span className="text-sm font-bold tabular-nums text-sky-400">
                    {result.phaseCoherence.sourceSeparability}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.phaseCoherence.sourceSeparability}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full rounded-full bg-sky-500"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Kick/Bass: {result.phaseCoherence.kickBassSeparation}%
                </p>
              </div>
            </div>
          </motion.div>

          <Separator />

          {/* ── 8. KEY METRICS GRID ──────────────────────────────────────── */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={7}
          >
            <SectionLabel icon={<Activity className="h-3 w-3" />} text="Métricas Clave" />
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <MetricCell
                label="Claridad de Transitorios"
                value={`${result.mdis.synthesis.transientClarity}%`}
                color={result.mdis.synthesis.transientClarity >= 70 ? 'text-emerald-400' : 'text-amber-400'}
              />
              <MetricCell
                label="SNR Armónico"
                value={`${result.mdis.synthesis.harmonicNoiseRatio} dB`}
                color="text-amber-400"
              />
              <MetricCell
                label="Piso de Ruido"
                value={`${result.noiseFloorLevel} dB`}
                color={result.noiseFloorLevel <= -80 ? 'text-emerald-400' : 'text-amber-400'}
              />
              <MetricCell
                label="Trazas Biológicas"
                value={`${result.biologicalTraces.formantPresence}%`}
                color={result.biologicalTraces.formantPresence >= 60 ? 'text-emerald-400' : 'text-red-400'}
              />
              <MetricCell
                label="Linealidad de Reverb"
                value={`${result.fxChain.reverbLinearity}%`}
                color={result.fxChain.reverbLinearity >= 70 ? 'text-sky-400' : 'text-amber-400'}
              />
              <MetricCell
                label="Suavidad de Automatización"
                value={`${result.microAutomation.automationSmoothness}%`}
                color={result.microAutomation.automationSmoothness >= 70 ? 'text-emerald-400' : 'text-amber-400'}
              />
            </div>
          </motion.div>

          <Separator />

          {/* ── 9. BLOCKCHAIN SEAL ───────────────────────────────────────── */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={8}
          >
            <SectionLabel icon={<Hash className="h-3 w-3" />} text="Sello Blockchain" />
            <div className="mt-2 space-y-2 text-xs">
              <div className="flex items-start gap-2.5 rounded-lg bg-muted/20 p-3">
                <Hash className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-muted-foreground mb-0.5">SHA-256</p>
                  <p className="font-mono text-[10px] break-all leading-relaxed">
                    {result.blockchainCert.hash}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2.5 rounded-lg bg-muted/20 p-3">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-muted-foreground">Timestamp</p>
                    <p className="font-mono text-[10px]">{result.blockchainCert.timestamp}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-lg bg-muted/20 p-3">
                  <Layers className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-muted-foreground">Bloque</p>
                    <p className="font-mono text-[10px]">#{result.blockchainCert.block.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <Separator />

          {/* ── 10. CERTIFICATION STATEMENT ──────────────────────────────── */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={9}
          >
            <div className={`rounded-xl border p-5 ${pal.border} ${pal.bg}`}>
              <div className="flex items-start gap-3">
                <CertIcon className={`h-5 w-5 ${pal.icon} mt-0.5 shrink-0`} />
                <div className="space-y-2">
                  <p className={`text-sm font-bold ${pal.text}`}>
                    {certLabel[result.originCategory]}
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {isAI
                      ? `Este documento certifica que "${result.fileName}" fue analizado por el sistema MDIS v2.0 de Aegis Audio y presenta patrones de síntesis neuronal atribuibles a ${result.modelAttribution} ${result.modelVersion}. La huella neural fue confirmada con ${result.mdis.unifiedConfidence}% de confianza unificada. El hash SHA-256 y el ID ${result.mdis.h6mId} garantizan la integridad inmutable de este análisis.`
                      : isDAW
                        ? `Este documento certifica que "${result.fileName}" fue analizado por el sistema MDIS v2.0 de Aegis Audio y se determinó producción digital avanzada en ${result.dawProduction.workstation} ${result.dawProduction.workstationVersion} con integridad de fase y estructura de armónicos real. Se descartan patrones de síntesis neuronal de modelos generativos actuales (Suno, Udio). El Identity Score registrado es ${result.identityScore.toFixed(1)}%. ID de auditoría: ${result.mdis.h6mId}.`
                        : `Este documento certifica que "${result.fileName}" fue analizado por el sistema MDIS v2.0 de Aegis Audio y presenta trazas biológicas completas consistentes con producción humana orgánica. No se detectaron procesamientos algorítmicos significativos ni patrones de síntesis neuronal. El Identity Score registrado es ${result.identityScore.toFixed(1)}%. El Certificado de Autenticidad asociado puede ser utilizado como respaldo de propiedad intelectual. ID de auditoría: ${result.mdis.h6mId}.`}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── ACTIONS ── */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1">
              <Printer className="mr-2 h-4 w-4" />
              Imprimir
            </Button>
            <Button variant="outline" className="flex-1">
              <Download className="mr-2 h-4 w-4" />
              Descargar PDF
            </Button>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════
            FOOTER
        ═══════════════════════════════════════════════════════════════════ */}
        <div className="bg-muted/30 border-t border-border/40 px-6 py-3.5 flex flex-col items-center gap-1.5 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-3 w-3 text-muted-foreground" />
            <p className="text-[10px] text-muted-foreground font-medium">
              Aegis Audio MDIS v2.0 — CERTIFICADO DE ORIGEN DIGITAL
            </p>
          </div>
          <p className="text-[10px] text-muted-foreground font-mono">
            verify: <span className="underline underline-offset-2">{result.blockchainCert.verifyUrl}</span>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
