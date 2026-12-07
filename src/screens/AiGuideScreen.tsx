import React, { useEffect, useRef, useState } from 'react';
import { Briefcase, Clover, Hand, Lightbulb, RotateCcw, Send } from 'lucide-react';
import type { AppLanguage, ChatMessage } from '../types/numerisync';
import type { UiStrings } from '../utils/i18n';
import { generateAiGuideResponse, type AiGuideContext } from '../utils/aiGuide';
import { getFirstName } from '../utils/numerology';
import { CosmicAiOrb } from '../components/CosmicArtwork';

interface AiGuideScreenProps {
  context: AiGuideContext;
  language: AppLanguage;
  strings: UiStrings;
  messages: ChatMessage[];
  onUpdateMessages: (messages: ChatMessage[]) => void;
}

function renderFormattedLines(text: string) {
  return text.split('\n').map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-1.5" />;

    const parts = line.split(/(\*\*[^*]+\*\*|_[^_]+_)/g);
    return (
      <p key={i} className="leading-relaxed">
        {parts.map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={j} className="font-semibold text-[#fae0a8]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('_') && part.endsWith('_')) {
            return (
              <em key={j} className="italic text-[#dfd5e9]">
                {part.slice(1, -1)}
              </em>
            );
          }
          return <React.Fragment key={j}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

export const AiGuideScreen: React.FC<AiGuideScreenProps> = ({
  context,
  language,
  strings,
  messages,
  onUpdateMessages,
}) => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const firstName = getFirstName(context.profile.name);
  const isHi = language === 'Hindi';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const starterPrompts = isHi
    ? [
        {
          text: 'मेरा जीवन पथ अंक क्या दर्शाता है?',
          icon: <Lightbulb className="h-4 w-4 text-[#e6b873]" />,
        },
        {
          text: 'क्या मुझे करियर में सफलता मिलेगी?',
          icon: <Briefcase className="h-4 w-4 text-[#e6b873]" />,
        },
        {
          text: 'मेरे शुभ अंक क्या हैं?',
          icon: <Clover className="h-4 w-4 text-[#e6b873]" />,
        },
        ...(context.latestPalm
          ? [
              {
                text: 'मेरा हस्तरेखा स्कैन क्या कहता है?',
                icon: <Hand className="h-4 w-4 text-[#e6b873]" />,
              },
            ]
          : []),
      ]
    : [
        {
          text: 'What does my life path number mean?',
          icon: <Lightbulb className="h-4 w-4 text-[#e6b873]" />,
        },
        {
          text: 'Will I find success in my career?',
          icon: <Briefcase className="h-4 w-4 text-[#e6b873]" />,
        },
        {
          text: 'What are my lucky numbers?',
          icon: <Clover className="h-4 w-4 text-[#e6b873]" />,
        },
        ...(context.latestPalm
          ? [
              {
                text: 'Interpret my latest palm scan',
                icon: <Hand className="h-4 w-4 text-[#e6b873]" />,
              },
            ]
          : []),
      ];

  const handleSend = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextWithUser = [...messages, userMsg];
    onUpdateMessages(nextWithUser);
    setInput('');
    setIsTyping(true);

    window.setTimeout(() => {
      const reply = generateAiGuideResponse(trimmed, { ...context, lang: language });
      const aiMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: reply.content,
        createdAt: new Date().toISOString(),
        suggestedFollowUps: reply.suggestedFollowUps,
      };
      onUpdateMessages([...nextWithUser, aiMsg]);
      setIsTyping(false);
    }, 520);
  };

  return (
    <div className="flex h-full min-h-[540px] flex-col justify-between gap-3 pt-1">
      <div className="space-y-4">
        {/* Welcome Cosmic AI Card */}
        <div className="flex items-start gap-3">
          <CosmicAiOrb size="md" />
          <div className="cosmic-card flex-1 rounded-2xl rounded-tl-md px-4 py-3">
            <p className="text-[13.5px] font-medium leading-relaxed text-[#faf3e6]">
              {strings.hello} {firstName}! <span className="inline-block">👋</span>
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#ccc3d4]">
              {strings.aiWelcomeSuffix}
            </p>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => onUpdateMessages([])}
              title="Reset conversation"
              className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e6b873]/25 bg-[#151228] text-[#bfb6c9] hover:text-[#e6b873]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Starter Suggestions */}
        {messages.length === 0 && (
          <div className="space-y-2.5 pt-1">
            {starterPrompts.map((p) => (
              <button
                key={p.text}
                type="button"
                onClick={() => handleSend(p.text)}
                className="cosmic-card flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition hover:border-[#e6b873]/55 hover:bg-[#1a1532]/90"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#e6b873]/25 bg-[#17132c]">
                  {p.icon}
                </div>
                <span className="text-[12.5px] font-medium text-[#eee6d8]">{p.text}</span>
              </button>
            ))}
          </div>
        )}

        {/* Chat Messages */}
        {messages.length > 0 && (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs ${
                    msg.role === 'user'
                      ? 'rounded-br-sm border border-[#e6b873]/50 bg-[#e6b873]/18 text-[#faf3e6]'
                      : 'cosmic-card rounded-tl-sm text-[#dbd2e3]'
                  }`}
                >
                  {renderFormattedLines(msg.content)}
                </div>

                {msg.role === 'assistant' && msg.suggestedFollowUps && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.suggestedFollowUps.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleSend(q)}
                        className="rounded-full border border-[#e6b873]/25 bg-[#141026]/85 px-2.5 py-1 text-[10.5px] text-[#e6b873] transition hover:border-[#e6b873]/60"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="cosmic-card inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs text-[#e6b873]">
                <span className="h-2 w-2 animate-ping rounded-full bg-[#e6b873]" />
                <span>{strings.aligningChart}</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Bottom Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="sticky bottom-0 mt-2 flex items-center gap-2 rounded-full border border-[#e6b873]/30 bg-[#100d1f]/95 p-1.5 pl-4 backdrop-blur-md"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={strings.askQuestionPlaceholder}
          className="min-w-0 flex-1 bg-transparent text-xs text-[#faf4ea] placeholder-[#8e859e] outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || isTyping}
          aria-label="Send message"
          className="gold-cta-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full disabled:opacity-45"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
