import { useCallback, useEffect, useState } from 'react';
import {
  Accordion,
  Button,
  Card,
  EmptyState,
  Skeleton,
} from '../../components/ui';
import { useChat } from '../../features/chatbot/useChat';
import { getFaqs } from '../../services/faqService';

/**
 * Halaman Pertanyaan Umum (/faq) persis seperti acuan original menggunakan shadcn/ui Accordion.
 */
export default function FaqPage() {
  const { openChat } = useChat();
  const [faqItems, setFaqItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFaqs = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const items = await getFaqs();
      setFaqItems(items);
    } catch (err) {
      setError(err?.friendlyMessage || 'Gagal memuat daftar pertanyaan umum.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFaqs();
  }, [loadFaqs]);

  return (
    <div className="flex justify-center">
      <div className="flex w-full max-w-[780px] flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-[26px] font-extrabold text-brown-dark sm:text-[30px] md:text-[38px]">
            Pertanyaan Umum
          </h1>
          <p className="text-brown-medium">
            Klik pertanyaan untuk melihat jawabannya.
          </p>
        </header>

        {isLoading && (
          <div className="flex flex-col gap-3" role="status" aria-busy="true">
            <span className="sr-only">Memuat pertanyaan umum...</span>
            {Array.from({ length: 4 }, (_, idx) => (
              <Skeleton key={idx} className="h-[60px] w-full rounded-card" />
            ))}
          </div>
        )}

        {!isLoading && error && (
          <EmptyState
            badge="!"
            title="Gagal memuat FAQ"
            description={error}
            action={
              <Button variant="primary" onClick={loadFaqs}>
                Coba Lagi
              </Button>
            }
          />
        )}

        {!isLoading && !error && faqItems.length === 0 && (
          <EmptyState
            badge="0"
            title="Belum ada pertanyaan umum"
            description="Daftar pertanyaan akan muncul di sini setelah ditambahkan."
          />
        )}

        {!isLoading && !error && faqItems.length > 0 && (
          <Accordion items={faqItems} defaultOpenIndex={0} />
        )}

        <Card variant="dark" padding="md" className="mt-2">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="mb-1 text-[19px] font-extrabold text-cream-card sm:text-[21px]">
                Belum menemukan jawaban?
              </h2>
              <p className="text-[15px] text-cream-dark">
                Tanya asisten kami atau hubungi lewat Instagram @jempolbakery.smd.
              </p>
            </div>
            <Button variant="primary" onClick={openChat}>
              Tanya Asisten
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
