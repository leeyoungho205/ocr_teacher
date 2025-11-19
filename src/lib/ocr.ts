import Tesseract from 'tesseract.js';

export interface OcrResult {
  text: string;
  confidence: number; // 평균 신뢰도(0~100)
}

// 한글 주석: 숫자/수학 기호 인식에 초점을 둔 OCR을 수행합니다.
export async function runNumericOcr(file: File): Promise<OcrResult> {
  const worker = await Tesseract.createWorker('eng');
  try {
    // 화이트리스트: 숫자/기호 위주
    await worker.setParameters({
      tessedit_char_whitelist: '0123456789+-×x*/÷=/()[]{}^.,:\n ',
      preserve_interword_spaces: '1',
    });
    const { data } = await worker.recognize(file);
    const text = (data.text || '').trim();
    // 한글 주석: 신뢰도 계산 (words가 없을 수 있으므로 안전하게 처리)
    const words = (data as any).words || [];
    const confidences = words.map((w: any) => w.confidence || 0).filter((c: number) => c > 0);
    const confidence = averageConfidence(confidences);
    return { text, confidence };
  } finally {
    await worker.terminate();
  }
}

function averageConfidence(arr: number[]): number {
  if (!arr.length) return 0;
  const sum = arr.reduce((a, b) => a + b, 0);
  return Math.round((sum / arr.length) * 10) / 10;
}

