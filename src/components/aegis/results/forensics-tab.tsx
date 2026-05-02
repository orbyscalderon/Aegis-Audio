'use client'

import { motion } from 'framer-motion'
import { Fingerprint, Cpu, MonitorSpeaker, ShieldCheck, Copy, ExternalLink } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import type { AnalysisResult } from '@/lib/store'

export function ForensicsTab({ result }: { result: AnalysisResult }) {
  const [copied, setCopied] = useState<string | null>(null)
  const fp = result.modelFingerprint

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="space-y-6">
      {/* Model Attribution */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-5 rounded-xl border bg-card`}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/20">
            <Fingerprint className="h-5 w-5 text-violet-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Huella del Modelo</p>
            <p className="text-xs text-muted-foreground">Identificación forense del generador</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-[10px] text-muted-foreground mb-1">Modelo</p>
            <p className="text-sm font-bold text-foreground">{result.modelAttribution}</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-[10px] text-muted-foreground mb-1">Versión</p>
            <p className="text-sm font-bold text-foreground">{result.modelVersion}</p>
          </div>
        </div>

        <div className="space-y-3">
          {[
            { label: 'Firma del Encoder', value: fp.encoderSignature, icon: Cpu },
            { label: 'Perfil del Decoder', value: fp.decoderProfile, icon: MonitorSpeaker },
            { label: 'Preset de Master', value: fp.masterPreset, icon: MonitorSpeaker },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              <item.icon className="h-4 w-4 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-muted-foreground">{item.label}</p>
                <p className="text-xs font-mono text-foreground truncate">{item.value}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 shrink-0"
                onClick={() => copyToClipboard(item.value, item.label)}
              >
                {copied === item.label ? (
                  <ShieldCheck className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3 text-muted-foreground" />
                )}
              </Button>
            </div>
          ))}
        </div>

        {/* Confidence */}
        <div className="mt-4 flex items-center justify-between p-3 rounded-lg bg-muted/30">
          <span className="text-xs font-medium text-muted-foreground">Confianza de Atribución</span>
          <span className={`text-sm font-bold ${
            fp.confidence > 80 ? 'text-emerald-500' : fp.confidence > 50 ? 'text-amber-500' : 'text-red-500'
          }`}>
            {fp.confidence}%
          </span>
        </div>

        <div className="mt-3 p-3 rounded-lg bg-muted/20">
          <p className="text-xs text-muted-foreground leading-relaxed">{fp.notes}</p>
        </div>
      </motion.div>

      {/* Version Tracking */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Fingerprint className="h-4 w-4 text-violet-500" />
            Base de Datos de Firmas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {[
              { model: 'Suno v3.5', sig: 'ENC-SUNO-4821', type: 'Flow Matching v2', status: 'Activo' },
              { model: 'Suno v3', sig: 'ENC-SUNO-3190', type: 'Diffusion Decoder', status: 'Descontinuado' },
              { model: 'Udio v1.5', sig: 'ENC-UDIO-7293', type: 'VAE+Flow', status: 'Activo' },
              { model: 'Udio v1.2', sig: 'ENC-UDIO-5104', type: 'VAE Decoder', status: 'Descontinuado' },
              { model: 'RVC v2', sig: 'ENC-RVC-2087', type: 'Voice Conversion', status: 'Activo' },
              { model: 'Diff-SVC', sig: 'ENC-DSVC-1543', type: 'SVC Diffusion', status: 'Activo' },
            ].map((entry) => (
              <div
                key={entry.sig}
                className={`flex items-center justify-between p-2.5 rounded-lg ${
                  fp.encoderSignature.startsWith(entry.sig.split('-').slice(0, 2).join('-'))
                    ? 'bg-violet-500/5 border border-violet-500/20'
                    : 'bg-muted/30'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${
                    entry.status === 'Activo' ? 'bg-emerald-500' : 'bg-muted-foreground/30'
                  }`} />
                  <span className="text-xs font-medium">{entry.model}</span>
                  <span className="text-[10px] text-muted-foreground font-mono">{entry.sig}</span>
                </div>
                <Badge variant="outline" className="text-[9px] px-1.5 py-0">
                  {entry.type}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
