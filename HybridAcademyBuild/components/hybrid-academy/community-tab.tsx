"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Upload, Play, Pause, Music2, User, Clock } from "lucide-react"

interface Track {
  id: string
  trackName: string
  artistName: string
  audioUrl: string
  uploadedAt: Date
}

const TRACKS_STORAGE_KEY = "hybrid-academy-community-tracks"

export function CommunityTab() {
  const [tracks, setTracks] = useState<Track[]>([])
  const [trackName, setTrackName] = useState("")
  const [artistName, setArtistName] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [playingId, setPlayingId] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load tracks from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(TRACKS_STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setTracks(
          parsed.map((t: Track) => ({
            ...t,
            uploadedAt: new Date(t.uploadedAt),
          }))
        )
      } catch {
        // Invalid data, ignore
      }
    }
  }, [])

  // Save tracks to localStorage when they change
  useEffect(() => {
    if (tracks.length > 0) {
      localStorage.setItem(TRACKS_STORAGE_KEY, JSON.stringify(tracks))
    }
  }, [tracks])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith("audio/")) {
      setSelectedFile(file)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !trackName.trim() || !artistName.trim()) return

    setIsUploading(true)

    // Create a blob URL for the audio file
    const audioUrl = URL.createObjectURL(selectedFile)

    const newTrack: Track = {
      id: Date.now().toString(),
      trackName: trackName.trim(),
      artistName: artistName.trim(),
      audioUrl,
      uploadedAt: new Date(),
    }

    setTracks((prev) => [newTrack, ...prev])
    setTrackName("")
    setArtistName("")
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
    setIsUploading(false)
  }

  const handlePlay = (track: Track) => {
    if (playingId === track.id) {
      audioRef.current?.pause()
      setPlayingId(null)
    } else {
      if (audioRef.current) {
        audioRef.current.pause()
      }
      audioRef.current = new Audio(track.audioUrl)
      audioRef.current.play()
      audioRef.current.onended = () => setPlayingId(null)
      setPlayingId(track.id)
    }
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return "Just now"
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Title Section */}
      <div className="text-center">
        <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Community
        </h1>
        <p className="mt-2 text-pretty text-muted-foreground">
          Share your tracks and discover music from fellow AI artists
        </p>
      </div>

      {/* Upload Section */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <Upload className="size-5 text-primary" />
          Share Your Track
        </h2>

        <div className="mt-4 flex flex-col gap-4">
          {/* File Upload */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`flex min-h-[100px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors ${
              selectedFile
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-muted/50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            {selectedFile ? (
              <div className="flex items-center gap-2 text-sm text-foreground">
                <Music2 className="size-5 text-primary" />
                <span>{selectedFile.name}</span>
              </div>
            ) : (
              <div className="text-center">
                <Music2 className="mx-auto size-8 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  Click to upload audio file
                </p>
              </div>
            )}
          </div>

          {/* Track Name */}
          <input
            type="text"
            value={trackName}
            onChange={(e) => setTrackName(e.target.value)}
            placeholder="Track name"
            className="rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />

          {/* Artist Name */}
          <input
            type="text"
            value={artistName}
            onChange={(e) => setArtistName(e.target.value)}
            placeholder="Artist name"
            className="rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />

          {/* Upload Button */}
          <Button
            onClick={handleUpload}
            disabled={
              !selectedFile || !trackName.trim() || !artistName.trim() || isUploading
            }
            className="w-full rounded-xl bg-gradient-to-r from-primary to-secondary py-6 text-base font-semibold"
          >
            {isUploading ? "Uploading..." : "Share Track"}
          </Button>
        </div>
      </div>

      {/* Track Feed */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Latest Tracks</h2>

        {tracks.length === 0 ? (
          <div className="rounded-xl border border-border bg-card/50 p-8 text-center">
            <Music2 className="mx-auto size-12 text-muted-foreground/30" />
            <p className="mt-3 text-sm text-muted-foreground">
              No tracks shared yet. Be the first to share your music!
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {tracks.map((track) => (
              <div
                key={track.id}
                className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/30"
              >
                {/* Play Button */}
                <button
                  onClick={() => handlePlay(track)}
                  className={`flex size-12 shrink-0 items-center justify-center rounded-full transition-colors ${
                    playingId === track.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary/10 text-primary hover:bg-primary/20"
                  }`}
                >
                  {playingId === track.id ? (
                    <Pause className="size-5" />
                  ) : (
                    <Play className="ml-0.5 size-5" />
                  )}
                </button>

                {/* Track Info */}
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-medium text-foreground">
                    {track.trackName}
                  </h3>
                  <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="size-3" />
                      {track.artistName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      {formatDate(track.uploadedAt)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
