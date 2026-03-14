"use client"

import { Progress } from "@/components/ui/progress"
import { Disc3 } from "lucide-react"

interface MixingProgressProps {
  progress: number
}

export function MixingProgress({ progress }: MixingProgressProps) {
  const getStatusText = () => {
    if (progress < 30) return "Decoding audio files..."
    if (progress < 50) return "Preparing mix..."
    if (progress < 80) return "Rendering audio..."
    if (progress < 100) return "Finalizing..."
    return "Complete!"
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-6">
      <div className="flex size-12 items-center justify-center rounded-full bg-primary/20">
        <Disc3 className="size-6 animate-spin text-primary" />
      </div>
      <div className="w-full space-y-2">
        <div className="text-center text-xs font-medium uppercase tracking-wider text-primary">
          Mixing Audio
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{getStatusText()}</span>
          <span className="font-medium text-foreground">{progress}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>
    </div>
  )
}
