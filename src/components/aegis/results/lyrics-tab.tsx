'use client'

import { motion } from 'framer-motion'
import { FileText, AlertTriangle, Eye, SpellCheck, Info } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { AnalysisResult } from '@/lib/store'

const severityConfig = {
  high: { color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20', label: 'Alta' },
  medium: { color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/20', label: 'Media' },
  low: { color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/20', label: 'Baja' },
}

const typeLabels: Record<string, { icon: React.ElementType; label: string; desc: string }> = {
  predictable_rhyme: { icon: SpellCheck, label: 'Rima Predecible', desc: 'Patrón de rima ABAB o AABB repetitivo, típico de LLMs generativos.' },
  hallucination: { icon: AlertTriangle, label: 'Alucinación Léxica', desc: 'Palabra inventada o sin sentido gramatical — la IA intenta imitar jerga local.' },
  cliché: { icon: Eye, label: 'Cliché Detectado', desc: 'Frase o metáfora excesivamente genérica usada frecuentemente por IA.' },
  structure_anomaly: { icon: FileText, label: 'Anomalía Estructural', desc: 'Estructura de verso anómala (repetición exacta, métrica irregular).' },
}

export function LyricsTab({ result }: { result: AnalysisResult }) {
  const isAI = result.lyricPredictability > 60 || result.lyricHallucination > 50

  return (
    <div className="space-y-6">
      {/* Verdict */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex items-start gap-3 p-4 rounded-xl border ${
          isAI ? 'bg-amber-500/5 border-amber-500/20' : 'bg-emerald-500/5 border-emerald-500/20'
        }`}
      >
        <FileText className={`h-5 w-5 shrink-0 mt-0.5 ${isAI ? 'text-amber-500' : 'text-emerald-500'}`} />
        <div>
          <p className={`text-sm font-semibold ${isAI ? 'text-amber-500' : 'text-emerald-500'}`}>
            {result.lyricVerdict}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {isAI
              ? 'El análisis lírico detectó patrones consistentes con generación por LLM (GPT-based).'
              : 'Los patrones líricos son consistentes con escritura humana.'}
          </p>
        </div>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Scores */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <SpellCheck className="h-4 w-4 text-amber-500" />
              Métricas Líricas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Predecibilidad de Rimas</span>
                <span className={`text-xs font-bold ${result.lyricPredictability > 60 ? 'text-red-500' : 'text-emerald-500'}`}>
                  {result.lyricPredictability}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${result.lyricPredictability}%` }}
                  transition={{ duration: 0.8 }}
                  className={`h-full rounded-full ${result.lyricPredictability > 60 ? 'bg-red-500' : 'bg-emerald-500'}`}
                />
              </div>
              <p className="text-[10px] text-muted-foreground">
                {result.lyricPredictability > 60 ? 'Rimas ABAB/AABB repetitivas — patrón típico de LLMs como GPT.' : 'Patrones de rima variados, consistentes con escritura creativa humana.'}
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Alucinaciones Léxicas</span>
                <span className={`text-xs font-bold ${result.lyricHallucination > 40 ? 'text-red-500' : 'text-emerald-500'}`}>
                  {result.lyricHallucination}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${result.lyricHallucination}%` }}
                  transition={{ duration: 0.8, delay: 0.1 }}
                  className={`h-full rounded-full ${result.lyricHallucination > 40 ? 'bg-red-500' : 'bg-emerald-500'}`}
                />
              </div>
              <p className="text-[10px] text-muted-foreground">
                {result.lyricHallucination > 40 ? 'Palabras inventadas o frases sin sentido — la IA intenta imitar jerga.' : 'Vocabulario coherente sin alucinaciones significativas.'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Findings */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Hallazgos Detectados ({result.lyricFindings.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {result.lyricFindings.length === 0 ? (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                <span className="text-xs text-emerald-600 font-medium">No se detectaron anomalías líricas significativas.</span>
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {result.lyricFindings.map((finding, i) => {
                  const typeInfo = typeLabels[finding.type]
                  const severity = severityConfig[finding.severity]
                  const TypeIcon = typeInfo?.icon || FileText
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className={`p-3 rounded-lg border ${severity.bg}`}
                    >
                      <div className="flex items-start gap-2">
                        <TypeIcon className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${severity.color}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-semibold text-foreground">{typeInfo?.label}</span>
                            <Badge className={`text-[9px] px-1.5 py-0 ${severity.bg} ${severity.color}`}>
                              {severity.label}
                            </Badge>
                            {finding.timestamp && (
                              <span className="text-[9px] text-muted-foreground ml-auto">{finding.timestamp}s</span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground italic">"{finding.text}"</p>
                          <p className="text-[10px] text-muted-foreground mt-1">{typeInfo?.desc}</p>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/30">
        <Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          El análisis lírico utiliza un módulo de transcripción (Whisper-based) seguido de un detector de patrones de lenguaje. Suno y Udio generan letras usando modelos tipo GPT que producen rimas predecibles y, al intentar imitar jergas locales (dominicana, mexicana, colombiana), generan <strong>alucinaciones léxicas</strong> — palabras que no existen pero suenan similares.
        </p>
      </div>
    </div>
  )
}
