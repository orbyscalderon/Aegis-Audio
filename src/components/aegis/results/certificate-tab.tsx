'use client'

import { motion } from 'framer-motion'
import { Shield, Link2, Copy, ExternalLink, CheckCircle2, FileCheck, Clock, Hash } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useState } from 'react'
import type { AnalysisResult } from '@/lib/store'

export function CertificateTab({ result }: { result: AnalysisResult }) {
  const [copied, setCopied] = useState(false)
  const cert = result.blockchainCert

  const copyHash = () => {
    navigator.clipboard.writeText(cert.hash)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const shortHash = (h: string) => `${h.slice(0, 12)}...${h.slice(-8)}`
  const shortBlock = (b: number) => `#${(b / 1000000).toFixed(1)}M`

  return (
    <div className="space-y-6">
      {/* Certificate Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative rounded-2xl border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/[0.03] to-teal-500/[0.03] overflow-hidden"
      >
        {/* Decorative header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-white" />
            <div>
              <p className="text-lg font-bold text-white">Certificado de Autenticidad</p>
              <p className="text-xs text-white/70">Aegis Audio — Registro Inmutable en Blockchain</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Result Summary */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <span className="text-sm font-semibold text-foreground">Verificación Completada</span>
            </div>
            <Badge className={
              result.confidenceLevel === 'human' || result.confidenceLevel === 'low'
                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
            }>
              {result.confidenceLabel}
            </Badge>
          </div>

          <Separator />

          {/* Certificate Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <FileCheck className="h-3.5 w-3.5 text-muted-foreground" />
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Archivo Analizado</p>
              </div>
              <p className="text-sm font-medium text-foreground truncate">{result.fileName}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Fecha de Análisis</p>
              </div>
              <p className="text-sm font-medium text-foreground">{new Date(cert.timestamp).toLocaleString('es-DO')}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <Hash className="h-3.5 w-3.5 text-muted-foreground" />
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Block</p>
              </div>
              <p className="text-sm font-mono font-medium text-foreground">{shortBlock(cert.block)}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Red</p>
              </div>
              <p className="text-sm font-medium text-foreground">{cert.network}</p>
            </div>
          </div>

          <Separator />

          {/* Hash */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Hash del Certificado (SHA-256)</p>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={copyHash}
              >
                {copied ? (
                  <><CheckCircle2 className="mr-1 h-3 w-3 text-emerald-500" /> Copiado</>
                ) : (
                  <><Copy className="mr-1 h-3 w-3" /> Copiar</>
                )}
              </Button>
            </div>
            <div className="rounded-lg bg-muted/50 border border-border/50 p-3">
              <p className="text-xs font-mono text-foreground break-all leading-relaxed">{cert.hash}</p>
            </div>
          </div>

          <Separator />

          {/* Analysis Data Recorded */}
          <div className="space-y-2">
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Datos Registrados Inmutablemente</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: 'Score IA', value: `${result.aiProbability}%` },
                { label: 'Modelo', value: `${result.modelAttribution} ${result.modelVersion}` },
                { label: 'Fase', value: `${result.phaseScore}%` },
                { label: 'Frecuencia', value: `${result.frequencyScore}%` },
                { label: 'Fatiga Timbre', value: `${result.timbreFatigueScore}%` },
                { label: 'Stems', value: result.stemVerdict },
              ].map((d) => (
                <div key={d.label} className="flex items-center justify-between p-2 rounded bg-muted/30">
                  <span className="text-muted-foreground">{d.label}</span>
                  <span className="font-medium text-foreground truncate ml-2">{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Verify Link */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white border-0 shadow-lg shadow-emerald-600/10"
              onClick={() => window.open(cert.verifyUrl, '_blank')}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Verificar Certificado
            </Button>
            <Button variant="outline" className="flex-1" onClick={copyHash}>
              <Copy className="mr-2 h-4 w-4" />
              Compartir Hash
            </Button>
          </div>
        </div>
      </motion.div>

      {/* How it works */}
      <Card>
        <CardContent className="p-5">
          <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
            ¿Cómo funciona el Certificado Blockchain?
          </p>
          <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
            <p>
              <strong className="text-foreground">1. Registro Inmutable:</strong> Cada análisis genera un hash SHA-256 que contiene los resultados completos, la fecha, y el archivo analizado. Este hash se registra en la cadena de bloques de Aegis Chain (L2), haciendo imposible su modificación posterior.
            </p>
            <p>
              <strong className="text-foreground">2. Sello de Origen:</strong> Si el resultado es "Audio Humano Real", el artista recibe un <strong className="text-emerald-500">Sello de Origen Humano</strong> que puede adjuntar a sus releases en distribuidoras como H6M Distributions.
            </p>
            <p>
              <strong className="text-foreground">3. Protección Legal:</strong> Si alguien intenta resubir o reclamar autoría de una canción verificada, el certificado blockchain sirve como evidencia forense con valor legal en disputas de derechos de autor.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
