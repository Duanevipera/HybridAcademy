"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Button } from "@/components/ui/button"
import {
  MessageCircle,
  Send,
  X,
  ChevronDown,
  Settings,
  Sparkles,
  Key,
  Check,
} from "lucide-react"

const API_KEY_STORAGE_KEY = "hybrid-mix-anthropic-api-key"

function getUIMessageText(
  msg: { parts?: Array<{ type: string; text?: string }> } | undefined
): string {
  if (!msg?.parts || !Array.isArray(msg.parts)) return ""
  return msg.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("")
}

export function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [apiKey, setApiKey] = useState("")
  const [tempApiKey, setTempApiKey] = useState("")
  const [input, setInput] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Load API key from localStorage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem(API_KEY_STORAGE_KEY)
    if (savedKey) {
      setApiKey(savedKey)
      setTempApiKey(savedKey)
    }
  }, [])

  // Create transport with API key in request body
  const transport = useMemo(() => {
    return new DefaultChatTransport({
      api: "/api/chat",
      prepareSendMessagesRequest: ({ id, messages }) => ({
        body: {
          messages,
          id,
          apiKey,
        },
      }),
    })
  }, [apiKey])

  const { messages, sendMessage, status, setMessages } = useChat({
    transport,
  })

  const isLoading = status === "streaming" || status === "submitted"

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSaveApiKey = () => {
    localStorage.setItem(API_KEY_STORAGE_KEY, tempApiKey)
    setApiKey(tempApiKey)
    setShowSettings(false)
  }

  const handleClearApiKey = () => {
    localStorage.removeItem(API_KEY_STORAGE_KEY)
    setApiKey("")
    setTempApiKey("")
    setMessages([])
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading || !apiKey) return
    sendMessage({ text: input })
    setInput("")
  }

  const suggestedPrompts = [
    "How do I mix vocals over a beat?",
    "Generate a Suno prompt for lo-fi hip hop",
    "Help me write a hook about chasing dreams",
    "What's a good EQ setting for vocals?",
  ]

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-50 flex size-14 items-center justify-center rounded-full bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95"
        aria-label="Open AI Assistant"
      >
        <MessageCircle className="size-6" />
      </button>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex h-[500px] w-[360px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:h-[550px] sm:w-[400px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-primary/10 to-secondary/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="size-5 text-primary" />
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              AI Assistant
            </h3>
            <p className="text-xs text-muted-foreground">Hybrid Academy</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Settings"
          >
            <Settings className="size-4" />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Minimize"
          >
            <ChevronDown className="size-4" />
          </button>
          <button
            onClick={() => {
              setIsOpen(false)
              setMessages([])
            }}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="border-b border-border bg-muted/50 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Key className="size-4" />
            Anthropic API Key
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Enter your API key to use the AI assistant. It&apos;s stored locally
            in your browser.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              type="password"
              value={tempApiKey}
              onChange={(e) => setTempApiKey(e.target.value)}
              placeholder="sk-ant-..."
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Button
              size="sm"
              onClick={handleSaveApiKey}
              disabled={!tempApiKey.trim()}
            >
              <Check className="size-4" />
            </Button>
          </div>
          {apiKey && (
            <button
              onClick={handleClearApiKey}
              className="mt-2 text-xs text-destructive hover:underline"
            >
              Clear saved key
            </button>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {!apiKey ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Key className="size-10 text-muted-foreground/50" />
            <p className="mt-3 text-sm font-medium text-foreground">
              API Key Required
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Click the settings icon above to add your Anthropic API key.
            </p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center">
            <Sparkles className="size-10 text-primary/50" />
            <p className="mt-3 text-sm font-medium text-foreground">
              How can I help you today?
            </p>
            <p className="mt-1 text-center text-xs text-muted-foreground">
              Ask about mixing, lyrics, Suno prompts, or music advice.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {suggestedPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => {
                    sendMessage({ text: prompt })
                  }}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  }`}
                >
                  <div className="whitespace-pre-wrap">
                    {getUIMessageText(message)}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && messages[messages.length - 1]?.role === "user" && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl bg-muted px-4 py-2.5">
                  <div className="flex gap-1">
                    <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                    <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                    <span className="size-2 animate-bounce rounded-full bg-muted-foreground" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-border bg-background p-3"
      >
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={apiKey ? "Ask about mixing, lyrics, Suno..." : "Add API key to start"}
            disabled={!apiKey || isLoading}
            className="flex-1 rounded-xl border border-border bg-muted px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || !apiKey || isLoading}
            className="shrink-0 rounded-xl"
          >
            <Send className="size-4" />
          </Button>
        </div>
      </form>
    </div>
  )
}
