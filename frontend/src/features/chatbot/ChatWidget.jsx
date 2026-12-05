import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useChat } from './useChat';
import { sendChatMessage } from './chatService';
import { formatRupiah } from '../../utils/format';
import Button from '../../components/ui/Button';
import styles from './ChatWidget.module.css';

const MAX_MESSAGE_LENGTH = 300;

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
 * Widget Asisten Jempol (tombol bulat melayang kanan bawah + jendela percakapan).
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
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-error-${Date.now()}`,
          sender: 'bot',
          isError: true,
          text: 'Maaf, Asisten Jempol sedang mengalami gangguan. Silakan hubungi kami lewat Instagram @jempolbakery.smd atau WhatsApp 082323625549.',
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
          className={styles.panel}
          aria-label="Asisten Jempol"
        >
          <div className={styles.header}>
            <div>
              <h2 className={styles.title}>Asisten Jempol</h2>
              <p className={styles.subtitle}>Chatbot AI · Seputar toko &amp; roti</p>
            </div>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={closeChat}
              aria-label="Tutup Asisten Jempol"
            >
              ×
            </button>
          </div>

          <div className={styles.body}>
            <div className={styles.timeDivider}>
              Hari ini · {sessionTime} WITA
            </div>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={[
                  styles.bubbleRow,
                  msg.sender === 'user' ? styles.userRow : styles.botRow,
                ].join(' ')}
              >
                <div
                  className={[
                    styles.bubble,
                    msg.sender === 'user'
                      ? styles.userBubble
                      : msg.isError
                        ? styles.errorBubble
                        : styles.botBubble,
                  ].join(' ')}
                >
                  <p className={styles.bubbleText}>{msg.text}</p>

                  {msg.isError && (
                    <div className={styles.fallbackLinks}>
                      <span>Instagram: @jempolbakery.smd</span>
                      <span>WhatsApp: 082323625549</span>
                    </div>
                  )}

                  {msg.recommendations?.length > 0 && (
                    <div className={styles.recList}>
                      {msg.recommendations.map((item) => (
                        <Link
                          key={item.id}
                          to="/katalog"
                          className={styles.recCard}
                        >
                          <div className={styles.recThumb} aria-hidden="true">
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt="" className={styles.recImg} />
                            ) : (
                              <span>Roti</span>
                            )}
                          </div>
                          <div className={styles.recMeta}>
                            <strong className={styles.recName}>{item.name}</strong>
                            <span className={styles.recPrice}>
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
              <div className={[styles.bubbleRow, styles.botRow].join(' ')}>
                <div className={[styles.bubble, styles.botBubble, styles.typingBubble].join(' ')}>
                  <span className={styles.dots} aria-hidden="true">•••</span>
                  <span>Asisten sedang mengetik</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form className={styles.footer} onSubmit={handleSubmit}>
            <div className={styles.inputRow}>
              <label htmlFor="chat-widget-input" className="sr-only">
                Tulis pesan untuk Asisten Jempol
              </label>
              <input
                ref={inputRef}
                id="chat-widget-input"
                type="text"
                className={styles.input}
                placeholder="Tulis pesan..."
                value={inputValue}
                maxLength={MAX_MESSAGE_LENGTH}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!canSend}
              >
                Kirim
              </Button>
            </div>
            <div className={styles.metaBar}>
              <span className={styles.disclaimer}>Asisten AI khusus Jempol Bakery</span>
              <span
                className={[
                  styles.counter,
                  inputValue.length >= MAX_MESSAGE_LENGTH ? styles.counterLimit : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {inputValue.length}/{MAX_MESSAGE_LENGTH}
              </span>
            </div>
          </form>
        </aside>
      )}

      <button
        type="button"
        className={[styles.fab, isOpen ? styles.fabOpen : ''].filter(Boolean).join(' ')}
        onClick={toggleChat}
        aria-label={isOpen ? 'Tutup Asisten Jempol' : 'Buka Tanya Asisten'}
        aria-expanded={isOpen}
      >
        <span className={styles.fabIcon} aria-hidden="true">
          {isOpen ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.4-.7L3 21l1.8-5.1A8.4 8.4 0 1 1 21 11.5z" />
            </svg>
          )}
        </span>
        <span className={styles.fabLabel}>{isOpen ? 'Tutup' : 'Tanya Asisten'}</span>
      </button>
    </>
  );
}
