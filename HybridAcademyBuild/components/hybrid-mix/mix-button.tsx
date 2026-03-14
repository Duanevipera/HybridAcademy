"use client"

import { Button } from "@/components/ui/button"
import { Disc3 } from "lucide-react"
import { cn } from "@/lib/utils"

interface MixButtonProps {
  onClick: () => void
  disabled?: boolean
  isProcessing?: boolean
}

export function MixButton({
  onClick,
  disabled = false,
  isProcessing = false,
}: MixButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled || isProcessing}
      size="lg"
      className={cn(
        "relative h-14 w-full overflow-hidden text-lg font-semibold",
        "bg-gradient-to-r from-primary via-primary to-secondary",
        "text-primary-foreground",
        "hover:shadow-lg hover:shadow-primary/25",
        "transition-all duration-300",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        isProcessing && "animate-pulse"
      )}
    >
      <Disc3
        className={cn("mr-2 size-5", isProcessing && "animate-spin")}
      />
      {isProcessing ? "Mixing..." : "Mix My Track"}
    </Button>
  )
}
