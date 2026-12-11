import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X } from 'lucide-react';
import { useChat } from './useChat';
import { sendChatMessage } from './chatService';
import { formatRupiah } from '../../utils/format';
import Button from '../../components/ui/Button';
import { cn } from '@/lib/utils';

const MAX_MESSAGE_LENGTH = 500;

const INITIAL_MESSAGE = {
  id: 'bot-welcome',
  sender: 'bot',
  text: 'Halo! Saya Asisten Jempol. Mau cari roti atau tanya tentang toko?',
  recommendations: [],
};

function getWitaTimeLabel() {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Makassar',
  });
}

/**
 * Widget Asisten Jempol dengan gaya persis seperti acuan original (FAB cokelat tua + ikon bulat madu, panel krem).
 */
export default function ChatWidget() {
  const { isOpen, toggleChat, closeChat } = useChat();
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionTime] = useState(() => getWitaTimeLabel());
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      inputRef.current?.focus();
    }
  }, [isOpen, messages, isTyping]);

  const trimmed = inputValue.trim();
  const isOverLimit = inputValue.length > MAX_MESSAGE_LENGTH;
  const canSend = Boolean(trimmed) && !isTyping && !isOverLimit;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSend) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await sendChatMessage(trimmed);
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

  return (
    <>
      {isOpen && (
        <aside
          className="fixed bottom-[84px] left-4 right-4 z-30 flex max-h-[70vh] flex-col overflow-hidden rounded-modal border-[1.5px] border-cream-border bg-cream-card shadow-float sm:bottom-[92px] sm:left-auto sm:right-6 sm:max-h-[580px] sm:w-[400px] sm:max-w-[calc(100vw-32px)]"
          aria-label="Asisten Jempol"
        >
          <div className="flex items-center justify-between border-b border-cream-border bg-cream-card px-5 py-4">
            <div>
              <h2 className="text-[19px] font-black text-brown-dark">
                Asisten Jempol
              </h2>
              <p className="text-[13px] text-brown-medium">
                Chatbot AI · Seputar toko &amp; roti
              </p>
            </div>
            <button
              type="button"
              className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-[9px] border-0 bg-transparent text-brown-dark transition-colors hover:bg-honey-pale cursor-pointer"
              onClick={closeChat}
              aria-label="Tutup Asisten Jempol"
            >
              <X className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
            </button>
          </div>

          <div className="flex min-h-[280px] flex-1 flex-col gap-3 overflow-y-auto bg-cream px-5 py-4">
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
                    'max-w-[86%] rounded-[14px] px-4 py-3 text-[15px] leading-[1.45]',
                    msg.sender === 'user'
                      ? 'bg-honey font-bold text-brown-dark'
                      : msg.isError
                        ? 'border-2 border-status-error bg-status-error-bg text-brown-dark'
                        : 'bg-cream-dark text-brown-dark'
                  )}
                >
                  <p className="whitespace-pre-line break-words">{msg.text}</p>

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
              <div className="flex w-full justify-start">
                <div className="inline-flex max-w-[86%] items-center gap-2 rounded-[14px] bg-cream-dark px-4 py-3 text-[15px] font-bold leading-[1.45] text-brown-medium">
                  <span className="tracking-[2px] text-brown-dark" aria-hidden="true">
                    •••
                  </span>
                  <span>Asisten sedang mengetik</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form
            className="flex flex-col gap-2 border-t border-cream-border bg-cream-card px-4 py-3"
            onSubmit={handleSubmit}
          >
            <div className="flex items-center gap-2">
              <label htmlFor="chat-widget-input" className="sr-only">
                Tulis pesan untuk Asisten Jempol
              </label>
              <input
                ref={inputRef}
                id="chat-widget-input"
                type="text"
                className="min-h-[40px] min-w-0 flex-1 rounded-input border-[1.5px] border-brown-medium bg-cream-card px-3 py-2 text-[15px] text-brown-dark"
                placeholder="Tulis pesan..."
                value={inputValue}
                maxLength={MAX_MESSAGE_LENGTH}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <Button type="submit" variant="primary" size="sm" disabled={!canSend}>
                Kirim
              </Button>
            </div>
            <div className="flex items-center justify-between text-[12px] text-brown-medium">
              <span className="font-bold">Asisten AI khusus Jempol Bakery</span>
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
          'fixed bottom-4 right-4 z-30 inline-flex h-[52px] items-center gap-[10px] whitespace-nowrap rounded-full border border-[rgba(55,29,14,0.9)] bg-gradient-to-b from-[#56311B] to-brown-dark pl-2 font-sans text-[15px] font-bold leading-none tracking-[-0.005em] text-cream-card shadow-[0_10px_24px_rgba(55,29,14,0.28),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(55,29,14,0.34),inset_0_1px_0_rgba(255,255,255,0.14)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-honey focus-visible:ring-offset-2 sm:bottom-6 sm:right-6 cursor-pointer',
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
