"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  className?: string;
}

export function VoiceInput({ onTranscript, className }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognitionAPI =
      typeof window !== "undefined"
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        : null;

    if (SpeechRecognitionAPI) {
      setIsSupported(true);
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "ar-SA";

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results[0]?.[0]?.transcript;
        if (transcript) {
          onTranscript(transcript);
        }
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      recognitionRef.current?.abort();
    };
  }, [onTranscript]);

  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  }, [isListening]);

  if (!isSupported) {
    return (
      <div className="relative group">
        <button
          disabled
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center",
            "bg-white/[0.03] border border-white/[0.06] opacity-40 cursor-not-allowed",
            className
          )}
          aria-label="الإدخال الصوتي غير مدعوم"
        >
          <MicOff className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-lg bg-white/[0.08] border border-white/[0.1] text-[10px] text-muted-foreground whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          الصوت غير مدعوم في هذا المتصفح
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={toggleListening}
      className={cn(
        "relative w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200",
        "bg-white/[0.03] border border-white/[0.06]",
        isListening
          ? "border-red-400/40 bg-red-500/10"
          : "hover:bg-white/[0.06] hover:border-white/[0.1]",
        className
      )}
      aria-label={isListening ? "إيقاف التسجيل" : "بدء التسجيل"}
    >
      {isListening && (
        <span className="absolute inset-0 rounded-full animate-ping bg-red-500/20" />
      )}
      {isListening && (
        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500 pulse-dot" />
      )}
      <Mic
        className={cn(
          "w-3.5 h-3.5 relative z-10 transition-colors",
          isListening ? "text-red-400" : "text-muted-foreground"
        )}
      />
    </button>
  );
}
