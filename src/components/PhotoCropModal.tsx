import { useEffect, useRef, useState } from 'react';
import { Check, Move, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { renderCroppedPortrait, type PhotoCropState } from '@/src/lib/photoUtils';

interface PhotoCropModalProps {
  sourceDataUrl: string;
  onConfirm: (croppedDataUrl: string) => void;
  onCancel: () => void;
}

export function PhotoCropModal({
  sourceDataUrl,
  onConfirm,
  onCancel,
}: PhotoCropModalProps) {
  const [crop, setCrop] = useState<PhotoCropState>({
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
  });
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Live render on canvas so preview matches cropped output 100%
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (!active || !previewCanvasRef.current) return;
      const canvas = previewCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#F3F4F6';
      ctx.fillRect(0, 0, w, h);

      const targetAspect = w / h;
      const imgAspect = img.naturalWidth / img.naturalHeight;
      let baseW = w;
      let baseH = h;
      if (imgAspect > targetAspect) {
        baseH = h;
        baseW = baseH * imgAspect;
      } else {
        baseW = w;
        baseH = baseW / imgAspect;
      }

      const dw = baseW * crop.zoom;
      const dh = baseH * crop.zoom;
      const maxSX = Math.max(0, (dw - w) / 2);
      const maxSY = Math.max(0, (dh - h) / 2);
      const x = (w - dw) / 2 + (crop.offsetX / 100) * maxSX;
      const y = (h - dh) / 2 + (crop.offsetY / 100) * maxSY;
      ctx.drawImage(img, x, y, dw, dh);
    };
    img.src = sourceDataUrl;
    return () => {
      active = false;
    };
  }, [sourceDataUrl, crop]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: crop.offsetX,
      origY: crop.offsetY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setCrop((prev) => ({
      ...prev,
      offsetX: Math.max(-100, Math.min(100, dragRef.current!.origX + dx * 0.9)),
      offsetY: Math.max(-100, Math.min(100, dragRef.current!.origY + dy * 0.9)),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleSave = async () => {
    setProcessing(true);
    setError('');
    try {
      const result = await renderCroppedPortrait(sourceDataUrl, crop, 360, 450);
      onConfirm(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao recortar foto.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-[#E4E8E5] max-w-md w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4E8E5] flex items-center justify-between">
          <div>
            <h3 className="font-display text-[17px] font-semibold text-[#0B0F0D]">
              Ajustar foto profissional
            </h3>
            <p className="text-[12px] text-[#64706A]">
              Arraste para enquadrar ou use os controles abaixo
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer w-8 h-8 rounded-lg flex items-center justify-center text-[#535E58] hover:bg-[#F7F8F7]"
            aria-label="Fechar editor de foto"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-col items-center">
            <div className="relative rounded-lg overflow-hidden border border-[#D4DCD7] bg-[#F3F4F6] cursor-move select-none">
              <canvas
                ref={previewCanvasRef}
                width={240}
                height={300}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="block touch-none"
              />
              <div className="pointer-events-none absolute inset-0 border border-white/50 rounded-lg" />
            </div>
            <p className="mt-2.5 text-[12px] text-[#64706A] inline-flex items-center gap-1.5">
              <Move className="w-3.5 h-3.5" />
              Arraste a imagem para centralizar o rosto
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between text-[12px] font-medium text-[#37413C] mb-1">
                <span className="inline-flex items-center gap-1.5">
                  <ZoomOut className="w-3.5 h-3.5" />
                  Zoom
                </span>
                <span className="font-mono tabular-nums">{crop.zoom.toFixed(2)}×</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={1}
                  max={2.6}
                  step={0.05}
                  value={crop.zoom}
                  onChange={(e) => setCrop((p) => ({ ...p, zoom: Number(e.target.value) }))}
                  className="w-full accent-[#15803D]"
                />
                <ZoomIn className="w-3.5 h-3.5 text-[#535E58] shrink-0" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] text-[#535E58] mb-1">
                  Horizontal
                </label>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  step={1}
                  value={crop.offsetX}
                  onChange={(e) => setCrop((p) => ({ ...p, offsetX: Number(e.target.value) }))}
                  className="w-full accent-[#15803D]"
                />
              </div>
              <div>
                <label className="block text-[12px] text-[#535E58] mb-1">
                  Vertical
                </label>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  step={1}
                  value={crop.offsetY}
                  onChange={(e) => setCrop((p) => ({ ...p, offsetY: Number(e.target.value) }))}
                  className="w-full accent-[#15803D]"
                />
              </div>
            </div>
          </div>

          {error && (
            <p className="text-[13px] text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        <div className="px-6 py-4 bg-[#F7F8F7] border-t border-[#E4E8E5] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setCrop({ zoom: 1, offsetX: 0, offsetY: 0 })}
            className="cursor-pointer inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4B5550] hover:text-[#0B0F0D]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Centralizar
          </button>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer px-4 py-2 text-[13px] font-medium text-[#37413C] bg-white border border-[#D4DCD7] rounded-lg hover:bg-[#F7F8F7]"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={handleSave}
              className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] disabled:opacity-60"
            >
              <Check className="w-4 h-4" />
              {processing ? 'Aplicando...' : 'Aplicar recorte'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
