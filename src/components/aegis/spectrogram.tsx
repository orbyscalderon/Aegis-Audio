'use client'

import { useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'

interface SpectrogramProps {
  data: number[][]
  className?: string
}

export function Spectrogram({ data, className = '' }: SpectrogramProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const isDrawingRef = useRef(false)

  const drawSpectrogram = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !data.length) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth
    const height = Math.min(400, Math.max(200, container.clientWidth * 0.4))
    
    canvas.width = width * window.devicePixelRatio
    canvas.height = height * window.devicePixelRatio
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)

    const timeSteps = data.length
    const freqBins = data[0]?.length || 64

    const cellWidth = width / timeSteps
    const cellHeight = height / freqBins

    // Clear
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, width, height)

    // Draw spectrogram
    for (let t = 0; t < timeSteps; t++) {
      for (let f = 0; f < freqBins; f++) {
        const value = data[t]?.[f] || 0
        
        // Custom colormap: dark -> deep blue -> teal -> green -> yellow -> orange -> red
        let r: number, g: number, b: number
        
        if (value < 0.2) {
          // Black to deep blue
          const v = value / 0.2
          r = Math.floor(0)
          g = Math.floor(0)
          b = Math.floor(40 * v)
        } else if (value < 0.35) {
          // Deep blue to teal
          const v = (value - 0.2) / 0.15
          r = Math.floor(0)
          g = Math.floor(100 * v)
          b = Math.floor(40 + 60 * v)
        } else if (value < 0.5) {
          // Teal to green
          const v = (value - 0.35) / 0.15
          r = Math.floor(0)
          g = Math.floor(100 + 155 * v)
          b = Math.floor(100 * (1 - v))
        } else if (value < 0.65) {
          // Green to yellow
          const v = (value - 0.5) / 0.15
          r = Math.floor(255 * v)
          g = Math.floor(255)
          b = Math.floor(0)
        } else if (value < 0.8) {
          // Yellow to orange
          const v = (value - 0.65) / 0.15
          r = Math.floor(255)
          g = Math.floor(255 * (1 - v * 0.5))
          b = Math.floor(0)
        } else {
          // Orange to red/white (hot spots = AI artifacts)
          const v = (value - 0.8) / 0.2
          r = Math.floor(255)
          g = Math.floor(128 * (1 - v) + 50 * v)
          b = Math.floor(50 * v)
          
          // Add glow for AI artifacts (high frequency zone)
          if (f / freqBins > 0.7) {
            ctx.shadowColor = 'rgba(255, 80, 80, 0.5)'
            ctx.shadowBlur = 4
          }
        }

        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`
        ctx.fillRect(t * cellWidth, (freqBins - 1 - f) * cellHeight, cellWidth + 0.5, cellHeight + 0.5)
        ctx.shadowColor = 'transparent'
        ctx.shadowBlur = 0
      }
    }

    // Draw frequency guide lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    
    // 16kHz line (top ~36% of freq)
    const freq16kY = height * (1 - 0.7)
    ctx.beginPath()
    ctx.moveTo(0, freq16kY)
    ctx.lineTo(width, freq16kY)
    ctx.stroke()
    ctx.setLineDash([])
    
    // Label for 16kHz cutoff zone
    ctx.fillStyle = 'rgba(255, 80, 80, 0.8)'
    ctx.font = '10px monospace'
    ctx.fillText('← Zona de Aliasing (>16kHz)', 8, freq16kY - 6)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.fillText('16kHz', width - 40, freq16kY - 6)
    
    // Draw anomaly highlights
    for (let t = 0; t < timeSteps; t++) {
      for (let f = Math.floor(freqBins * 0.7); f < freqBins; f++) {
        if (data[t]?.[f] > 0.75) {
          const x = t * cellWidth
          const y = (freqBins - 1 - f) * cellHeight
          ctx.strokeStyle = 'rgba(255, 80, 80, 0.4)'
          ctx.lineWidth = 1
          ctx.strokeRect(x, y, cellWidth + 0.5, cellHeight + 0.5)
        }
      }
    }

    // Time axis
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.font = '10px monospace'
    const durationLabels = ['0:00', '0:30', '1:00', '1:30', '2:00', '2:30', '3:00']
    durationLabels.forEach((label, i) => {
      const x = (i / (durationLabels.length - 1)) * width
      ctx.fillText(label, x, height - 4)
    })

    // Frequency axis
    const freqLabels = ['0Hz', '4kHz', '8kHz', '12kHz', '16kHz', '20kHz', '22kHz']
    freqLabels.forEach((label, i) => {
      const y = height - (i / (freqLabels.length - 1)) * height
      ctx.fillText(label, 2, y + 3)
    })

  }, [data])

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (!isDrawingRef.current) {
        isDrawingRef.current = true
        requestAnimationFrame(() => {
          drawSpectrogram()
          isDrawingRef.current = false
        })
      }
    })

    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    drawSpectrogram()

    return () => observer.disconnect()
  }, [drawSpectrogram])

  return (
    <div ref={containerRef} className={`w-full overflow-hidden rounded-xl border border-border/40 bg-[#0a0a0a] ${className}`}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/20 bg-muted/5">
        <span className="text-xs font-medium text-muted-foreground">Espectrograma Mel - Heatmap de Anomalías</span>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 rounded-full bg-blue-500" />
            Baja energía
          </div>
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 rounded-full bg-green-500" />
            Media
          </div>
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 rounded-full bg-yellow-500" />
            Alta
          </div>
          <div className="flex items-center gap-1">
            <div className="h-2 w-2 rounded-full bg-red-500" />
            AI Artifact
          </div>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        className="block w-full cursor-crosshair"
      />
    </div>
  )
}
