import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Button, Card, Input, StarRating, Textarea } from '../../components/ui';
import { submitReview } from '../../services/reviewService';
import { stripDigits } from '../../utils/format';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Halaman Beri Ulasan (/ulasan) persis seperti acuan original dengan full Tailwind CSS.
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
      <div className="flex justify-center py-10">
        <Card padding="lg" className="w-full max-w-[720px]">
          <div className="flex flex-col items-center gap-4 px-4 py-6 text-center">
            <div
              className="inline-flex h-[88px] w-[88px] items-center justify-center rounded-modal bg-status-success text-cream-card"
              aria-hidden="true"
            >
              <Check className="h-10 w-10 stroke-[2.6]" />
            </div>
            <h1 className="text-[26px] font-extrabold text-brown-dark sm:text-[30px] md:text-[38px]">
              Terima kasih!
            </h1>
            <p className="max-w-[480px] text-brown-medium">
              Ulasan kamu sudah kami terima. Ulasan ini hanya dibaca oleh tim Jempol Bakery.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-4">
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
    <div className="flex justify-center">
      <div className="flex w-full max-w-[720px] flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-[26px] font-extrabold text-brown-dark sm:text-[30px] md:text-[38px]">
            Beri Ulasan
          </h1>
          <p className="text-brown-medium">
            Ceritakan pengalamanmu bersama Jempol Bakery.
          </p>
        </header>

        <Card padding="lg">
          <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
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

            <div className="flex flex-col gap-2">
              <StarRating
                label="Penilaian"
                value={rating}
                onChange={(val) => {
                  setRating(val);
                  if (errors.rating) setErrors((prev) => ({ ...prev, rating: '' }));
                }}
              />
              {errors.rating && (
                <p className="text-[15px] font-bold text-status-error" role="alert">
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
              <p className="text-[15px] font-bold text-status-error" role="alert">
                {submitError}
              </p>
            )}

            <Button type="submit" variant="dark" fullWidth loading={isSubmitting}>
              {isSubmitting ? 'Mengirim Ulasan...' : 'Kirim Ulasan'}
            </Button>

            <p className="text-[15px] text-brown-medium">
              Ulasan tidak ditampilkan ke publik.
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
}
