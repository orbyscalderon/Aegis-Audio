'use client'

import { motion } from 'framer-motion'
import {
  Shield, FileText, Clock, Hash, Fingerprint, Layers, CheckCircle2, AlertTriangle,
  Printer, Download, Activity, Waves, Thermometer, Cpu, MonitorSpeaker,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import type { AnalysisResult } from '@/lib/store'

/* ─── helpers ──────────────────────────────────────────────────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.45, ease: 'easeOut' as const },
  }),
}

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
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
  },
}

/* ─── certification labels ─────────────────────────────────────────────────── */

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

/* ─── component ────────────────────────────────────────────────────────────── */

export function ReportTab({ result }: { result: AnalysisResult }) {
  const pal = categoryPalette[result.originCategory] ?? categoryPalette.ai
  const CertIcon = certIcon[result.originCategory] ?? AlertTriangle
  const now = new Date(result.timestamp)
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
        {/* ═══════ HEADER ═══════ */}
        <div className="relative bg-gradient-to-r from-slate-800 via-slate-850 to-slate-900 px-6 py-5 text-white overflow-hidden">
          {/* Subtle diagonal pattern overlay */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(135deg, #fff 0px, #fff 1px, transparent 1px, transparent 12px)',
            }}
          />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 backdrop-blur">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-bold tracking-tight">
                  Ficha Técnica de Veracidad
                </p>
                <p className="text-[11px] text-white/50 tracking-wide">
                  Aegis Audio — SIVIO v2.0
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-white/10 text-white/80 border-white/15 text-[10px]">
                Documento Oficial
              </Badge>
              <Badge className="bg-white/10 text-white/80 border-white/15 text-[10px] font-mono">
                {result.id.slice(0, 8)}
              </Badge>
            </div>
          </div>
        </div>

        {/* ═══════ BODY ═══════ */}
        <div className="p-6 space-y-7">
          {/* ── Traffic Light ── */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
            className="flex flex-col items-center gap-5"
          >
            {/* Three dots */}
            <div className="flex items-center gap-6">
              {/* Organic */}
              <div
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-5 py-3 transition-all ${
                  result.originCategory === 'organic'
                    ? 'border-emerald-500/50 bg-emerald-500/10 shadow-[0_0_20px_4px_rgba(52,211,153,0.25)]'
                    : 'border-border/40 bg-muted/20'
                }`}
              >
                <span
                  className={`text-2xl ${result.originCategory === 'organic' ? 'animate-pulse' : 'grayscale opacity-40'}`}
                >
                  🟢
                </span>
                <span
                  className={`text-[10px] font-semibold tracking-wide ${
                    result.originCategory === 'organic' ? 'text-emerald-400' : 'text-muted-foreground'
                  }`}
                >
                  Orgánico
                </span>
              </div>

              {/* DAW */}
              <div
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-5 py-3 transition-all ${
                  result.originCategory === 'daw'
                    ? 'border-blue-500/50 bg-blue-500/10 shadow-[0_0_20px_4px_rgba(96,165,250,0.25)]'
                    : 'border-border/40 bg-muted/20'
                }`}
              >
                <span
                  className={`text-2xl ${result.originCategory === 'daw' ? 'animate-pulse' : 'grayscale opacity-40'}`}
                >
                  🔵
                </span>
                <span
                  className={`text-[10px] font-semibold tracking-wide ${
                    result.originCategory === 'daw' ? 'text-blue-400' : 'text-muted-foreground'
                  }`}
                >
                  DAW Humano
                </span>
              </div>

              {/* AI */}
              <div
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-5 py-3 transition-all ${
                  result.originCategory === 'ai'
                    ? 'border-red-500/50 bg-red-500/10 shadow-[0_0_20px_4px_rgba(248,113,113,0.25)]'
                    : 'border-border/40 bg-muted/20'
                }`}
              >
                <span
                  className={`text-2xl ${result.originCategory === 'ai' ? 'animate-pulse' : 'grayscale opacity-40'}`}
                >
                  🔴
                </span>
                <span
                  className={`text-[10px] font-semibold tracking-wide ${
                    result.originCategory === 'ai' ? 'text-red-400' : 'text-muted-foreground'
                  }`}
                >
                  IA
                </span>
              </div>
            </div>

            {/* Verdict text */}
            <div
              className={`w-full rounded-xl border ${pal.border} ${pal.bg} p-4 text-center`}
            >
              <p className={`text-base font-bold ${pal.text}`}>
                {result.originEmoji} {result.originLabel}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed max-w-xl mx-auto">
                {result.originDesc}
              </p>
            </div>
          </motion.div>

          {/* ── File Info ── */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={1}>
            <SectionLabel icon={<FileText className="h-3 w-3" />} text="Información del Archivo" />
            <div className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <InfoCell label="Archivo" value={result.fileName} />
              <InfoCell label="Fecha / Hora" value={now.toLocaleString('es-DO')} />
              <InfoCell label="Duración" value={formatDuration(result.duration)} />
              <InfoCell label="Sample Rate" value={`${(result.sampleRate / 1000).toFixed(1)} kHz`} />
            </div>
          </motion.div>

          <Separator />

          {/* ── SIVIO Identity Score ── */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={2}>
            <SectionLabel icon={<Fingerprint className="h-3 w-3" />} text="SIVIO Identity Score" />
            <div className="mt-2 flex items-center gap-5">
              <div className={`text-5xl font-black tabular-nums ${pal.text}`}>
                {result.identityScore.toFixed(1)}%
              </div>
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.identityScore}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className={`h-full rounded-full ${pal.bar}`}
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {isAI
                    ? 'Alta probabilidad de contenido generado por IA'
                    : isDAW
                      ? 'Origen humano detectado con procesamiento en DAW'
                      : 'Alta probabilidad de origen completamente humano'}
                </p>
              </div>
            </div>
          </motion.div>

          <Separator />

          {/* ── 3-Category Analysis Breakdown ── */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3}>
            <SectionLabel icon={<Activity className="h-3 w-3" />} text="Desglose de Análisis por Categoría" />
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {/* Phase Coherence */}
              <Card className="border-border/50 bg-muted/20">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Waves className="h-4 w-4 text-violet-500" />
                    <span className="text-xs font-semibold">Coherencia de Fase</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {result.phaseCoherence.verdict}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">Kick/Bass Sep.</span>
                    <span className="text-xs font-bold tabular-nums">
                      {result.phaseCoherence.kickBassSeparation}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-violet-500"
                      style={{ width: `${result.phaseCoherence.kickBassSeparation}%` }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Harmonic Purity */}
              <Card className="border-border/50 bg-muted/20">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Thermometer className="h-4 w-4 text-amber-500" />
                    <span className="text-xs font-semibold">Pureza Armónica</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {result.harmonicPurityFindings[0] ?? 'Sin hallazgos'}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">Puntuación</span>
                    <span className="text-xs font-bold tabular-nums">
                      {result.harmonicPurity}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{ width: `${result.harmonicPurity}%` }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Biological Traces */}
              <Card className="border-border/50 bg-muted/20">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <MonitorSpeaker className="h-4 w-4 text-emerald-500" />
                    <span className="text-xs font-semibold">Trazas Biológicas</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {result.biologicalTraces.verdict}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">Formantes</span>
                    <span className="text-xs font-bold tabular-nums">
                      {result.biologicalTraces.formantPresence}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${result.biologicalTraces.formantPresence}%` }}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>

          <Separator />

          {/* ── Model Attribution ── */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4}>
            <SectionLabel icon={<Fingerprint className="h-3 w-3" />} text="Atribución de Modelo" />
            <div className="mt-2 flex items-center gap-3 rounded-lg border border-border/50 bg-muted/20 p-3.5">
              <Cpu className="h-5 w-5 text-violet-500 shrink-0" />
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">
                  {result.modelAttribution}{' '}
                  <span className="font-mono text-xs text-muted-foreground">{result.modelVersion}</span>
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  Encoder: {result.modelFingerprint.encoderSignature}
                </p>
              </div>
              {result.modelAttribution !== 'Ninguno detectado' && (
                <Badge className={`ml-auto shrink-0 text-[10px] border ${pal.badge}`}>
                  {result.originEmoji} {result.originLabel}
                </Badge>
              )}
            </div>
          </motion.div>

          <Separator />

          {/* ── FX Chain Summary ── */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={5}>
            <SectionLabel icon={<Waves className="h-3 w-3" />} text="Cadena de FX" />
            <div className="mt-2 rounded-lg border border-border/50 bg-muted/20 p-3.5 space-y-2">
              <p className="text-xs font-medium">{result.fxChain.verdict}</p>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-muted-foreground">Linealidad de Reverb</span>
                <div className="h-1.5 flex-1 max-w-[180px] rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sky-500"
                    style={{ width: `${result.fxChain.reverbLinearity}%` }}
                  />
                </div>
                <span className="text-xs font-bold tabular-nums">{result.fxChain.reverbLinearity}%</span>
              </div>
            </div>
          </motion.div>

          {/* ── DAW Production (conditional) ── */}
          {result.dawProduction.detected && (
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={6}>
              <SectionLabel icon={<MonitorSpeaker className="h-3 w-3" />} text="Producción en DAW" />
              <div className="mt-2 rounded-lg border border-blue-500/20 bg-blue-500/5 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{result.dawProduction.workstation}</p>
                  <Badge className="bg-blue-500/15 text-blue-400 border-blue-500/25 text-[10px]">
                    {result.dawProduction.masterQuality}
                  </Badge>
                </div>
                {result.dawProduction.tools.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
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

          <Separator />

          {/* ── Detection Layers Summary ── */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={7}>
            <SectionLabel icon={<Layers className="h-3 w-3" />} text="Capas de Detección SIVIO" />
            <div className="mt-2 space-y-2.5">
              {result.detectionLayers.map((layer) => {
                const isFlagged = layer.score > 60
                return (
                  <div
                    key={layer.name}
                    className="rounded-lg border border-border/50 bg-muted/15 p-3"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold">{layer.name}</span>
                        <span className="text-[9px] text-muted-foreground font-mono">{layer.version}</span>
                      </div>
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          isFlagged ? 'text-red-500' : 'text-emerald-500'
                        }`}
                      >
                        {layer.score}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-2">
                      <div
                        className={`h-full rounded-full ${isFlagged ? 'bg-red-500' : 'bg-emerald-500'}`}
                        style={{ width: `${layer.score}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                      {layer.findings[0]}
                    </p>
                  </div>
                )
              })}
            </div>
          </motion.div>

          <Separator />

          {/* ── Blockchain Hash & Timestamp ── */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={8}>
            <SectionLabel icon={<Hash className="h-3 w-3" />} text="Sello Blockchain" />
            <div className="mt-2 space-y-2 text-xs">
              <div className="flex items-start gap-2.5 rounded-lg bg-muted/20 p-3">
                <Hash className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-muted-foreground mb-0.5">SHA-256</p>
                  <p className="font-mono text-[10px] break-all leading-relaxed">{result.blockchainCert.hash}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg bg-muted/20 p-3">
                <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-muted-foreground">Timestamp</p>
                  <p className="font-mono">{result.blockchainCert.timestamp}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg bg-muted/20 p-3">
                <Layers className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-muted-foreground">Bloque (Aegis Chain L2)</p>
                  <p className="font-mono">#{(result.blockchainCert.block / 1000000).toFixed(1)}M</p>
                </div>
              </div>
            </div>
          </motion.div>

          <Separator />

          {/* ── Certification Statement ── */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={9}>
            <div
              className={`rounded-xl border p-4 ${pal.border} ${pal.bg}`}
            >
              <div className="flex items-start gap-3">
                <CertIcon className={`h-5 w-5 ${pal.icon} mt-0.5 shrink-0`} />
                <div className="space-y-1">
                  <p className={`text-sm font-bold ${pal.text}`}>
                    {certLabel[result.originCategory]}
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {isAI
                      ? `Este documento certifica que "${result.fileName}" fue analizado por el sistema SIVIO v2.0 de Aegis Audio y presenta patrones de síntesis neuronal atribuibles a ${result.modelAttribution} ${result.modelVersion}. El Identity Score registrado es ${result.identityScore.toFixed(1)}%. El hash SHA-256 garantiza la integridad inmutable de este análisis.`
                      : isDAW
                        ? `Este documento certifica que "${result.fileName}" fue analizado por el sistema SIVIO v2.0 y se determinó producción digital avanzada (${result.dawProduction.workstation}) con integridad de fase y estructura de armónicos real. No se detectaron patrones de síntesis neuronal de Suno ni Udio. El Identity Score es ${result.identityScore.toFixed(1)}%.`
                        : `Este documento certifica que "${result.fileName}" fue analizado por el sistema SIVIO v2.0 de Aegis Audio y presenta trazas biológicas completas consistentes con producción humana orgánica. El Identity Score registrado es ${result.identityScore.toFixed(1)}%. El Certificado de Autenticidad asociado puede ser utilizado como respaldo de propiedad intelectual.`}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── Actions ── */}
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

        {/* ═══════ FOOTER ═══════ */}
        <div className="bg-muted/30 border-t border-border/40 px-6 py-3 flex flex-col items-center gap-1 sm:flex-row sm:justify-between">
          <p className="text-[10px] text-muted-foreground">
            Aegis Audio SIVIO v2.0 — {certLabel[result.originCategory]}
          </p>
          <p className="text-[10px] text-muted-foreground font-mono">
            verify: <span className="underline underline-offset-2">{result.blockchainCert.verifyUrl}</span>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

/* ─── tiny sub-components ──────────────────────────────────────────────────── */

function SectionLabel({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-1.5 text-muted-foreground">
      {icon}
      <span className="text-[10px] font-semibold uppercase tracking-widest">{text}</span>
    </div>
  )
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/20 border border-border/40 p-2.5">
      <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">{label}</p>
      <p className="text-xs font-medium truncate" title={value}>
        {value}
      </p>
    </div>
  )
}
