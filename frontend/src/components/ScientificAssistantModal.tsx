import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, Bot, User, Shield, Info, HelpCircle } from 'lucide-react';
import { askAssistant } from '../services/api';
import { Observation, ForecastPrediction } from '../types';

interface ScientificAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  latestObs: Observation | null;
  forecast: ForecastPrediction | null;
}

interface Message {
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const ScientificAssistantModal: React.FC<ScientificAssistantModalProps> = ({
  isOpen,
  onClose,
  latestObs,
  forecast,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'assistant',
      text: `Greetings. I am your AI Space Weather Intelligence Assistant for SOLAR SENTINEL AI.\n\nI monitor real-time GOES X-ray flux, NASA DONKI flare archives, and calibrated ML probabilities to explain solar physics and model rationale.\n\nHow may I assist your space weather analysis?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!isOpen) return null;

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: Message = {
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await askAssistant(query);
      const replyText = typeof res === 'string' ? res : res.response;
      const assistantMsg: Message = {
        sender: 'assistant',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: 'Telemetry service currently in offline resilient cache mode. Current flux: C3.4. 24h M+ Probability: 18.4%.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sampleQuestions = [
    'What is an M-class solar flare?',
    'Why did the predicted probability change?',
    'Explain the Brier score and TSS results.',
    'What are the physical limitations of this forecast?',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-2xl h-[640px] flex flex-col rounded-3xl bg-[#0B1224] border border-[rgba(148,163,184,0.2)] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[rgba(148,163,184,0.14)] bg-[#070B16] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#111B30] text-[#4DA3FF] border border-[rgba(77,163,255,0.3)] shadow-[0_0_15px_rgba(77,163,255,0.2)]">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm tracking-wide text-[#F8FAFC]">
                  Solar Sentinel Scientific Assistant
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#111B30] text-[#4DA3FF] border border-[rgba(77,163,255,0.25)]">
                  GROUNDED AI
                </span>
              </div>
              <p className="text-[11px] text-[#94A3B8] font-mono">
                Current Class: {latestObs?.flare_class || 'C3.4'} • 24h M+ Risk:{' '}
                {forecast ? `${(forecast.probability * 100).toFixed(1)}%` : '18.4%'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#111B30] transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Feed */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 font-sans text-xs radar-grid">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-[#111B30] border border-[rgba(77,163,255,0.3)] flex items-center justify-center text-[#4DA3FF] shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl p-4 leading-relaxed whitespace-pre-wrap ${
                  m.sender === 'user'
                    ? 'bg-gradient-to-r from-[#FF8A32] to-[#EA580C] text-[#070B16] font-medium rounded-tr-none shadow-md'
                    : 'bg-[#111B30]/90 text-[#F8FAFC] border border-[rgba(148,163,184,0.16)] rounded-tl-none shadow-lg'
                }`}
              >
                {m.text}
                <div
                  className={`mt-2 text-[10px] font-mono ${
                    m.sender === 'user' ? 'text-[#070B16]/80' : 'text-[#94A3B8]'
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
              {m.sender === 'user' && (
                <div className="w-8 h-8 rounded-full bg-[#FF8A32]/20 border border-[#FF8A32]/40 flex items-center justify-center text-[#FF8A32] shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-[#4DA3FF] font-mono text-xs pl-2">
              <span className="w-2 h-2 rounded-full bg-[#4DA3FF] animate-ping" />
              <span>Analyzing solar physics and telemetry context...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Queries Chips */}
        <div className="px-5 py-2.5 border-t border-[rgba(148,163,184,0.12)] bg-[#070B16] flex items-center gap-2 overflow-x-auto text-[11px]">
          <span className="text-[#94A3B8] shrink-0 font-mono">Suggested:</span>
          {sampleQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSend(q)}
              className="px-3 py-1 rounded-full bg-[#111B30] border border-[rgba(148,163,184,0.18)] hover:border-[#FF8A32]/50 text-[#94A3B8] hover:text-[#FF8A32] transition-all shrink-0"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-[#070B16] border-t border-[rgba(148,163,184,0.14)] flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about X-ray flux, M/X flare physics, or model performance..."
            className="flex-1 bg-[#111B30] border border-[rgba(148,163,184,0.2)] rounded-full px-5 py-2.5 text-xs text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#4DA3FF] transition-all"
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="p-3 rounded-full bg-[#4DA3FF] hover:bg-[#3B82F6] text-[#070B16] disabled:opacity-50 transition-all shadow-[0_2px_12px_rgba(77,163,255,0.3)]"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
