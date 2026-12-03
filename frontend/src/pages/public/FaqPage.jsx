import { useEffect, useState } from 'react';
import { Accordion, Button, Card } from '../../components/ui';
import { useChat } from '../../features/chatbot/useChat';
import { DUMMY_FAQ_ITEMS } from '../../mocks/faq';
import { getFaqs } from '../../services/faqService';
import styles from './FaqPage.module.css';

/**
 * Halaman Pertanyaan Umum (/faq) sesuai acuan 08-FAQ.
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
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Pertanyaan Umum</h1>
          <p className={styles.subtitle}>
            Klik pertanyaan untuk melihat jawabannya.
          </p>
        </header>

        <Accordion items={faqItems} defaultOpenIndex={0} />

        <Card variant="dark" padding="md" className={styles.closingCard}>
          <div className={styles.closingInner}>
            <div>
              <h2 className={styles.closingTitle}>Belum menemukan jawaban?</h2>
              <p className={styles.closingDesc}>
                Tanya asisten kami atau hubungi lewat Instagram @jempolbakery.smd.
              </p>
            </div>
            <Button variant="primary" onClick={openChat}>
              Tanya Chatbot
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
