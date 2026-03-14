"use client"

import { useState, useCallback } from "react"

type AudioInput = File | Blob

interface UseAudioMixerReturn {
  mix: (vocalFile: AudioInput, beatFile: AudioInput) => Promise<Blob>
  progress: number
  isProcessing: boolean
  error: string | null
  reset: () => void
}

export function useAudioMixer(): UseAudioMixerReturn {
  const [progress, setProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reset = useCallback(() => {
    setProgress(0)
    setIsProcessing(false)
    setError(null)
  }, [])

  const decodeAudioFile = async (
    file: AudioInput,
    audioContext: AudioContext
  ): Promise<AudioBuffer> => {
    const arrayBuffer = await file.arrayBuffer()
    return audioContext.decodeAudioData(arrayBuffer)
  }

  const audioBufferToWav = (buffer: AudioBuffer): Blob => {
    const numChannels = buffer.numberOfChannels
    const sampleRate = buffer.sampleRate
    const format = 1 // PCM
    const bitDepth = 16

    const bytesPerSample = bitDepth / 8
    const blockAlign = numChannels * bytesPerSample

    const samples = buffer.length
    const dataSize = samples * blockAlign
    const headerSize = 44
    const totalSize = headerSize + dataSize

    const arrayBuffer = new ArrayBuffer(totalSize)
    const view = new DataView(arrayBuffer)

    // Write WAV header
    const writeString = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i))
      }
    }

    writeString(0, "RIFF")
    view.setUint32(4, totalSize - 8, true)
    writeString(8, "WAVE")
    writeString(12, "fmt ")
    view.setUint32(16, 16, true) // fmt chunk size
    view.setUint16(20, format, true)
    view.setUint16(22, numChannels, true)
    view.setUint32(24, sampleRate, true)
    view.setUint32(28, sampleRate * blockAlign, true)
    view.setUint16(32, blockAlign, true)
    view.setUint16(34, bitDepth, true)
    writeString(36, "data")
    view.setUint32(40, dataSize, true)

    // Interleave channels and write samples
    const channels: Float32Array[] = []
    for (let i = 0; i < numChannels; i++) {
      channels.push(buffer.getChannelData(i))
    }

    let offset = 44
    for (let i = 0; i < samples; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const sample = Math.max(-1, Math.min(1, channels[ch][i]))
        const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7fff
        view.setInt16(offset, intSample, true)
        offset += 2
      }
    }

    return new Blob([arrayBuffer], { type: "audio/wav" })
  }

  const mix = useCallback(
    async (vocalFile: AudioInput, beatFile: AudioInput): Promise<Blob> => {
      setIsProcessing(true)
      setError(null)
      setProgress(0)

      try {
        // Create audio context for decoding
        const audioContext = new AudioContext()

        setProgress(10)

        // Decode both audio files
        const [vocalBuffer, beatBuffer] = await Promise.all([
          decodeAudioFile(vocalFile, audioContext),
          decodeAudioFile(beatFile, audioContext),
        ])

        setProgress(30)

        // Use the longer duration and common sample rate
        const sampleRate = audioContext.sampleRate
        const duration = Math.max(vocalBuffer.duration, beatBuffer.duration)
        const length = Math.ceil(duration * sampleRate)
        const numberOfChannels = 2 // Stereo output

        // Create offline context for rendering
        const offlineContext = new OfflineAudioContext(
          numberOfChannels,
          length,
          sampleRate
        )

        setProgress(40)

        // Create and configure vocal source (full volume)
        const vocalSource = offlineContext.createBufferSource()
        vocalSource.buffer = vocalBuffer
        const vocalGain = offlineContext.createGain()
        vocalGain.gain.value = 1.0 // Full volume for vocals

        // Create and configure beat source (slightly lower)
        const beatSource = offlineContext.createBufferSource()
        beatSource.buffer = beatBuffer
        const beatGain = offlineContext.createGain()
        beatGain.gain.value = 0.75 // 75% volume for beat

        // Connect nodes
        vocalSource.connect(vocalGain)
        vocalGain.connect(offlineContext.destination)

        beatSource.connect(beatGain)
        beatGain.connect(offlineContext.destination)

        setProgress(50)

        // Start both sources
        vocalSource.start(0)
        beatSource.start(0)

        setProgress(60)

        // Render the mix
        const renderedBuffer = await offlineContext.startRendering()

        setProgress(80)

        // Convert to WAV
        const wavBlob = audioBufferToWav(renderedBuffer)

        setProgress(100)

        // Clean up
        await audioContext.close()

        return wavBlob
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to mix audio files"
        setError(errorMessage)
        throw new Error(errorMessage)
      } finally {
        setIsProcessing(false)
      }
    },
    []
  )

  return {
    mix,
    progress,
    isProcessing,
    error,
    reset,
  }
}
