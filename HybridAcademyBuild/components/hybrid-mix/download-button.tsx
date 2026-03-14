"use client"

import { Button } from "@/components/ui/button"
import { Download, Check } from "lucide-react"
import { useCallback, useState, useEffect } from "react"

interface DownloadButtonProps {
  blob: Blob
  filename?: string
}

export function DownloadButton({
  blob,
  filename = "hybrid-mix.wav",
}: DownloadButtonProps) {
  const [downloaded, setDownloaded] = useState(false)
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob)
    setUrl(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [blob])

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const handleDownload = useCallback(() => {
    if (!url) return

    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setDownloaded(true)
    setTimeout(() => setDownloaded(false), 3000)
  }, [url, filename])

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-6">
      <div className="flex size-12 items-center justify-center rounded-full bg-primary/20">
        <Check className="size-6 text-primary" />
      </div>
      <div className="text-center">
        <p className="font-medium text-foreground">Mix Complete!</p>
        <p className="text-sm text-muted-foreground">
          {formatFileSize(blob.size)} WAV file
        </p>
      </div>
      <Button
        onClick={handleDownload}
        size="lg"
        variant="outline"
        className="w-full border-primary/50 text-primary hover:bg-primary hover:text-primary-foreground"
      >
        {downloaded ? (
          <>
            <Check className="mr-2 size-5" />
            Downloaded!
          </>
        ) : (
          <>
            <Download className="mr-2 size-5" />
            Download Mix
          </>
        )}
      </Button>
    </div>
  )
}
