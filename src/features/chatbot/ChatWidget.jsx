import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Croissant,
  MapPin,
  MessageCircle,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { logoJempol } from '../../assets';
import ChatMessageContent from './ChatMessageContent';
import { useChat } from './useChat';
import { sendChatMessage } from './chatService';
import { formatRupiah } from '../../utils/format';
import { cn } from '@/lib/utils';

const MAX_MESSAGE_LENGTH = 500;

const FEATURED_SUGGESTION = {
  title: 'Bantu saya memilih roti yang cocok',
  subtitle:
    'Ceritakan selera atau acara kamu, saya bantu pilihkan roti Jempol Bakery yang pas.',
  prompt: 'Bantu saya memilih roti yang cocok untuk kebutuhan saya.',
};

const QUICK_SUGGESTIONS = [
  {
    icon: Sparkles,
    label: 'Rekomendasi roti manis yang paling favorit?',
    prompt: 'Rekomendasi roti manis yang paling favorit di Jempol Bakery apa saja?',
  },
  {
    icon: Croissant,
    label: 'Ada pilihan roti asin atau gurih beserta harganya?',
    prompt: 'Roti asin atau gurih yang tersedia apa saja dan berapa harganya?',
  },
  {
    icon: MapPin,
    label: 'Lokasi cabang, mobil keliling, dan jam buka toko?',
    prompt: 'Di mana lokasi cabang, mobil keliling, dan jam buka Jempol Bakery?',
  },
];

function getWitaTimeLabel() {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Makassar',
  });
}

/**
 * Widget Asisten Jempol dengan layar sambutan saran pertanyaan di awal percakapan.
 */
export default function ChatWidget() {
  const { isOpen, toggleChat, closeChat } = useChat();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionTime] = useState(() => getWitaTimeLabel());
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const hasConversation = messages.length > 0 || isTyping;

  useEffect(() => {
    if (!isOpen) return;
    if (hasConversation) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    inputRef.current?.focus();
  }, [isOpen, hasConversation, messages, isTyping]);

  const trimmed = inputValue.trim();
  const isOverLimit = inputValue.length > MAX_MESSAGE_LENGTH;
  const canSend = Boolean(trimmed) && !isTyping && !isOverLimit;

  const submitPrompt = async (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || isTyping || text.length > MAX_MESSAGE_LENGTH) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await sendChatMessage(text);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: response.reply,
          recommendations: response.recommendations || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-error-${Date.now()}`,
          sender: 'bot',
          isError: true,
          text:
            err?.message ||
            'Maaf, Asisten Jempol sedang mengalami gangguan. Silakan hubungi kami lewat Instagram @jempolbakery.smd atau WhatsApp 082323625549.',
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!canSend) return;
    submitPrompt(trimmed);
  };

  const handleResetChat = () => {
    if (isTyping) return;
    setMessages([]);
    setInputValue('');
    inputRef.current?.focus();
  };

  return (
    <>
      {isOpen && (
        <aside
          className="fixed bottom-[84px] left-4 right-4 z-50 flex max-h-[min(78dvh,calc(100dvh-104px))] flex-col overflow-hidden rounded-modal border-[1.5px] border-cream-border bg-cream-card shadow-float sm:bottom-[92px] sm:left-auto sm:right-6 sm:max-h-[min(600px,calc(100dvh-116px))] sm:w-[400px] sm:max-w-[calc(100vw-32px)]"
          aria-label="Asisten Jempol"
        >
          <div className="flex items-center justify-between border-b border-cream-border bg-cream-card px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2.5">
              <img
                src={logoJempol}
                alt=""
                className="h-7 w-7 shrink-0 object-contain"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-[16px] font-extrabold leading-tight text-brown-darker">
                  Asisten Jempol
                </h2>
                {hasConversation && (
                  <p className="text-[12px] text-brown-medium">
                    Seputar produk &amp; toko
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1">
              {hasConversation && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  disabled={isTyping}
                  title="Mulai percakapan baru"
                  aria-label="Mulai percakapan baru"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[9px] border-0 bg-transparent text-brown-medium transition-colors hover:bg-honey-pale hover:text-brown-darker disabled:opacity-40 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4 stroke-[2.1]" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[9px] border-0 bg-transparent text-brown-dark transition-colors hover:bg-honey-pale cursor-pointer"
                onClick={closeChat}
                aria-label="Tutup Asisten Jempol"
              >
                <ChevronDown className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex min-h-[200px] flex-1 flex-col overflow-y-auto bg-cream px-4 py-3.5 sm:min-h-[240px] sm:px-5">
            {!hasConversation ? (
              <div className="my-auto flex flex-col gap-3 py-1">
                <div className="flex flex-col items-center gap-2.5 text-center">
                  <img
                    src={logoJempol}
                    alt="Jempol Bakery"
                    className="h-12 w-12 object-contain"
                  />
                  <h3 className="max-w-[280px] text-[19px] font-extrabold leading-[1.25] tracking-[-0.015em] text-brown-darker sm:text-[21px]">
                    Bagaimana saya bisa membantu Anda hari ini?
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => submitPrompt(FEATURED_SUGGESTION.prompt)}
                  className="flex w-full items-start gap-3 rounded-[14px] border border-honey-border/60 bg-honey p-3 text-left text-brown-darker shadow-card-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-honey-hover hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brown-dark cursor-pointer sm:p-3.5"
                >
                  <ArrowUpRight
                    className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.3]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14.5px] font-extrabold leading-[1.3]">
                      {FEATURED_SUGGESTION.title}
                    </div>
                    <p className="mt-0.5 text-[13px] font-medium leading-[1.4] text-brown-dark">
                      {FEATURED_SUGGESTION.subtitle}
                    </p>
                  </div>
                </button>

                <div className="divide-y divide-cream-border overflow-hidden rounded-[14px] border border-cream-border bg-cream-card shadow-card-sm">
                  {QUICK_SUGGESTIONS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => submitPrompt(item.prompt)}
                        className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-[13.5px] font-semibold leading-[1.35] text-brown-dark transition-colors hover:bg-honey-pale/70 focus-visible:bg-honey-pale focus-visible:outline-none focus-visible:ring-0 cursor-pointer sm:px-4"
                      >
                        <Icon
                          className="h-4 w-4 shrink-0 stroke-[2] text-brown-medium"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="mb-1 text-center text-[13px] font-bold text-brown-medium">
                  Hari ini · {sessionTime} WITA
                </div>

                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex w-full',
                      msg.sender === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={cn(
                        'max-w-[88%] rounded-[14px] px-4 py-3 text-[15px] leading-[1.5]',
                        msg.sender === 'user'
                          ? 'bg-honey font-bold text-brown-dark'
                          : msg.isError
                            ? 'border-2 border-status-error bg-status-error-bg text-brown-dark'
                            : 'border border-cream-border/80 bg-cream-card text-brown-dark shadow-card-sm'
                      )}
                    >
                      {msg.sender === 'user' || msg.isError ? (
                        <p className="whitespace-pre-line break-words">
                          {msg.text}
                        </p>
                      ) : (
                        <ChatMessageContent text={msg.text} />
                      )}

                      {msg.isError && (
                        <div className="mt-2 flex flex-col gap-0.5 border-t border-[rgba(180,60,50,0.25)] pt-2 font-extrabold text-status-error">
                          <span>Instagram: @jempolbakery.smd</span>
                          <span>WhatsApp: 082323625549</span>
                        </div>
                      )}

                      {msg.recommendations?.length > 0 && (
                        <div className="mt-3 flex flex-col gap-2">
                          {msg.recommendations.map((item) => (
                            <Link
                              key={item.id}
                              to="/katalog"
                              className="flex items-center gap-3 rounded-[9px] border border-cream-border bg-cream-card px-3 py-2 transition-colors hover:bg-honey-pale"
                            >
                              <div
                                className="flex h-[44px] w-[44px] shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-gradient-to-br from-honey-light to-honey text-[13px] font-extrabold"
                                aria-hidden="true"
                              >
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <span>Roti</span>
                                )}
                              </div>
                              <div className="flex min-w-0 flex-col">
                                <strong className="text-[15px] font-extrabold text-brown-dark">
                                  {item.name}
                                </strong>
                                <span className="text-[13px] text-brown-medium">
                                  {formatRupiah(item.price)} · {item.category}
                                </span>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex w-full justify-start" role="status" aria-live="polite">
                    <div className="inline-flex max-w-[86%] items-center gap-2.5 rounded-[14px] bg-cream-dark px-4 py-3 text-[15px] font-bold leading-[1.45] text-brown-medium">
                      <span className="inline-flex items-center gap-1" aria-hidden="true">
                        {[-320, -160, 0].map((delay) => (
                          <span
                            key={delay}
                            style={{ animationDelay: `${delay}ms` }}
                            className="jb-typing-dot inline-block h-1.5 w-1.5 rounded-full bg-brown-dark"
                          />
                        ))}
                      </span>
                      <span>Asisten sedang mengetik</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          <form
            className="flex flex-col gap-2 border-t border-cream-border bg-cream-card px-4 py-3"
            onSubmit={handleSubmit}
          >
            <div className="flex items-center gap-2 rounded-full border-[1.5px] border-brown-medium/55 bg-cream-card py-1 pl-4 pr-1.5 transition-colors focus-within:border-brown-dark focus-within:ring-2 focus-within:ring-honey/35">
              <label htmlFor="chat-widget-input" className="sr-only">
                Tulis pesan untuk Asisten Jempol
              </label>
              <input
                ref={inputRef}
                id="chat-widget-input"
                type="text"
                className="min-h-[36px] min-w-0 flex-1 border-0 bg-transparent text-[14.5px] text-brown-dark placeholder:text-brown-medium/80 focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                placeholder="Tanyakan apa saja tentang roti..."
                value={inputValue}
                maxLength={MAX_MESSAGE_LENGTH}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Kirim pesan"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brown-dark text-cream-card transition-all hover:bg-brown-darker disabled:cursor-not-allowed disabled:bg-cream-dark disabled:text-brown-medium/50 cursor-pointer"
              >
                <ArrowUp className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center justify-between px-1 text-[12px] text-brown-medium">
              <span className="font-semibold">Asisten AI khusus Jempol Bakery</span>
              <span
                className={cn(
                  'font-extrabold',
                  inputValue.length >= MAX_MESSAGE_LENGTH && 'text-status-error'
                )}
              >
                {inputValue.length}/{MAX_MESSAGE_LENGTH}
              </span>
            </div>
          </form>
        </aside>
      )}

      <button
        type="button"
        className={cn(
          'fixed bottom-4 right-4 z-50 inline-flex h-[52px] items-center gap-[10px] whitespace-nowrap rounded-full border border-[rgba(55,29,14,0.9)] bg-gradient-to-b from-[#56311B] to-brown-dark pl-2 font-sans text-[15px] font-bold leading-none tracking-[-0.005em] text-cream-card shadow-[0_10px_24px_rgba(55,29,14,0.28),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(55,29,14,0.34),inset_0_1px_0_rgba(255,255,255,0.14)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2 sm:bottom-6 sm:right-6 cursor-pointer',
          isOpen ? 'pr-[18px]' : 'pr-5'
        )}
        onClick={toggleChat}
        aria-label={isOpen ? 'Tutup Asisten Jempol' : 'Buka Tanya Asisten'}
        aria-expanded={isOpen}
      >
        <span
          className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-honey text-brown-darker"
          aria-hidden="true"
        >
          {isOpen ? (
            <X className="h-5 w-5 stroke-[2.2]" />
          ) : (
            <MessageCircle className="h-5 w-5 stroke-[2]" />
          )}
        </span>
        <span className="pr-0.5">{isOpen ? 'Tutup' : 'Tanya Asisten'}</span>
      </button>
    </>
  );
}
