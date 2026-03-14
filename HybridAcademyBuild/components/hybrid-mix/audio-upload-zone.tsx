"use client"

import { useCallback, useState, useRef } from "react"
import { cn } from "@/lib/utils"
import { Mic, Music, Upload, X, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

interface AudioUploadZoneProps {
  type: "vocal" | "beat"
  file: File | null
  onFileSelect: (file: File | null) => void
  disabled?: boolean
}

const ACCEPTED_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/ogg",
  "audio/m4a",
  "audio/x-m4a",
  "audio/aac",
]

export function AudioUploadZone({
  type,
  file,
  onFileSelect,
  disabled = false,
}: AudioUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const isVocal = type === "vocal"
  const Icon = isVocal ? Mic : Music

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      if (disabled) return

      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile && ACCEPTED_TYPES.includes(droppedFile.type)) {
        onFileSelect(droppedFile)
      }
    },
    [disabled, onFileSelect]
  )

  const handleClick = useCallback(() => {
    if (!disabled) {
      inputRef.current?.click()
    }
  }, [disabled])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0]
      if (selectedFile) {
        onFileSelect(selectedFile)
      }
    },
    [onFileSelect]
  )

  const handleRemove = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      onFileSelect(null)
      if (inputRef.current) {
        inputRef.current.value = ""
      }
    },
    [onFileSelect]
  )

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={`Upload ${type} track`}
      className={cn(
        "relative flex min-h-[160px] cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-6 transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        isVocal
          ? "border-primary/40 hover:border-primary focus-visible:ring-primary"
          : "border-secondary/40 hover:border-secondary focus-visible:ring-secondary",
        isDragging &&
          (isVocal
            ? "border-primary bg-primary/10"
            : "border-secondary bg-secondary/10"),
        file &&
          (isVocal
            ? "border-primary bg-primary/5"
            : "border-secondary bg-secondary/5"),
        disabled && "pointer-events-none opacity-50"
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          handleClick()
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".mp3,.wav,.ogg,.m4a,.aac,audio/*"
        className="hidden"
        onChange={handleFileChange}
        disabled={disabled}
        aria-hidden="true"
      />

      {file ? (
        <>
          <div
            className={cn(
              "flex size-14 items-center justify-center rounded-full",
              isVocal ? "bg-primary/20" : "bg-secondary/20"
            )}
          >
            <Check
              className={cn(
                "size-7",
                isVocal ? "text-primary" : "text-secondary"
              )}
            />
          </div>
          <div className="text-center">
            <p className="font-medium text-foreground">{file.name}</p>
            <p className="text-sm text-muted-foreground">
              {formatFileSize(file.size)}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-destructive"
            onClick={handleRemove}
            aria-label={`Remove ${type} track`}
          >
            <X className="mr-1 size-4" />
            Remove
          </Button>
        </>
      ) : (
        <>
          <div
            className={cn(
              "flex size-14 items-center justify-center rounded-full",
              isVocal ? "bg-primary/20" : "bg-secondary/20"
            )}
          >
            <Icon
              className={cn(
                "size-7",
                isVocal ? "text-primary" : "text-secondary"
              )}
            />
          </div>
          <div className="text-center">
            <p className="font-medium text-foreground">
              {isVocal ? "Upload Vocal Track" : "Upload Beat Track"}
            </p>
            <p className="text-sm text-muted-foreground">
              Drag & drop or click to browse
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              MP3, WAV, OGG, M4A
            </p>
          </div>
          <Upload
            className={cn(
              "size-5",
              isVocal ? "text-primary/60" : "text-secondary/60"
            )}
          />
        </>
      )}
    </div>
  )
}
