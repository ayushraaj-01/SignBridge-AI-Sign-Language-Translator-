import React, { useState } from 'react';
import { Mic, MicOff, Volume2, Send, UserCheck } from 'lucide-react';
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
  const [speakerDraft, setSpeakerDraft] = useState('');
  const [showCamera, setShowCamera] = useState(true);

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

  const handleSendSpeakerMessage = () => {
    if (!speakerDraft.trim()) return;
    addMessage('speaker', speakerDraft);
    setSpeakerDraft('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[var(--border)]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text)]">
            Two-Way Conversation
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Split workspace for real-time communication between a signer and a spoken-language user.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Signing User */}
        <div className="lg:col-span-6">
          <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)]" />
                <h2 className="font-bold text-sm text-[var(--text)]">
                  Signing User ({preferences.selectedLanguage})
                </h2>
              </div>
              <button
                onClick={() => setShowCamera(!showCamera)}
                className="text-xs px-3 py-1 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
              >
                {showCamera ? 'Hide Camera' : 'Show Camera'}
              </button>
            </div>

            {showCamera && (
              <CameraFeed
                onSignRecognized={handleSignRecognized}
                language={preferences.selectedLanguage}
                isHighContrast={preferences.highContrast}
              />
            )}

            <div className="space-y-2.5">
              <label
                htmlFor="signing-draft"
                className="text-xs font-semibold text-[var(--text-secondary)] block"
              >
                Message from signs
              </label>
              <div className="flex gap-2">
                <input
                  id="signing-draft"
                  type="text"
                  value={signingDraft}
                  onChange={(e) => setSigningDraft(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendSigningMessage()}
                  placeholder="Detected signs appear here, or type..."
                  className="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
                />
                <button
                  onClick={handleSendSigningMessage}
                  disabled={!signingDraft.trim()}
                  className="btn-primary px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-45 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  'Where is the nearest hospital?',
                  'I need some water.',
                  'Thank you so much.',
                  'Please repeat that.',
                ].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => addMessage('signer', preset)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] text-xs text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Speaking User & Transcript */}
        <div className="lg:col-span-6">
          <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-sm flex flex-col min-h-[460px] lg:h-[600px] justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[var(--success)]" />
                <h2 className="font-bold text-sm text-[var(--text)]">
                  Speaking User (Microphone)
                </h2>
              </div>

              <button
                onClick={toggleMicrophone}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isMicActive
                    ? 'bg-[var(--danger)] text-white'
                    : 'bg-[var(--success)] text-white hover:opacity-90'
                }`}
              >
                {isMicActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{isMicActive ? 'Stop Mic' : 'Start Mic'}</span>
              </button>
            </div>

            {isMicActive && (
              <div className="my-2 px-3 py-2 rounded-lg bg-[var(--success-soft)] border border-[var(--success-border)] text-[var(--success)] text-xs font-medium">
                Listening: {speakerTranscript || 'Speak now...'}
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-3 py-3 pr-1 custom-scrollbar">
              {messages.map((msg) => {
                const isSigner = msg.sender === 'signer';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isSigner ? 'items-start' : 'items-end'}`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] mb-1 px-1">
                      <span>{isSigner ? 'Signing' : 'Speaking'}</span>
                      <span>·</span>
                      <span className="tabular-nums">{msg.timestamp}</span>
                    </div>

                    <div
                      className={`max-w-[85%] px-4 py-2.5 rounded-xl text-sm leading-relaxed border ${
                        isSigner
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--text)] rounded-tl-xs'
                          : 'bg-[var(--surface-2)] border-[var(--border)] text-[var(--text)] rounded-tr-xs'
                      }`}
                    >
                      <p>{msg.text}</p>
                      {isSigner && (
                        <button
                          onClick={() => speechService.speak(msg.text)}
                          className="mt-1.5 text-xs text-[var(--accent-text)] hover:underline inline-flex items-center gap-1 font-medium"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Replay</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[var(--border)] flex gap-2">
              <input
                type="text"
                value={speakerDraft}
                onChange={(e) => setSpeakerDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendSpeakerMessage()}
                placeholder="Type a spoken reply..."
                className="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                onClick={handleSendSpeakerMessage}
                disabled={!speakerDraft.trim()}
                className="px-4 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border)] disabled:opacity-45 text-[var(--text)] font-semibold text-xs transition-colors"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
