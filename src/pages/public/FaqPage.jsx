import { useEffect, useState } from 'react';
import { Accordion, Button, Card } from '../../components/ui';
import { useChat } from '../../features/chatbot/useChat';
import { DUMMY_FAQ_ITEMS } from '../../mocks/faq';
import { getFaqs } from '../../services/faqService';

/**
 * Halaman Pertanyaan Umum (/faq) persis seperti acuan original menggunakan shadcn/ui Accordion.
 */
export default function FaqPage() {
  const { openChat } = useChat();
  const [faqItems, setFaqItems] = useState(DUMMY_FAQ_ITEMS);

  useEffect(() => {
    let mounted = true;
    getFaqs()
      .then((items) => {
        if (mounted && items.length > 0) {
          setFaqItems(items);
        }
      })
      .catch(() => {
        // Tetap tampilkan daftar FAQ cadangan jika gagal memuat.
      });
    return () => {
      mounted = false;
    };
  }, []);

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

        <Accordion items={faqItems} defaultOpenIndex={0} />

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
