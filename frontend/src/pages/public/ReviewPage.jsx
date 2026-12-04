import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Input, StarRating, Textarea } from '../../components/ui';
import { submitReview } from '../../services/reviewService';
import { stripDigits } from '../../utils/format';
import styles from './ReviewPage.module.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Halaman Beri Ulasan (/ulasan) dengan validasi klien dan state sukses sesuai desain 09 & 10.
 */
export default function ReviewPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(4);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = email.trim();
    const trimmedComment = comment.trim();

    if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Format email belum benar.';
    }
    if (!rating || rating < 1) {
      nextErrors.rating = 'Pilih penilaian bintang terlebih dahulu.';
    }
    if (!trimmedComment) {
      nextErrors.comment = 'Kolom ulasan wajib diisi.';
    } else if (trimmedComment.length < 3) {
      nextErrors.comment = 'Ulasan minimal 3 karakter.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await submitReview({
        name: name.trim() || 'Anonim',
        email: email.trim(),
        rating,
        comment: comment.trim(),
      });
      setIsSubmitted(true);
    } catch (err) {
      setSubmitError(
        err?.friendlyMessage || 'Gagal mengirim ulasan. Silakan coba lagi.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className={styles.successWrap}>
        <Card padding="lg" className={styles.successCard}>
          <div className={styles.successInner}>
            <div className={styles.successIcon} aria-hidden="true">
              ✓
            </div>
            <h1 className={styles.successTitle}>Terima kasih!</h1>
            <p className={styles.successDesc}>
              Ulasan kamu sudah kami terima. Ulasan ini hanya dibaca oleh tim Jempol Bakery.
            </p>
            <div className={styles.successActions}>
              <Link to="/">
                <Button variant="dark">Kembali ke Beranda</Button>
              </Link>
              <Link to="/katalog">
                <Button variant="outline">Lihat Katalog</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Beri Ulasan</h1>
          <p className={styles.subtitle}>
            Ceritakan pengalamanmu bersama Jempol Bakery.
          </p>
        </header>

        <Card padding="lg">
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <div className={styles.row}>
              <Input
                label="Nama (boleh dikosongkan)"
                placeholder="Nama kamu"
                value={name}
                onChange={(e) => setName(stripDigits(e.target.value))}
              />
              <Input
                label="Email (boleh dikosongkan)"
                type="email"
                placeholder="email@contoh.com"
                value={email}
                error={errors.email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
              />
            </div>

            <div className={styles.ratingField}>
              <StarRating
                label="Penilaian"
                value={rating}
                onChange={(val) => {
                  setRating(val);
                  if (errors.rating) setErrors((prev) => ({ ...prev, rating: '' }));
                }}
              />
              {errors.rating && (
                <p className={styles.fieldError} role="alert">
                  {errors.rating}
                </p>
              )}
            </div>

            <Textarea
              label="Ulasan kamu"
              placeholder="Tulis pengalamanmu..."
              value={comment}
              error={errors.comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (errors.comment) setErrors((prev) => ({ ...prev, comment: '' }));
              }}
            />

            {submitError && (
              <p className={styles.fieldError} role="alert">
                {submitError}
              </p>
            )}

            <Button type="submit" variant="dark" fullWidth loading={isSubmitting}>
              {isSubmitting ? 'Mengirim Ulasan...' : 'Kirim Ulasan'}
            </Button>

            <p className={styles.privacyNote}>
              Ulasan tidak ditampilkan ke publik.
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
}
