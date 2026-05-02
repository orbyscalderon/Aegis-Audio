'use client'

import { motion } from 'framer-motion'
import { FileText, Shield, Clock, Hash, Fingerprint, Layers, CheckCircle2, AlertTriangle, Printer, Download } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import type { AnalysisResult } from '@/lib/store'

export function ReportTab({ result }: { result: AnalysisResult }) {
  const isAI = result.aiProbability > 50
  const now = new Date(result.timestamp)

  const getTrafficLight = () => {
    if (result.identityScore >= 90) return { color: 'bg-red-500', label: '🔴 IA Detectada', text: 'text-red-600' }
    if (result.identityScore >= 50) return { color: 'bg-amber-500', label: '🟡 Sospechoso', text: 'text-amber-600' }
    return { color: 'bg-emerald-500', label: '🟢 Audio Real', text: 'text-emerald-600' }
  }
  const traffic = getTrafficLight()

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Official Report Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl border-2 border-border/60 overflow-hidden bg-card"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-6 w-6" />
              <div>
                <p className="text-lg font-bold">Ficha Técnica de Veracidad</p>
                <p className="text-xs text-white/60">Aegis Audio — SIVIO v1.0</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-white/10 text-white border-white/20 text-xs">Documento Oficial</Badge>
              <Badge className="bg-white/10 text-white border-white/20 text-xs font-mono">
                {result.id.slice(0, 8)}
              </Badge>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Traffic Light */}
          <div className={`flex items-center justify-center gap-3 p-4 rounded-xl border-2 ${
            isAI ? 'border-red-500/20 bg-red-500/5' : 'border-emerald-500/20 bg-emerald-500/5'
          }`}>
            <div className={`h-4 w-4 rounded-full ${traffic.color} shrink-0 animate-pulse`} />
            <span className={`text-xl font-bold ${traffic.text}`}>{traffic.label}</span>
          </div>

          {/* File Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Archivo</p>
              <p className="font-medium text-foreground">{result.fileName}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Fecha y Hora</p>
              <p className="font-medium text-foreground">{now.toLocaleString('es-DO')}</p>
            </div>
          </div>

          <Separator />

          {/* Identity Score */}
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">Identity Score</p>
            <div className="flex items-center gap-4">
              <div className={`text-5xl font-black ${isAI ? 'text-red-500' : 'text-emerald-500'}`}>
                {result.identityScore.toFixed(1)}%
              </div>
              <div className="flex-1">
                <div className="h-3 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.identityScore}%` }}
                    transition={{ duration: 1 }}
                    className={`h-full rounded-full ${isAI ? 'bg-red-500' : 'bg-emerald-500'}`}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {isAI ? 'Alta probabilidad de origen artificial' : 'Alta probabilidad de origen humano'}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Model Attribution */}
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Model Attribution</p>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <Fingerprint className="h-5 w-5 text-violet-500" />
              <div>
                <p className="font-bold text-foreground">{result.modelAttribution} {result.modelVersion}</p>
                <p className="text-xs text-muted-foreground">
                  Encoder: {result.modelFingerprint.encoderSignature}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Detection Layers Summary */}
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">Análisis Forense por Capas</p>
            <div className="space-y-3">
              {result.detectionLayers.map((layer, i) => {
                const isLayerBad = layer.score > 60
                return (
                  <div key={layer.name} className="p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold">{layer.name}</span>
                      <span className={`text-xs font-bold ${isLayerBad ? 'text-red-500' : 'text-emerald-500'}`}>
                        {layer.score}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-2">
                      <div className={`h-full rounded-full ${isLayerBad ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${layer.score}%` }} />
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                      {layer.findings[0]}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          <Separator />

          {/* Hash & Timestamp */}
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Sello de Tiempo y Hash</p>
            <div className="grid grid-cols-1 gap-2 text-xs">
              <div className="flex items-center gap-2 p-2 rounded bg-muted/30">
                <Hash className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-muted-foreground">SHA-256</p>
                  <p className="font-mono text-foreground text-[10px] break-all">{result.blockchainCert.hash}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded bg-muted/30">
                <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-muted-foreground">Timestamp</p>
                  <p className="font-mono text-foreground">{result.blockchainCert.timestamp}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded bg-muted/30">
                <Layers className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-muted-foreground">Block (Aegis Chain L2)</p>
                  <p className="font-mono text-foreground">#{(result.blockchainCert.block / 1000000).toFixed(1)}M</p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Certification Statement */}
          <div className={`p-4 rounded-xl border ${isAI ? 'border-red-500/20 bg-red-500/5' : 'border-emerald-500/20 bg-emerald-500/5'}`}>
            <div className="flex items-start gap-2">
              {isAI ? <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" /> : <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />}
              <div>
                <p className={`text-xs font-semibold ${isAI ? 'text-red-600' : 'text-emerald-600'} mb-1`}>
                  {isAI ? 'Declaración de Contenido Artificial' : 'Certificado de Origen Humano'}
                </p>
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  {isAI
                    ? `Este documento certifica que el archivo "${result.fileName}" fue analizado por el sistema SIVIO de Aegis Audio y presenta un Identity Score de ${result.identityScore.toFixed(1)}%, indicando que el audio fue generado o procesado mediante inteligencia artificial (atribuido a ${result.modelAttribution} ${result.modelVersion}). El hash SHA-256 registrado garantiza la integridad de este análisis.`
                    : `Este documento certifica que el archivo "${result.fileName}" fue analizado por el sistema SIVIO de Aegis Audio y presenta un Identity Score de ${result.identityScore.toFixed(1)}%, indicando que el audio es de origen humano. El Certificado de Autenticidad asociado puede ser utilizado como respaldo de propiedad intelectual.`}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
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

        {/* Footer */}
        <div className="bg-muted/30 px-6 py-3 flex items-center justify-between">
          <p className="text-[10px] text-muted-foreground">
            Generado por Aegis Audio SIVIO v1.0
          </p>
          <p className="text-[10px] text-muted-foreground font-mono">
            verify: {result.blockchainCert.verifyUrl}
          </p>
        </div>
      </motion.div>
    </div>
  )
}
