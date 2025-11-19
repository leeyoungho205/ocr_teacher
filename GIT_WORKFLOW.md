# 🔄 Git 워크플로우 가이드

## 기본 원리

### Git이란?
- 코드 변경 이력을 저장하는 버전 관리 시스템
- 언제든지 이전 버전으로 되돌릴 수 있음
- 여러 사람이 동시에 작업해도 충돌 없이 병합 가능

### 핵심 개념
```
작업 디렉토리 (Working Directory)
    ↓ git add
스테이징 영역 (Staging Area)
    ↓ git commit
로컬 저장소 (Local Repository)
    ↓ git push
원격 저장소 (Remote Repository - GitHub)
```

## 안전한 개선 작업 워크플로우

### 1. 새 기능 개발 전

```bash
# 현재 상태 확인
git status

# 최신 상태로 업데이트
git pull origin main
```

### 2. 새 브랜치 생성 (안전한 작업 공간)

```bash
# 새 기능 브랜치 생성
git checkout -b feature/새기능이름

# 예시:
git checkout -b feature/improve-ocr
git checkout -b feature/add-statistics
```

**원리:**
- `main` 브랜치는 항상 안정적인 버전 유지
- 새 브랜치에서 실험적 작업 가능
- 문제 발생 시 `main`으로 쉽게 돌아갈 수 있음

### 3. 작업 및 커밋

```bash
# 파일 수정 후
git add .
git commit -m "설명: 무엇을 개선했는지"

# 예시:
git commit -m "feat: OCR 인식률 개선"
git commit -m "fix: 이미지 회전 버그 수정"
git commit -m "style: UI 개선"
```

**커밋 메시지 규칙:**
- `feat:` 새로운 기능
- `fix:` 버그 수정
- `style:` UI/스타일 변경
- `refactor:` 코드 리팩토링
- `docs:` 문서 수정

### 4. 테스트 및 확인

```bash
# 로컬에서 테스트
npm run dev
# 또는
vercel dev
```

### 5. GitHub에 푸시 (Preview 배포)

```bash
# GitHub 저장소 연결 (처음 한 번만)
git remote add origin https://github.com/사용자명/저장소명.git

# 브랜치 푸시
git push origin feature/새기능이름
```

**Vercel 자동 Preview 배포:**
- GitHub에 푸시하면 자동으로 Preview URL 생성
- 실제 서비스에 영향 없이 테스트 가능
- 문제 발견 시 브랜치만 삭제하면 됨

### 6. 안정적이면 메인에 병합

```bash
# main 브랜치로 전환
git checkout main

# 새 기능 브랜치 병합
git merge feature/새기능이름

# GitHub에 푸시 (자동으로 Production 배포)
git push origin main
```

## 롤백 방법

### 방법 1: 이전 커밋으로 되돌리기

```bash
# 커밋 히스토리 확인
git log --oneline

# 특정 커밋으로 되돌리기
git reset --hard 커밋해시

# 예시:
git reset --hard abc1234
```

### 방법 2: 특정 파일만 되돌리기

```bash
# 특정 파일을 이전 버전으로
git checkout 커밋해시 -- 파일경로

# 예시:
git checkout HEAD~1 -- src/lib/gemini.ts
```

### 방법 3: Vercel 대시보드에서 롤백

1. Vercel 대시보드 → Deployments
2. 이전 배포 버전 선택
3. "..." 메뉴 → "Promote to Production"

**가장 안전한 방법!**

## 실전 워크플로우 예시

### 시나리오: OCR 개선 작업

```bash
# 1. 현재 상태 저장
git add .
git commit -m "현재 안정 버전"

# 2. 새 브랜치 생성
git checkout -b feature/improve-ocr

# 3. OCR 코드 수정
# ... src/lib/ocr.ts 수정 ...

# 4. 커밋
git add src/lib/ocr.ts
git commit -m "feat: OCR 인식률 개선 - 화이트리스트 확장"

# 5. GitHub 푸시 (Preview 배포)
git push origin feature/improve-ocr

# 6. Preview URL에서 테스트
# ✅ 문제 없으면:
git checkout main
git merge feature/improve-ocr
git push origin main

# ❌ 문제 있으면:
git checkout main  # main으로 돌아가기
# feature/improve-ocr 브랜치는 그대로 두고 나중에 수정
```

## Vercel Preview Deployments 활용

### 원리
```
GitHub 브랜치 → Vercel이 감지 → 자동으로 Preview 배포
```

### 장점
- 실제 서비스에 영향 없음
- 여러 기능을 동시에 테스트 가능
- 팀원들과 공유하여 리뷰 가능

### 설정 방법
1. Vercel 대시보드 → Settings → Git
2. GitHub 저장소 연결
3. 자동으로 Preview 배포 활성화

## 체크리스트

### 작업 전
- [ ] `git status`로 현재 상태 확인
- [ ] `git pull`로 최신 버전 가져오기
- [ ] 새 브랜치 생성

### 작업 중
- [ ] 작은 단위로 자주 커밋
- [ ] 의미 있는 커밋 메시지 작성
- [ ] 로컬에서 테스트

### 배포 전
- [ ] Preview 배포에서 테스트
- [ ] 문제 없으면 main에 병합
- [ ] 문제 있으면 브랜치에서 수정

### 배포 후
- [ ] Production에서 최종 확인
- [ ] 문제 발견 시 즉시 롤백

## 긴급 롤백 (5분 안에)

```bash
# 1. Vercel 대시보드 접속
# 2. Deployments 탭
# 3. 이전 버전 찾기
# 4. "Promote to Production" 클릭
# 완료!
```

또는 Git으로:
```bash
git revert HEAD  # 마지막 커밋 취소
git push origin main
```

