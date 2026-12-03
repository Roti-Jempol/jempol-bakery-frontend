import { useEffect, useId, useState } from 'react';
import { Button, Input, Modal, Select } from '../../components/ui';
import { formatRibuan, onlyDigits, stripDigits } from '../../utils/format';
import styles from './ProductFormModal.module.css';

const CATEGORY_OPTIONS = ['Roti Manis', 'Roti Gurih', 'Roti Tawar'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png'];
const ALLOWED_EXTENSIONS = /\.(jpe?g|png)$/i;

/**
 * Modal Tambah atau Ubah Produk dengan validasi foto (JPG/PNG, maks 5 MB), nama tanpa angka, dan harga angka berformat Rupiah.
 */
export default function ProductFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialProduct = null,
  isSubmitting = false,
}) {
  const isEditMode = Boolean(initialProduct);
  const fileInputId = useId();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Roti Manis');
  const [priceDigits, setPriceDigits] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setName(stripDigits(initialProduct?.name || ''));
    setCategory(initialProduct?.category || 'Roti Manis');
    setPriceDigits(initialProduct?.price ? onlyDigits(initialProduct.price) : '');
    setSelectedFile(null);
    setPreviewUrl(initialProduct?.imageUrl || '');
    setErrors({});
    setSubmitError('');
  }, [isOpen, initialProduct]);

  useEffect(() => {
    if (!selectedFile) return undefined;
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isValidType =
      ALLOWED_MIME_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.test(file.name);
    if (!isValidType) {
      setSelectedFile(null);
      setPreviewUrl(initialProduct?.imageUrl || '');
      setErrors((prev) => ({
        ...prev,
        image: 'Format foto harus JPG atau PNG.',
      }));
      event.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setSelectedFile(null);
      setPreviewUrl(initialProduct?.imageUrl || '');
      setErrors((prev) => ({
        ...prev,
        image: 'Ukuran foto maksimal 5 MB.',
      }));
      event.target.value = '';
      return;
    }

    setErrors((prev) => ({ ...prev, image: '' }));
    setSelectedFile(file);
  };

  const validate = () => {
    const nextErrors = {};
    if (errors.image) {
      nextErrors.image = errors.image;
    }
    if (!name.trim()) {
      nextErrors.name = 'Nama roti wajib diisi.';
    } else if (name.trim().length < 3) {
      nextErrors.name = 'Nama roti minimal 3 karakter.';
    }

    if (!priceDigits) {
      nextErrors.price = 'Harga wajib diisi.';
    } else if (Number(priceDigits) <= 0) {
      nextErrors.price = 'Harga harus lebih dari Rp0.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    const formData = new FormData();
    formData.append('nama', name.trim());
    formData.append('kategori', category);
    formData.append('harga', String(Number(priceDigits)));
    if (selectedFile) {
      formData.append('foto', selectedFile);
    }

    try {
      await onSubmit(formData);
    } catch (err) {
      setSubmitError(
        err?.friendlyMessage || 'Gagal menyimpan produk. Silakan coba lagi.'
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Ubah Produk' : 'Tambah Produk'}
      size="md"
    >
      <form className={styles.form} onSubmit={handleFormSubmit} noValidate>
        <div className={styles.uploadGroup}>
          <label
            htmlFor={fileInputId}
            className={[
              styles.uploadBox,
              errors.image ? styles.uploadBoxError : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <input
              id={fileInputId}
              type="file"
              accept="image/jpeg,image/png,.jpg,.jpeg,.png"
              className="sr-only"
              onChange={handleFileChange}
            />
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={`Pratinjau ${name || 'foto produk'}`}
                className={styles.previewImage}
              />
            ) : (
              <span className={styles.uploadLabel}>
                Unggah foto (JPG/PNG, maks. 5 MB)
              </span>
            )}
          </label>
          {previewUrl && (
            <div className={styles.uploadActions}>
              <label htmlFor={fileInputId} className={styles.changePhotoBtn}>
                Ganti foto
              </label>
              {selectedFile && (
                <span className={styles.fileName}>{selectedFile.name}</span>
              )}
            </div>
          )}
          {errors.image && (
            <p className={styles.errorText} role="alert">
              {errors.image}
            </p>
          )}
        </div>

        <Input
          label="Nama roti"
          placeholder="Contoh: Roti Cokelat"
          value={name}
          error={errors.name}
          onChange={(e) => {
            setName(stripDigits(e.target.value));
            if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
          }}
        />

        <div className={styles.twoCols}>
          <Select
            label="Kategori"
            value={category}
            options={CATEGORY_OPTIONS}
            onChange={(e) => setCategory(e.target.value)}
          />
          <Input
            label="Harga"
            type="text"
            inputMode="numeric"
            prefix="Rp"
            placeholder="8.000"
            value={formatRibuan(priceDigits)}
            error={errors.price}
            helper="Hanya angka, titik ribuan otomatis."
            onChange={(e) => {
              setPriceDigits(onlyDigits(e.target.value));
              if (errors.price) setErrors((prev) => ({ ...prev, price: '' }));
            }}
          />
        </div>

        {submitError && (
          <p className={styles.errorText} role="alert">
            {submitError}
          </p>
        )}

        <div className={styles.footer}>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" variant="dark" disabled={isSubmitting}>
            {isSubmitting ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
