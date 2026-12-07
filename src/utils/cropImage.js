const DEFAULT_OPTIONS = {
  fileName: 'foto-produk.jpg',
  mimeType: 'image/jpeg',
  maxWidth: 1200,
  quality: 0.9,
  maxBytes: 5 * 1024 * 1024,
};

const CORS_ERROR_MESSAGE =
  'Foto lama tidak dapat dipotong langsung. Klik "Ganti foto" untuk mengunggah ulang.';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('blob:') && !src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat foto untuk dipotong.'));
    img.src = src;
  });
}

function drawCroppedCanvas(image, pixelCrop, targetW, targetH, fillBackground) {
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan gambar.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (fillBackground) {
    ctx.fillStyle = '#FFFBF1';
    ctx.fillRect(0, 0, targetW, targetH);
  }

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    targetW,
    targetH
  );

  return canvas;
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Gagal memproses hasil potongan foto.'));
            return;
          }
          resolve(blob);
        },
        type,
        quality
      );
    } catch (err) {
      if (err?.name === 'SecurityError') {
        reject(new Error(CORS_ERROR_MESSAGE));
        return;
      }
      reject(err);
    }
  });
}

function normalizeFileName(fileName, mimeType) {
  const baseName = String(fileName || 'foto-produk')
    .trim()
    .replace(/\.[^.]+$/, '') || 'foto-produk';
  const ext = mimeType === 'image/png' ? '.png' : '.jpg';
  return `${baseName}${ext}`;
}

/**
 * Memotong foto sesuai area piksel pilihan pengguna dan mengembalikan objek File siap unggah.
 * @param {string} imageSrc
 * @param {{ x: number, y: number, width: number, height: number }} pixelCrop
 * @param {{ fileName?: string, mimeType?: string, maxWidth?: number, quality?: number, maxBytes?: number }} [options]
 * @returns {Promise<File>}
 */
export async function cropImageToFile(imageSrc, pixelCrop, options = {}) {
  const { fileName, mimeType, maxWidth, quality, maxBytes } = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  if (!pixelCrop || !pixelCrop.width || !pixelCrop.height) {
    throw new Error('Area potongan foto tidak valid.');
  }

  const image = await loadImage(imageSrc);

  const cropW = Math.max(1, Math.round(pixelCrop.width));
  const cropH = Math.max(1, Math.round(pixelCrop.height));
  const scale = cropW > maxWidth ? maxWidth / cropW : 1;
  const targetW = Math.max(1, Math.round(cropW * scale));
  const targetH = Math.max(1, Math.round(cropH * scale));

  let finalType = mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
  let canvas = drawCroppedCanvas(
    image,
    pixelCrop,
    targetW,
    targetH,
    finalType === 'image/jpeg'
  );
  let blob = await canvasToBlob(
    canvas,
    finalType,
    finalType === 'image/jpeg' ? quality : undefined
  );

  if (finalType === 'image/png' && blob.size > maxBytes) {
    finalType = 'image/jpeg';
    canvas = drawCroppedCanvas(image, pixelCrop, targetW, targetH, true);
    blob = await canvasToBlob(canvas, finalType, 0.88);
  }

  const finalName = normalizeFileName(fileName, finalType);
  return new File([blob], finalName, {
    type: finalType,
    lastModified: Date.now(),
  });
}
