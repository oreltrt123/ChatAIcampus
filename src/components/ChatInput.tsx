'use client';

import { useState, useRef, useCallback } from 'react';
import { Mic, AlignLeft, AlignJustify } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button"; // ✅ shadcn/ui button

interface Props {
  onSubmit?: (message: string, isLong: boolean) => void;
  placeholder?: string;
  isLoggedIn: boolean;
  initialMessage?: string;
  onMessageChange?: (msg: string) => void;
  isLong: boolean;
  onToggleLong: () => void;
  showPoliticalButtons?: boolean; // ✅ optional prop to hide buttons in Chat ID
}

const politicalQuestions = [
  "What happened in the Knesset this week?",
  "Who spoke the most in the Knesset recently?",
  "Which new laws were passed this week?",
  "Who influenced public opinion this week?",
  "Updates on Israeli government coalition changes?",
  "Recent political controversies in Israel?",
  "Weekly highlights of Israeli politics?"
];

export default function ChatInput({
  onSubmit,
  placeholder = 'Type your message...',
  isLoggedIn,
  initialMessage = '',
  onMessageChange,
  isLong,
  onToggleLong,
  showPoliticalButtons = true, // ✅ default to true
}: Props) {
  const [message, setMessage] = useState(initialMessage);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const router = useRouter();

  const debouncedSetMessage = useCallback(
    (newMsg: string) => {
      setMessage(newMsg);
      onMessageChange?.(newMsg);
    },
    [onMessageChange]
  );

  const startVoice = () => {
    const SpeechRecognition =
      (window as any).webkitSpeechRecognition ||
      (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'he-IL';
    recognition.onresult = (event) =>
      debouncedSetMessage(event.results[0][0].transcript);
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
    setIsListening(true);
    recognitionRef.current = recognition;
  };

  const stopVoice = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setIsListening(false);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!message.trim()) return;
    if (!isLoggedIn) {
      router.push('/auth/signin');
      return;
    }
    try {
      await onSubmit?.(message, isLong);
      setMessage('');
      onMessageChange?.('');
    } catch (error) {
      console.error('Chat submit error:', error);
      alert('Error creating chat. Please try again.');
    }
  };

  return (
    <div className="w-full max-w-2xl">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="relative w-full">
          {/* Textarea */}
          <textarea
            value={message}
            onChange={(e) => debouncedSetMessage(e.target.value)}
            placeholder={placeholder}
            className="flex-1 w-full p-4 pr-12 bg-background rounded-lg resize-none min-h-[160px] text-base focus:outline-none focus:ring-0"
          />

          {/* Long/Short toggle */}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onToggleLong}
            className="absolute bottom-3 left-2 flex items-center gap-1 text-xs shadow-none bg-white border border-white hover:border-gray-300"
          >
            {isLong ? <AlignJustify size={14} /> : <AlignLeft size={14} />}
            <span>{isLong ? 'Long' : 'Short'}</span>
          </Button>

          {/* Send button */}
          <Button
            type="submit"
            variant="secondary"
            size="icon"
            className="absolute top-2 right-2 h-8 w-8 shadow-none bg-white border border-white hover:border-gray-300 "
            disabled={!message.trim() || !isLoggedIn}
          >
            <img src="/sent.png" className='p-2' alt="Send" />
          </Button>

          {/* Mic button */}
          <Button
            variant="secondary"
            type="button"
            size="icon"
            onClick={isListening ? stopVoice : startVoice}
            className={`absolute top-2 right-11 h-8 w-8 shadow-none bg-white border border-white hover:border-gray-300 ${
              isListening ? 'bg-red-500 text-white hover:bg-red-600' : ''
            }`}
          >
            <Mic className='text-black' size={18} />
          </Button>
        </div>

        {/* ✅ Political question buttons - show only if prop allows */}
        {showPoliticalButtons && (
          <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
            {politicalQuestions.map((q, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                onClick={() => debouncedSetMessage(q)}
                className="flex-shrink-0 whitespace-nowrap shadow-sm border border-gray-300 bg-white hover:bg-gray-100"
              >
                <span className="font-sans font-light text-[13px]">{q}</span>
              </Button>
            ))}
          </div>
        )}

        {!isLoggedIn && (
          <p className="text-sm text-red-500">Log in to chat.</p>
        )}
      </form>
    </div>
  );
}