"use client"

import { useState, useCallback } from "react"
import { AudioUploadZone } from "@/components/hybrid-mix/audio-upload-zone"
import { MixButton } from "@/components/hybrid-mix/mix-button"
import { DownloadButton } from "@/components/hybrid-mix/download-button"
import { MixingProgress } from "@/components/hybrid-mix/mixing-progress"
import { ChatAssistant } from "@/components/hybrid-mix/chat-assistant"
import { useAudioMixer } from "@/hooks/use-audio-mixer"

export default function HybridMixPage() {
  const [vocalFile, setVocalFile] = useState<File | null>(null)
  const [beatFile, setBeatFile] = useState<File | null>(null)
  const [mixedAudio, setMixedAudio] = useState<Blob | null>(null)
  
  const { mix, progress, isProcessing, error, reset } = useAudioMixer()

  const canMix = vocalFile && beatFile && !isProcessing

  const handleMix = useCallback(async () => {
    if (!vocalFile || !beatFile) return

    try {
      setMixedAudio(null)
      const result = await mix(vocalFile, beatFile)
      setMixedAudio(result)
    } catch {
      // Error is already handled in the hook
    }
  }, [vocalFile, beatFile, mix])

  const handleReset = useCallback(() => {
    setVocalFile(null)
    setBeatFile(null)
    setMixedAudio(null)
    reset()
  }, [reset])

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-lg items-center justify-center px-4">
          <span className="text-sm font-medium tracking-[0.2em] text-muted-foreground">
            HYBRID ACADEMY
          </span>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-lg px-4 py-8">
        <div className="flex flex-col gap-8">
          {/* Title Section */}
          <div className="text-center">
            <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Hybrid Mix
            </h1>
            <p className="mt-2 text-pretty text-muted-foreground">
              Upload your vocal and beat tracks to create your perfect mix
            </p>
          </div>

          {/* Upload Zones */}
          <div className="flex flex-col gap-4">
            <AudioUploadZone
              type="vocal"
              file={vocalFile}
              onFileSelect={setVocalFile}
              disabled={isProcessing}
            />
            <AudioUploadZone
              type="beat"
              file={beatFile}
              onFileSelect={setBeatFile}
              disabled={isProcessing}
            />
          </div>

          {/* Mix Button */}
          <MixButton
            onClick={handleMix}
            disabled={!canMix}
            isProcessing={isProcessing}
          />

          {/* Progress Indicator */}
          {isProcessing && <MixingProgress progress={progress} />}

          {/* Error Message */}
          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-center">
              <p className="text-sm text-destructive">{error}</p>
              <button
                onClick={handleReset}
                className="mt-2 text-sm text-muted-foreground underline hover:text-foreground"
              >
                Try again
              </button>
            </div>
          )}

          {/* Download Button */}
          {mixedAudio && !isProcessing && (
            <DownloadButton blob={mixedAudio} filename="hybrid-mix.wav" />
          )}

          {/* Reset Button */}
          {mixedAudio && !isProcessing && (
            <button
              onClick={handleReset}
              className="text-sm text-muted-foreground underline hover:text-foreground"
            >
              Mix another track
            </button>
          )}

          {/* Info Section */}
          <div className="mt-4 rounded-xl border border-border bg-card/50 p-4">
            <h2 className="text-sm font-medium text-foreground">
              How it works
            </h2>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  Upload your vocal track (blue zone) - this will be at full
                  volume
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-secondary" />
                <span>
                  Upload your beat track (orange zone) - this plays at 75%
                  volume
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  Click &quot;Mix My Track&quot; to combine them into a single
                  WAV file
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border/50 py-6">
        <div className="mx-auto max-w-lg px-4 text-center">
          <p className="text-xs text-muted-foreground">
            Powered by Web Audio API
          </p>
        </div>
      </footer>

      {/* AI Chat Assistant */}
      <ChatAssistant />
    </main>
  )
}
