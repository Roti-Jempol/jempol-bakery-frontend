import { useEffect, useState } from 'react';
import Cropper from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
import { Check, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '../../components/ui';

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.2;

/**
 * Antarmuka pemotongan foto produk (rasio 4:3) dengan geser dan zoom.
 */
export default function ImageCropper({
  imageSrc,
  aspect = 4 / 3,
  isProcessing = false,
  error = '',
  onCancel,
  onConfirm,
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  useEffect(() => {
    setCrop({ x: 0, y: 0 });
    setZoom(MIN_ZOOM);
    setCroppedAreaPixels(null);
  }, [imageSrc]);

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(2))));
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(2))));
  };

  const handleReset = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(MIN_ZOOM);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-[280px] w-full overflow-hidden rounded-[14px] border border-cream-border bg-brown-darker sm:h-[320px]">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          aspect={aspect}
          showGrid
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
        />
      </div>

      <p className="text-center text-[13px] font-semibold text-brown-medium">
        Geser foto untuk mengatur posisi · Gulir atau atur slider untuk zoom (4:3)
      </p>

      <div className="flex items-center gap-2 rounded-[12px] border border-cream-border bg-cream px-3 py-2">
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={isProcessing || zoom <= MIN_ZOOM}
          aria-label="Perkecil foto"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-brown-dark transition-colors hover:bg-honey-pale disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ZoomOut className="h-4 w-4" aria-hidden="true" />
        </button>

        <input
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={0.05}
          value={zoom}
          disabled={isProcessing}
          onChange={(e) => setZoom(Number(e.target.value))}
          aria-label="Atur zoom foto"
          className="h-2 w-full cursor-pointer accent-brown-dark"
        />

        <button
          type="button"
          onClick={handleZoomIn}
          disabled={isProcessing || zoom >= MAX_ZOOM}
          aria-label="Perbesar foto"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-brown-dark transition-colors hover:bg-honey-pale disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ZoomIn className="h-4 w-4" aria-hidden="true" />
        </button>

        <span className="min-w-[44px] text-right text-[13px] font-bold tabular-nums text-brown-dark">
          {Math.round(zoom * 100)}%
        </span>

        <button
          type="button"
          onClick={handleReset}
          disabled={isProcessing}
          aria-label="Reset posisi dan zoom"
          title="Reset posisi"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-brown-medium transition-colors hover:bg-honey-pale hover:text-brown-dark disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {error && (
        <p className="text-center text-[14px] font-bold text-status-error" role="alert">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isProcessing}
        >
          Batal
        </Button>
        <Button
          type="button"
          variant="dark"
          onClick={() => croppedAreaPixels && onConfirm(croppedAreaPixels)}
          disabled={isProcessing || !croppedAreaPixels}
        >
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>{isProcessing ? 'Memproses...' : 'Terapkan Foto'}</span>
          </span>
        </Button>
      </div>
    </div>
  );
}
