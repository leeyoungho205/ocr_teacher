import { useState } from 'react';
import { analyzeHandwritingApi } from '@/lib/gemini';
import { preprocessImage } from '@/lib/imagePreprocess';
import { runNumericOcr } from '@/lib/ocr';

export function useHandwritingTutorViewModel() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [genre, setGenre] = useState<string>('');
  const [additionalPrompt, setAdditionalPrompt] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  // 한글 주석: 모델/온도 선택 상태
  const [selectedModel, setSelectedModel] = useState<string>('gemini-2.5-flash');
  const [temperature, setTemperature] = useState<number>(0.3);
  // 한글 주석: 전처리된 이미지 미리보기 및 OCR 결과
  const [processedPreviewUrl, setProcessedPreviewUrl] = useState<string | null>(null);
  const [ocrExtractedText, setOcrExtractedText] = useState<string>('');
  // 한글 주석: 이미지 회전 각도 (0, 90, 180, 270)
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  // 한글 주석: 원본 이미지 미리보기 URL
  const [originalPreviewUrl, setOriginalPreviewUrl] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    // 이전 분석 결과 초기화
    setAnalysisResult('');
    setError(null);
    // 전처리 프리뷰/ocr 초기화
    if (processedPreviewUrl) URL.revokeObjectURL(processedPreviewUrl);
    if (originalPreviewUrl) URL.revokeObjectURL(originalPreviewUrl);
    setProcessedPreviewUrl(null);
    setOriginalPreviewUrl(null);
    setOcrExtractedText('');
    setRotationAngle(0); // 회전 각도 초기화
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setImageFile(file);
      // 원본 이미지 미리보기 생성
      const url = URL.createObjectURL(file);
      setOriginalPreviewUrl(url);
    } else {
      setImageFile(null);
    }
  };

  // 한글 주석: 이미지를 90도 회전합니다.
  const rotateImage = () => {
    setRotationAngle((prev) => (prev + 90) % 360);
  };

  const analyzeHandwriting = async () => {
    if (!imageFile) {
      setError('분석할 이미지를 먼저 업로드해주세요.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResult('');

    try {
      // 1) 사용자가 설정한 회전 각도로 이미지 전처리
      const pp = await preprocessImage(imageFile, { 
        maxSize: 2000, 
        jpegQuality: 0.85,
        rotationAngle 
      });
      setProcessedPreviewUrl(pp.dataUrl);

      // 2) OCR 실행 (숫자/기호 화이트리스트)
      const ocr = await runNumericOcr(pp.processedFile);
      const ocrText = ocr.text;
      setOcrExtractedText(ocrText);

      // 3) 추가 프롬프트 보강: OCR 텍스트 제공 및 교차검증 요청
      const augmentedPrompt = `${additionalPrompt}\n\n[OCR 추출 텍스트 - 참고용]\n${ocrText}\n\n- 위 OCR 텍스트와 이미지 인식 결과가 다르면 둘 다 표기하고, 숫자/기호 혼동(1↔7,3↔8,5↔6,×↔x,÷↔/)에 유의하여 [불분명]으로 표시하고 후보를 제시하세요.`;

      // 4) Gemini 호출 (전처리된 이미지 사용, 모델/temperature 옵션 반영)
      const result = await analyzeHandwritingApi(
        pp.processedFile,
        genre,
        augmentedPrompt,
        {
          model: selectedModel,
          temperature,
          ocrText,
        }
      );
      setAnalysisResult(result);
    } catch (e) {
      const errorMessage =
        e instanceof Error ? e.message : '알 수 없는 오류가 발생했습니다.';
      setError(`분석 중 오류 발생: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    imageFile,
    setGenre,
    setAdditionalPrompt,
    selectedModel,
    setSelectedModel,
    temperature,
    setTemperature,
    processedPreviewUrl,
    originalPreviewUrl,
    ocrExtractedText,
    rotationAngle,
    analysisResult,
    isLoading,
    error,
    handleFileChange,
    rotateImage,
    analyzeHandwriting,
  };
}
