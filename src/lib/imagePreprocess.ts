// 이미지 전처리: 회전, 리사이즈
// 한글 주석: 이미지를 회전하고 적절한 크기로 리사이즈합니다.

export interface PreprocessResult {
  processedBlob: Blob;
  processedFile: File;
  dataUrl: string;
  isLandscape: boolean; // 가로 방향인지 여부
}

// 한글 주석: 이미지를 회전 각도에 따라 회전하고 적절한 크기로 리사이즈하여 전처리합니다.
export async function preprocessImage(
  file: File,
  options?: { maxSize?: number; jpegQuality?: number; rotationAngle?: number }
): Promise<PreprocessResult> {
  const maxSize = options?.maxSize ?? 2000; // 긴 변 최대 2000px
  const jpegQuality = options?.jpegQuality ?? 0.85;
  const rotationAngle = options?.rotationAngle ?? 0; // 회전 각도: 0, 90, 180, 270

  const img = await loadImageFromFile(file);
  
  // 회전 각도에 따라 캔버스 크기 결정
  let canvasWidth = img.width;
  let canvasHeight = img.height;
  
  if (rotationAngle === 90 || rotationAngle === 270) {
    // 90도 또는 270도 회전 시 가로/세로 교환
    canvasWidth = img.height;
    canvasHeight = img.width;
  }
  
  // 캔버스 생성
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  
  // 회전에 따른 크기 정규화
  const normalizedSize = normalizeSize(canvasWidth, canvasHeight, maxSize);
  canvas.width = normalizedSize.width;
  canvas.height = normalizedSize.height;
  
  // 회전 변환 적용
  ctx.save();
  
  // 회전 중심을 캔버스 중앙으로 이동
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotationAngle * Math.PI) / 180);
  
  // 원본 이미지 크기로 그리기 (회전 후 크기 조정)
  const drawWidth = rotationAngle === 90 || rotationAngle === 270 ? normalizedSize.height : normalizedSize.width;
  const drawHeight = rotationAngle === 90 || rotationAngle === 270 ? normalizedSize.width : normalizedSize.height;
  
  ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  ctx.restore();

  const dataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
  const processedBlob = await (await fetch(dataUrl)).blob();
  const processedFile = new File([processedBlob], file.name.replace(/\.[^.]+$/, '') + '-processed.jpg', {
    type: 'image/jpeg',
  });

  return { processedBlob, processedFile, dataUrl, isLandscape: canvas.width > canvas.height };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = reject;
    img.src = url;
  });
}

function normalizeSize(w: number, h: number, maxSize: number) {
  const scale = Math.min(1, maxSize / Math.max(w, h));
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}

