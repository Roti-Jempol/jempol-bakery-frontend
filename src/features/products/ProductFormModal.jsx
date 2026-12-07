import { useEffect, useId, useRef, useState } from 'react';
import { Crop, ImagePlus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import {
  Button,
  ConfirmDialog,
  Input,
  Modal,
  Select,
} from '../../components/ui';
import ImageCropper from './ImageCropper';
import { cropImageToFile } from '../../utils/cropImage';
import { formatRibuan, onlyDigits, stripDigits } from '../../utils/format';
import { cn } from '@/lib/utils';

const CATEGORY_OPTIONS = ['Roti Manis', 'Roti Gurih', 'Roti Tawar'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png'];
const ALLOWED_EXTENSIONS = /\.(jpe?g|png)$/i;
const MAX_PRICE_DIGITS = 7;
const MAX_PRICE = 9_999_999;

function sanitizePriceDigits(value) {
  return onlyDigits(value)
    .replace(/^0+(?=\d)/, '')
    .slice(0, MAX_PRICE_DIGITS);
}

function resolveMimeType(file) {
  if (file?.type && ALLOWED_MIME_TYPES.includes(file.type)) {
    return file.type;
  }
  return /\.png$/i.test(file?.name || '') ? 'image/png' : 'image/jpeg';
}

/**
 * Modal Tambah atau Ubah Produk dengan pratinjau 4:3 bersih selaras tampilan katalog.
 */
export default function ProductFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialProduct = null,
  isSubmitting = false,
}) {
  const isEditMode = Boolean(initialProduct);
  const hasInitialPhoto = Boolean(isEditMode && initialProduct?.imageUrl);
  const fileInputId = useId();
  const fileInputRef = useRef(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Roti Manis');
  const [priceDigits, setPriceDigits] = useState('');
  const [rawFile, setRawFile] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [cropSource, setCropSource] = useState(null);
  const [cropImageUrl, setCropImageUrl] = useState('');
  const [isCroppingImage, setIsCroppingImage] = useState(false);
  const [cropError, setCropError] = useState('');
  const [isConfirmRemoveOpen, setIsConfirmRemoveOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setRawFile(null);
      setCropSource(null);
      setCropImageUrl('');
      setIsCroppingImage(false);
      setCropError('');
      setIsConfirmRemoveOpen(false);
      return;
    }
    setName(stripDigits(initialProduct?.name || ''));
    setCategory(initialProduct?.category || 'Roti Manis');
    setPriceDigits(initialProduct?.price ? sanitizePriceDigits(initialProduct.price) : '');
    setRawFile(null);
    setSelectedFile(null);
    setPreviewUrl(initialProduct?.imageUrl || '');
    setCropSource(null);
    setCropImageUrl('');
    setIsCroppingImage(false);
    setCropError('');
    setIsConfirmRemoveOpen(false);
    setIsDragging(false);
    setErrors({});
    setSubmitError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [isOpen, initialProduct]);

  useEffect(() => {
    if (!selectedFile) return undefined;
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  useEffect(() => {
    if (!cropSource) {
      setCropImageUrl('');
      return undefined;
    }
    if (cropSource.file) {
      const objectUrl = URL.createObjectURL(cropSource.file);
      setCropImageUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setCropImageUrl(cropSource.url || '');
    return undefined;
  }, [cropSource]);

  const processSelectedFile = (file) => {
    if (!file) return;

    const isValidType =
      ALLOWED_MIME_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.test(file.name);
    if (!isValidType) {
      setErrors((prev) => ({
        ...prev,
        image: 'Format foto harus JPG atau PNG.',
      }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        image: 'Ukuran foto maksimal 5 MB.',
      }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setErrors((prev) => ({ ...prev, image: '' }));
    setCropError('');
    setCropSource({
      file,
      fileName: file.name,
      mimeType: resolveMimeType(file),
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    processSelectedFile(file);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    processSelectedFile(file);
  };

  const handleOpenRecrop = () => {
    setCropError('');
    if (rawFile) {
      setCropSource({
        file: rawFile,
        fileName: rawFile.name,
        mimeType: resolveMimeType(rawFile),
      });
      return;
    }
    if (previewUrl) {
      const slug =
        name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'foto-produk';
      const isPng = /\.png($|\?)/i.test(previewUrl);
      setCropSource({
        url: previewUrl,
        fileName: `${slug}${isPng ? '.png' : '.jpg'}`,
        mimeType: isPng ? 'image/png' : 'image/jpeg',
      });
    }
  };

  const handleCancelCrop = () => {
    if (isCroppingImage) return;
    setCropSource(null);
    setCropError('');
  };

  const handleConfirmCrop = async (croppedAreaPixels) => {
    if (!cropSource || !cropImageUrl) return;
    setIsCroppingImage(true);
    setCropError('');
    try {
      const croppedFile = await cropImageToFile(cropImageUrl, croppedAreaPixels, {
        fileName: cropSource.fileName,
        mimeType: cropSource.mimeType,
        maxBytes: MAX_IMAGE_BYTES,
      });
      if (cropSource.file) {
        setRawFile(cropSource.file);
      }
      setSelectedFile(croppedFile);
      setErrors((prev) => ({ ...prev, image: '' }));
      setCropSource(null);
    } catch (err) {
      setCropError(err?.message || 'Gagal memotong foto. Silakan coba lagi.');
    } finally {
      setIsCroppingImage(false);
    }
  };

  const handleRemovePhoto = () => {
    setRawFile(null);
    setSelectedFile(null);
    setPreviewUrl(hasInitialPhoto ? initialProduct.imageUrl : '');
    setErrors((prev) => ({ ...prev, image: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsConfirmRemoveOpen(false);
    toast.success(
      hasInitialPhoto
        ? 'Foto baru dibatalkan, kembali ke foto sebelumnya.'
        : 'Foto produk dihapus.'
    );
  };

  const validate = () => {
    const nextErrors = {};
    if (errors.image) {
      nextErrors.image = errors.image;
    } else if (hasInitialPhoto && !previewUrl) {
      nextErrors.image = 'Foto produk tidak boleh kosong.';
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
    } else if (Number(priceDigits) > MAX_PRICE) {
      nextErrors.price = 'Harga maksimal Rp9.999.999.';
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

  const isCropping = Boolean(cropSource);
  const canRemovePhoto = !hasInitialPhoto || Boolean(selectedFile);

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={isCropping ? handleCancelCrop : onClose}
        title={
          isCropping
            ? 'Atur & Potong Foto'
            : isEditMode
              ? 'Ubah Produk'
              : 'Tambah Produk'
        }
        size="md"
      >
      {isCropping && cropImageUrl ? (
        <ImageCropper
          imageSrc={cropImageUrl}
          aspect={4 / 3}
          isProcessing={isCroppingImage}
          error={cropError}
          onCancel={handleCancelCrop}
          onConfirm={handleConfirmCrop}
        />
      ) : (
        <form className="flex flex-col gap-5" onSubmit={handleFormSubmit} noValidate>
        <div className="flex flex-col gap-2">
          <input
            ref={fileInputRef}
            id={fileInputId}
            type="file"
            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
            className="sr-only"
            onChange={handleFileChange}
          />

          {previewUrl ? (
            <div className="flex flex-col items-center gap-3">
              <div className="relative aspect-[4/3] w-full max-w-[320px] overflow-hidden rounded-[14px] border border-cream-border bg-cream-dark/40 shadow-card-sm">
                <img
                  src={previewUrl}
                  alt={`Pratinjau ${name || 'foto produk'}`}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex w-full max-w-[320px] flex-col gap-2">
                <p className="truncate text-center text-[13px] font-semibold text-brown-medium">
                  {selectedFile ? selectedFile.name : 'Pratinjau katalog (4:3)'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleOpenRecrop}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Crop className="h-3.5 w-3.5" aria-hidden="true" />
                      Potong
                    </span>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <label
                      htmlFor={fileInputId}
                      className="inline-flex cursor-pointer items-center gap-1.5"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ganti foto</span>
                    </label>
                  </Button>
                  {canRemovePhoto && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsConfirmRemoveOpen(true)}
                      className="text-status-error hover:bg-status-error-bg hover:text-status-error"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Hapus foto
                      </span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <label
              htmlFor={fileInputId}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                'mx-auto flex aspect-[4/3] w-full max-w-[320px] cursor-pointer flex-col items-center justify-center gap-2.5 rounded-[14px] border-2 border-dashed px-5 py-6 text-center transition-colors duration-150 focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-[3px] focus-within:outline-brown-dark',
                errors.image
                  ? 'border-status-error bg-status-error-bg/50'
                  : isDragging
                    ? 'border-brown-dark bg-honey-pale'
                    : 'border-brown-medium/40 bg-honey-pale/45 hover:border-brown-dark/60 hover:bg-honey-pale/75'
              )}
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-honey/80 text-brown-darker">
                <ImagePlus className="h-6 w-6 stroke-[2]" aria-hidden="true" />
              </span>
              <span className="text-[15px] font-extrabold text-brown-dark">
                Unggah foto produk
              </span>
              <span className="text-[13px] font-semibold text-brown-medium">
                Klik atau seret file ke sini · JPG/PNG, maks. 5 MB (4:3)
              </span>
            </label>
          )}

          {errors.image && (
            <p className="text-center text-[15px] font-bold text-status-error" role="alert">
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

        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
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
            onChange={(e) => {
              setPriceDigits(sanitizePriceDigits(e.target.value));
              if (errors.price) setErrors((prev) => ({ ...prev, price: '' }));
            }}
          />
        </div>

        {submitError && (
          <p className="text-[15px] font-bold text-status-error" role="alert">
            {submitError}
          </p>
        )}

        <div className="mt-2 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" variant="dark" disabled={isSubmitting}>
            {isSubmitting ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </div>
        </form>
      )}
    </Modal>

      <ConfirmDialog
        isOpen={isConfirmRemoveOpen}
        onClose={() => setIsConfirmRemoveOpen(false)}
        onConfirm={handleRemovePhoto}
        title={hasInitialPhoto ? 'Batalkan Foto Baru?' : 'Hapus Foto Produk?'}
        message={
          hasInitialPhoto
            ? 'Yakin ingin membatalkan foto baru dan kembali ke foto produk sebelumnya?'
            : 'Yakin ingin menghapus foto ini dari produk?'
        }
        confirmLabel={hasInitialPhoto ? 'Ya, Batalkan' : 'Ya, Hapus'}
        cancelLabel="Batal"
        confirmVariant="danger"
      />
    </>
  );
}
