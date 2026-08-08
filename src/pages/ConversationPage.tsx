import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Camera, Volume2, MessageSquare, Send, Sparkles, User, UserCheck } from 'lucide-react';
import { CameraFeed } from '../components/camera/CameraFeed';
import { speechService } from '../services/speechService';
import { DetectedSign, UserPreferences } from '../types';

interface ConversationPageProps {
  preferences: UserPreferences;
}

interface ChatMessage {
  id: string;
  sender: 'signer' | 'speaker';
  text: string;
  timestamp: string;
}

export const ConversationPage: React.FC<ConversationPageProps> = ({ preferences }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'signer',
      text: 'Hello, how can I help you today?',
      timestamp: '4:30 PM',
    },
    {
      id: 'm2',
      sender: 'speaker',
      text: 'I am looking for the nearest medical center.',
      timestamp: '4:31 PM',
    },
  ]);

  const [isMicActive, setIsMicActive] = useState(false);
  const [speakerTranscript, setSpeakerTranscript] = useState('');
  const [signingDraft, setSigningDraft] = useState('');
  const [showCamera, setShowCamera] = useState(true);

  // Handle Speech-to-Text Microphone Input
  const toggleMicrophone = () => {
    if (isMicActive) {
      speechService.stopListening();
      setIsMicActive(false);
    } else {
      setIsMicActive(true);
      speechService.startListening(
        (transcript, isFinal) => {
          setSpeakerTranscript(transcript);
          if (isFinal && transcript.trim()) {
            addMessage('speaker', transcript);
            setSpeakerTranscript('');
          }
        },
        (err) => {
          console.error('STT Error:', err);
          setIsMicActive(false);
        }
      );
    }
  };

  const addMessage = (sender: 'signer' | 'speaker', text: string) => {
    const newMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      sender,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, newMsg]);

    if (sender === 'signer') {
      speechService.speak(text);
    }
  };

  const handleSignRecognized = (sign: DetectedSign) => {
    setSigningDraft((prev) => (prev ? prev + ' ' + sign.name : sign.name));
  };

  const handleSendSigningMessage = () => {
    if (!signingDraft.trim()) return;
    addMessage('signer', signingDraft);
    setSigningDraft('');
  };

  const handleQuickPreset = (presetText: string) => {
    addMessage('signer', presetText);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Two-Way Conversation Mode
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time split communicator allowing Deaf signing users and hearing speaking users to chat seamlessly.
          </p>
        </div>
      </div>

      {/* Main Split Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Signing User Controls & Camera (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-brand-400 animate-pulse" />
                <h3 className="font-bold text-sm text-white">Signing User (Camera Sign AI)</h3>
              </div>
              <button
                onClick={() => setShowCamera(!showCamera)}
                className="text-xs px-3 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              >
                {showCamera ? 'Hide Camera' : 'Show Camera'}
              </button>
            </div>

            {showCamera && (
              <div className="mb-4">
                <CameraFeed
                  onSignRecognized={handleSignRecognized}
                  language={preferences.selectedLanguage}
                  isHighContrast={preferences.highContrast}
                />
              </div>
            )}

            {/* Signing Draft Input */}
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Constructed Sign Message:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={signingDraft}
                  onChange={(e) => setSigningDraft(e.target.value)}
                  placeholder="Detected signs build here or type..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-brand-500"
                />
                <button
                  onClick={handleSendSigningMessage}
                  disabled={!signingDraft.trim()}
                  className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>

              {/* Quick Reply Presets */}
              <div className="flex flex-wrap gap-2 pt-2">
                {['Where is the nearest hospital?', 'I need some water.', 'Thank you so much!', 'Please repeat.'].map(
                  (preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuickPreset(preset)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-brand-300 border border-slate-700/80 transition-colors"
                    >
                      + &quot;{preset}&quot;
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Conversation Chat & Speaking User Mic (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col h-[580px] justify-between">
            {/* Top Bar: Speaking User Mic Trigger */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-sm text-white">Speaking User (Microphone STT)</h3>
              </div>

              <button
                onClick={toggleMicrophone}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
                  isMicActive
                    ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {isMicActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isMicActive ? 'Listening... (Click to Stop)' : 'Start Microphone'}</span>
              </button>
            </div>

            {/* Live Interim Transcript */}
            {isMicActive && (
              <div className="my-2 p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 animate-pulse">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Live Speech Transcript: {speakerTranscript || 'Listening for speech...'}</span>
              </div>
            )}

            {/* Chat Messages Stream */}
            <div className="flex-1 overflow-y-auto space-y-4 p-2 my-2 custom-scrollbar">
              {messages.map((msg) => {
                const isSigner = msg.sender === 'signer';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isSigner ? 'items-start' : 'items-end'}`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-1 px-1">
                      <span>{isSigner ? 'Signing User (Hand Gesture)' : 'Speaking User (Voice)'}</span>
                      <span>•</span>
                      <span>{msg.timestamp}</span>
                    </div>

                    <div
                      className={`max-w-[85%] p-3.5 rounded-2xl text-sm font-medium leading-relaxed shadow-lg ${
                        isSigner
                          ? 'bg-gradient-to-r from-brand-900/90 to-slate-800 border border-brand-500/40 text-white rounded-tl-none'
                          : 'bg-gradient-to-r from-emerald-900/90 to-slate-800 border border-emerald-500/40 text-white rounded-tr-none'
                      }`}
                    >
                      <p>{msg.text}</p>
                      {isSigner && (
                        <button
                          onClick={() => speechService.speak(msg.text)}
                          className="mt-2 text-[11px] text-brand-300 hover:text-white flex items-center gap-1 font-semibold"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Replay Audio</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Speaking Manual Type Fallback */}
            <div className="pt-3 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                placeholder="Or type speaking user message..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    addMessage('speaker', e.currentTarget.value);
                    e.currentTarget.value = '';
                  }
                }}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
