'use client'

import { motion } from 'framer-motion'
import { Layers, ChevronDown, ChevronUp, AlertTriangle, CheckCircle2, Activity, Thermometer, Fingerprint, Eye } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useState } from 'react'
import type { AnalysisResult } from '@/lib/store'

const layerIcons = [Activity, Fingerprint, Thermometer]
const layerColors = ['from-amber-500 to-orange-500', 'from-violet-500 to-purple-500', 'from-red-500 to-rose-500']
const layerBgs = ['bg-amber-500/5 border-amber-500/20', 'bg-violet-500/5 border-violet-500/20', 'bg-red-500/5 border-red-500/20']
const layerTextColors = ['text-amber-500', 'text-violet-500', 'text-red-500']

function LayerCard({ layer, index }: { layer: AnalysisResult['detectionLayers'][number]; index: number }) {
  const [expanded, setExpanded] = useState(index === 2)
  const Icon = layerIcons[index]
  const isBad = layer.score > 60
  const isMid = layer.score > 30

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.15, duration: 0.4 }}
      className={`rounded-2xl border ${layerBgs[index]} overflow-hidden`}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 p-5 text-left hover:bg-accent/30 transition-colors"
      >
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${layerColors[index]} shadow-lg shrink-0`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base font-bold text-foreground">{layer.name}</h3>
            <Badge variant="outline" className="text-[10px] font-mono">{layer.version}</Badge>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-1">{layer.description}</p>
        </div>
        <div className="text-right shrink-0 ml-2">
          <p className={`text-2xl font-bold ${isBad ? 'text-red-500' : isMid ? 'text-amber-500' : 'text-emerald-500'}`}>
            {layer.score}%
          </p>
          <p className="text-[10px] text-muted-foreground">IA</p>
        </div>
        {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
      </button>

      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="border-t border-border/30 px-5 pb-5 pt-4"
        >
          {/* Progress */}
          <div className="h-2 rounded-full bg-muted overflow-hidden mb-4">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${layer.score}%` }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className={`h-full rounded-full bg-gradient-to-r ${layerColors[index]}`}
            />
          </div>
          {/* Findings */}
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Hallazgos Detectados</p>
          <div className="space-y-2">
            {layer.findings.map((finding, i) => (
              <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-card/50">
                {isBad ? (
                  <AlertTriangle className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${layerTextColors[index]}`} />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-500" />
                )}
                <p className="text-xs text-muted-foreground leading-relaxed">{finding}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

export function EngineTab({ result }: { result: AnalysisResult }) {
  const identityIsAI = result.identityScore > 50

  return (
    <div className="space-y-6">
      {/* Identity Score Hero */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl border-2 p-6 text-center ${
          identityIsAI
            ? 'border-red-500/30 bg-gradient-to-br from-red-500/[0.03] to-orange-500/[0.03]'
            : 'border-emerald-500/30 bg-gradient-to-br from-emerald-500/[0.03] to-teal-500/[0.03]'
        }`}
      >
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">SIVIO Identity Score</p>
        <p className={`text-6xl font-black ${identityIsAI ? 'text-red-500' : 'text-emerald-500'}`}>
          {result.identityScore.toFixed(1)}%
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          {identityIsAI ? 'Probabilidad de que el audio fue generado por inteligencia artificial' : 'Probabilidad de que el audio es de origen humano'}
        </p>
        <div className="flex items-center justify-center gap-4 mt-4">
          <Badge className={identityIsAI ? 'bg-red-500/10 text-red-600 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'}>
            <Layers className="h-3 w-3 mr-1" />
            Motor Multi-Rango
          </Badge>
          <Badge variant="outline" className="border-violet-500/20 text-violet-500">
            {result.detectionLayers.length} Capas de Profundidad
          </Badge>
        </div>
      </motion.div>

      {/* Detection Layers */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Motor de Detección Multi-Rango (SIVIO)
        </p>
        {result.detectionLayers.map((layer, i) => (
          <LayerCard key={layer.name} layer={layer} index={i} />
        ))}
      </div>

      {/* Weight Legend */}
      <Card>
        <CardContent className="p-4">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">Ponderación de Capas</p>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="text-center">
              <p className="font-bold text-foreground">25%</p>
              <p className="text-muted-foreground">Superficial</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-foreground">35%</p>
              <p className="text-muted-foreground">Intermedia</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-foreground">40%</p>
              <p className="text-muted-foreground">Profunda</p>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground mt-3 text-center leading-relaxed">
            La Capa Profunda (Análisis Biológico) tiene el mayor peso porque es la más difícil de falsificar para la IA.
            Las respiraciones, resonancias de sala y vibrato muscular no pueden ser replicados por modelos actuales.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
