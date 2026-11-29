import { useContext } from 'react';
import { ChatContext } from './ChatContext';

/**
 * Hook untuk membuka/menutup ChatWidget dari komponen atau halaman publik mana saja.
 */
export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat harus digunakan di dalam ChatProvider.');
  }
  return context;
}
