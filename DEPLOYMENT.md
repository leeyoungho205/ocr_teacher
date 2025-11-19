# 🚀 Vercel 배포 가이드

## 1. 환경 변수 설정

### 로컬 테스트
로컬에서는 더 이상 `.env.local`에 `VITE_GEMINI_API_KEY`가 필요 없습니다. (프록시 API에서 처리)

### Vercel 배포 시
1. Vercel 대시보드 → 프로젝트 선택
2. **Settings** → **Environment Variables**
3. 다음 환경 변수 추가:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: Google Gemini API 키
   - **Environment**: Production, Preview, Development 모두 선택

## 2. 로컬 테스트

### Vercel CLI로 로컬 테스트
```bash
vercel dev
```

이 명령어는 Vercel 환경을 시뮬레이션하여 로컬에서 API 함수를 테스트할 수 있습니다.

### 일반 개발 서버 (API 함수 테스트 불가)
```bash
npm run dev
```

**주의**: `npm run dev`는 Vite 개발 서버만 실행하므로 `/api/analyze` 엔드포인트가 작동하지 않습니다. 
로컬에서 API를 테스트하려면 반드시 `vercel dev`를 사용하세요.

## 3. 배포

### 첫 배포
```bash
vercel
```

처음 배포 시:
1. 프로젝트 이름 설정
2. 프레임워크 자동 감지 (Vite)
3. 빌드 설정 확인

### 이후 배포
Git에 푸시하면 자동으로 배포됩니다:
```bash
git add .
git commit -m "Deploy to Vercel"
git push
```

또는 수동 배포:
```bash
vercel --prod
```

## 4. 배포 후 확인 사항

1. **환경 변수 확인**
   - Vercel 대시보드에서 `GEMINI_API_KEY`가 설정되어 있는지 확인

2. **API 엔드포인트 테스트**
   - 배포된 URL: `https://your-project.vercel.app`
   - API 엔드포인트: `https://your-project.vercel.app/api/analyze`

3. **프론트엔드 테스트**
   - 이미지 업로드 및 분석 기능이 정상 작동하는지 확인

## 5. 문제 해결

### API 오류 발생 시
- Vercel 대시보드 → **Functions** 탭에서 로그 확인
- 환경 변수가 올바르게 설정되었는지 확인

### CORS 오류
- `api/analyze.ts`에 CORS 헤더가 포함되어 있습니다
- 문제가 지속되면 `vercel.json`의 `rewrites` 설정 확인

### 타임아웃 오류
- `vercel.json`에서 `maxDuration`을 60초로 설정했습니다
- 더 긴 시간이 필요하면 Vercel Pro 플랜 필요

## 6. 보안 주의사항

✅ **올바른 방법**
- API 키는 서버(프록시)에서만 사용
- 환경 변수로 관리

❌ **절대 하지 말아야 할 것**
- 프론트엔드 코드에 API 키 하드코딩
- `.env.local` 파일을 Git에 커밋
- 클라이언트에서 직접 Gemini API 호출

## 7. 비용 관리

- Vercel: 무료 플랜으로 시작 가능
- Gemini API: 사용량에 따라 과금 (무료 할당량 확인)
- 모니터링: Vercel 대시보드에서 사용량 확인

