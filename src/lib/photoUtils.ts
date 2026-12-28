export interface PhotoCropState {
  zoom: number;    // 1 to 3
  offsetX: number; // -100 to 100
  offsetY: number; // -100 to 100
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    reader.readAsDataURL(file);
  });
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao carregar imagem para recorte.'));
    img.src = src;
  });
}

/**
 * Generates a crisp cropped portrait JPEG guaranteed under Firestore 200KB limit
 * while keeping high visual quality for A4 PDF printing (360×450px @ ~25-55KB).
 */
export async function renderCroppedPortrait(
  sourceDataUrl: string,
  crop: PhotoCropState,
  outputWidth = 360,
  outputHeight = 450
): Promise<string> {
  const img = await loadImageElement(sourceDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = outputWidth;
  canvas.height = outputHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Navegador não suporta processamento de imagem.');

  ctx.fillStyle = '#F3F4F6';
  ctx.fillRect(0, 0, outputWidth, outputHeight);

  const targetAspect = outputWidth / outputHeight;
  const imgAspect = img.naturalWidth / img.naturalHeight;

  let baseDrawWidth = outputWidth;
  let baseDrawHeight = outputHeight;

  if (imgAspect > targetAspect) {
    baseDrawHeight = outputHeight;
    baseDrawWidth = baseDrawHeight * imgAspect;
  } else {
    baseDrawWidth = outputWidth;
    baseDrawHeight = baseDrawWidth / imgAspect;
  }

  const drawWidth = baseDrawWidth * crop.zoom;
  const drawHeight = baseDrawHeight * crop.zoom;

  const maxShiftX = Math.max(0, (drawWidth - outputWidth) / 2);
  const maxShiftY = Math.max(0, (drawHeight - outputHeight) / 2);

  const shiftX = (crop.offsetX / 100) * maxShiftX;
  const shiftY = (crop.offsetY / 100) * maxShiftY;

  const x = (outputWidth - drawWidth) / 2 + shiftX;
  const y = (outputHeight - drawHeight) / 2 + shiftY;

  ctx.drawImage(img, x, y, drawWidth, drawHeight);

  // Compress gracefully until under 160KB string length (safe margin below 200KB rule)
  let quality = 0.86;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);
  while (dataUrl.length > 160000 && quality > 0.45) {
    quality -= 0.1;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  return dataUrl;
}

/**
 * Compresses an uploaded logo (PNG/JPG/SVG) to fit cleanly under 160KB for admin branding.
 */
export async function compressLogoFile(file: File): Promise<string> {
  const raw = await readFileAsDataUrl(file);
  if (file.type === 'image/svg+xml' && raw.length < 150000) {
    return raw;
  }
  const img = await loadImageElement(raw);
  const maxDim = 480;
  let w = img.naturalWidth;
  let h = img.naturalHeight;
  if (w > maxDim || h > maxDim) {
    if (w >= h) {
      h = Math.round((h * maxDim) / w);
      w = maxDim;
    } else {
      w = Math.round((w * maxDim) / h);
      h = maxDim;
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Falha ao processar logo.');
  ctx.drawImage(img, 0, 0, w, h);
  let dataUrl = canvas.toDataURL('image/png');
  if (dataUrl.length > 160000) {
    dataUrl = canvas.toDataURL('image/jpeg', 0.82);
  }
  return dataUrl;
}

export function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
