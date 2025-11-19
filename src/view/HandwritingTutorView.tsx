import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label'; // Label 컴포넌트 임포트
import { ThemeToggle } from '@/components/ui/theme-toggle'; // ThemeToggle 컴포넌트 임포트
import { useHandwritingTutorViewModel } from '@/viewmodel/HandwritingTutorViewModel';
import { Loader2, RotateCw } from 'lucide-react'; // Spinner 대신 Loader2 아이콘 임포트, 회전 아이콘 추가
import ReactMarkdown from 'react-markdown';

export function HandwritingTutorView() {
  const {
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
  } = useHandwritingTutorViewModel();

  return (
    <div className='container mx-auto p-4 md:p-8'>
      <Card className='max-w-2xl mx-auto relative'>
        {/* 우측 상단에 테마 토글 버튼 */}
        <div className='absolute top-4 right-4 z-50'>
          <ThemeToggle />
        </div>
        <CardHeader>
          <CardTitle className='text-2xl font-bold text-center'>
            📐 수학 문제 풀이 분석 AI
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex flex-col gap-6'>
            <div className='flex flex-col gap-4'>
              {' '}
              {/* 기존 grid w-full items-center gap-1.5 대신 flex flex-col gap-4로 변경 */}
              <div className='grid w-full items-center gap-1.5'>
                <Label htmlFor='genre'>수학 과목/단원 (선택 사항)</Label>
                <Input
                  id='genre'
                  type='text'
                  onChange={(e) => {
                    e.preventDefault();
                    setGenre(e.target.value);
                  }}
                  placeholder='예: 중1-1, 고2 미적분, 초6 분수, 중2 연립방정식'
                />
                <p className='text-sm text-muted-foreground'>
                  수학 과목이나 단원을 입력하면 더 정확한 분석과 피드백을 제공합니다.
                </p>
              </div>
              <div className='grid w-full items-center gap-1.5'>
                <Label htmlFor='picture'>수학 문제 풀이 이미지 업로드</Label>
                <Input
                  id='picture'
                  type='file'
                  accept='image/*'
                  onChange={handleFileChange}
                  disabled={isLoading}
                />
                <p className='text-sm text-muted-foreground'>
                  분석하고 싶은 수학 문제 풀이 과정이 담긴 이미지를 업로드하세요.
                </p>
              </div>
              <div className='grid w-full items-center gap-1.5'>
                <Label htmlFor='model'>모델 선택</Label>
                <select
                  id='model'
                  className='flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm'
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={isLoading}
                >
                  <option value='gemini-2.5-flash'>gemini-2.5-flash (빠름)</option>
                  <option value='gemini-2.0-flash-exp'>gemini-2.0-flash-exp (정확)</option>
                  <option value='gemini-1.5-flash'>gemini-1.5-flash (균형)</option>
                  <option value='gemini-1.5-pro'>gemini-1.5-pro (고정확, API 지원 확인 필요)</option>
                </select>
                <p className='text-sm text-muted-foreground'>
                  문제 난이도에 따라 모델을 바꿔보세요.
                </p>
              </div>
              <div className='grid w-full items-center gap-1.5'>
                <Label htmlFor='temperature'>Temperature (0.0~1.0)</Label>
                <input
                  id='temperature'
                  type='range'
                  min={0}
                  max={1}
                  step={0.1}
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  disabled={isLoading}
                />
                <p className='text-sm text-muted-foreground'>
                  현재 값: {temperature.toFixed(1)} (수학 문제는 0.2~0.3 권장)
                </p>
              </div>
              <div className='grid w-full items-center gap-1.5'>
                <Label htmlFor='additional-prompt'>
                  추가 프롬프트 (선택 사항)
                </Label>
                <textarea
                  id='additional-prompt'
                  rows={4} // 여러 줄 입력을 위해 rows 속성 추가
                  onChange={(e) => {
                    e.preventDefault();
                    setAdditionalPrompt(e.target.value);
                  }}
                  placeholder='예: 단계별 풀이 과정을 상세히 평가해주세요, 오류가 발생한 지점을 명확히 지적해주세요, 더 효율적인 풀이 방법을 제시해주세요'
                  className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
                />
                <p className='text-sm text-muted-foreground'>
                  AI에게 특별히 요청하고 싶은 분석 내용을 입력하세요.
                </p>
              </div>
            </div>

            <Button
              onClick={analyzeHandwriting}
              disabled={isLoading || !imageFile}
            >
              {isLoading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
              {isLoading ? '분석 중...' : '분석하기'}
            </Button>

            {error && <p className='text-red-500 text-center'>{error}</p>}

            {originalPreviewUrl && !isLoading && (
              <div className='border rounded-lg p-4'>
                <div className='flex items-center justify-between mb-2'>
                  <h3 className='font-semibold'>
                  업로드된 이미지 미리보기:
                </h3>
                  <div className='flex items-center gap-2'>
                    <span className='text-sm text-muted-foreground'>
                      회전: {rotationAngle}°
                    </span>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={rotateImage}
                      disabled={isLoading}
                      className='flex items-center gap-1'
                    >
                      <RotateCw className='h-4 w-4' />
                      90° 회전
                    </Button>
                  </div>
                </div>
                <div className='relative'>
                  <img
                    src={originalPreviewUrl}
                    alt='Uploaded math problem solution'
                    className='rounded-md mx-auto'
                    style={{
                      transform: `rotate(${rotationAngle}deg)`,
                      transition: 'transform 0.3s ease',
                    }}
                  />
                </div>
                <p className='text-sm text-muted-foreground mt-2'>
                  이미지가 올바른 방향인지 확인하고 필요시 회전 버튼을 눌러주세요.
                </p>
              </div>
            )}

            {processedPreviewUrl && (
              <div className='border rounded-lg p-4'>
                <h3 className='font-semibold mb-2'>전처리된 이미지 미리보기:</h3>
                <p className='text-sm text-muted-foreground mb-2'>
                  회전 및 리사이즈가 적용된 이미지입니다.
                </p>
                <img
                  src={processedPreviewUrl}
                  alt='Processed preview'
                  className='rounded-md mx-auto'
                />
              </div>
            )}

            {ocrExtractedText && (
              <Card>
                <CardHeader>
                  <CardTitle>OCR 추출 텍스트 (숫자/기호 우선)</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className='whitespace-pre-wrap text-sm bg-muted p-3 rounded'>{ocrExtractedText}</pre>
                </CardContent>
              </Card>
            )}

            {analysisResult && (
              <Card>
                <CardHeader>
                  <CardTitle>수학 문제 풀이 분석 결과</CardTitle>
                </CardHeader>
                <CardContent className='prose dark:prose-invert max-w-none'>
                  <ReactMarkdown>{analysisResult}</ReactMarkdown>
                </CardContent>
              </Card>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
