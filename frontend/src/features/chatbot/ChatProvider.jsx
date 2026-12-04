import { useState, useCallback } from 'react';
import { ChatContext } from './ChatContext';

/**
 * Provider status buka/tutup widget chatbot agar tombol dari navbar maupun halaman dapat membukanya.
 */
export function ChatProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);

  const openChat = useCallback(() => setIsOpen(true), []);
  const closeChat = useCallback(() => setIsOpen(false), []);
  const toggleChat = useCallback(() => setIsOpen((prev) => !prev), []);

  return (
    <ChatContext.Provider value={{ isOpen, openChat, closeChat, toggleChat }}>
      {children}
    </ChatContext.Provider>
  );
}
