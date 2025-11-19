// 한글 주석: 이미지를 Base64로 변환합니다.
async function fileToBase64(file: File): Promise<{ data: string; mimeType: string }> {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return { data: await base64EncodedDataPromise, mimeType: file.type };
}

type AnalyzeOptions = {
  model?: string;
  temperature?: number;
  ocrText?: string;
};

// 한글 주석: 프록시 API를 통해 Gemini 분석을 요청합니다.
export async function analyzeHandwritingApi(
  imageFile: File,
  subject: string, // 수학 과목/단원 정보
  additionalPrompt: string,
  options: AnalyzeOptions = {}
): Promise<string> {
  // 이미지를 Base64로 변환
  const { data: imageBase64, mimeType } = await fileToBase64(imageFile);

  // 프록시 API 호출
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      imageBase64,
      mimeType,
      subject,
      additionalPrompt,
      model: options.model || 'gemini-2.5-flash',
      temperature: options.temperature ?? 0.3,
      ocrText: options.ocrText,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  const result = await response.json();
  return result.text || '';
}

