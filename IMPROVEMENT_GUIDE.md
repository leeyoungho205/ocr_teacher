# 🚀 안전한 개선 작업 가이드

## 핵심 원리

### 문제 상황
```
코드 수정 → 배포 → 문제 발생 → 어떻게 되돌리지? 😱
```

### 해결 방법
```
Git 버전 관리 + 브랜치 전략 + Preview 배포
```

## 방법 1: Git 브랜치 전략 (가장 안전)

### 원리
```
main 브랜치 (안정 버전)
    │
    ├─ feature/새기능 (실험적 작업)
    ├─ feature/다른기능 (동시 작업)
    └─ hotfix/긴급수정 (긴급 버그 수정)
```

### 실전 예시

#### 시나리오: UI 개선 작업

```bash
# 1. 현재 안정 버전 확인
git status
git log --oneline  # 최근 커밋 확인

# 2. 새 브랜치 생성
git checkout -b feature/improve-ui

# 3. UI 수정 작업
# ... src/view/HandwritingTutorView.tsx 수정 ...

# 4. 커밋
git add src/view/HandwritingTutorView.tsx
git commit -m "feat: UI 레이아웃 개선"

# 5. 로컬 테스트
npm run dev
# 또는
vercel dev

# 6. 문제 없으면 GitHub 푸시
git push origin feature/improve-ui

# 7. Vercel이 자동으로 Preview URL 생성
# Preview URL에서 테스트

# 8. ✅ 문제 없으면 main에 병합
git checkout main
git merge feature/improve-ui
git push origin main  # 자동으로 Production 배포

# 9. ❌ 문제 있으면 브랜치에서 수정
git checkout feature/improve-ui
# ... 수정 ...
git commit -m "fix: UI 버그 수정"
git push origin feature/improve-ui
```

## 방법 2: Vercel Preview Deployments (추천!)

### 원리
```
GitHub 브랜치 푸시
    ↓
Vercel이 자동 감지
    ↓
Preview URL 자동 생성
    ↓
테스트 후 문제 없으면 Production 배포
```

### 장점
- **실제 서비스에 영향 없음**: Preview는 별도 URL
- **여러 기능 동시 테스트**: 브랜치마다 Preview URL 생성
- **팀 협업**: Preview URL 공유하여 리뷰 가능
- **자동 롤백**: 문제 있으면 브랜치만 삭제

### 설정 방법

1. **GitHub 저장소 생성**
   ```bash
   # GitHub에서 새 저장소 생성 후
   git remote add origin https://github.com/사용자명/ocr_teacher.git
   git push -u origin main
   ```

2. **Vercel에 GitHub 연결**
   - Vercel 대시보드 → Settings → Git
   - GitHub 저장소 연결
   - 자동 배포 활성화

3. **이제부터 자동 배포!**
   ```bash
   git checkout -b feature/새기능
   # ... 작업 ...
   git push origin feature/새기능
   # → 자동으로 Preview URL 생성!
   ```

## 방법 3: Vercel 대시보드 롤백 (가장 빠름)

### 원리
```
Vercel은 모든 배포 버전을 저장
    ↓
이전 버전 선택
    ↓
"Promote to Production" 클릭
    ↓
5분 안에 롤백 완료!
```

### 실전 사용법

1. **Vercel 대시보드 접속**
   - https://vercel.com → 프로젝트 선택

2. **Deployments 탭**
   - 모든 배포 이력 확인 가능
   - 각 배포의 상태, 시간, 커밋 메시지 표시

3. **롤백 실행**
   - 이전 안정 버전 선택
   - "..." 메뉴 → "Promote to Production"
   - 즉시 이전 버전으로 복구

### 장점
- **가장 빠름**: 5분 안에 완료
- **Git 불필요**: Git 없이도 가능
- **안전함**: 코드 변경 없이 배포만 변경

## 방법 4: Git Revert (코드 레벨 롤백)

### 원리
```
문제 있는 커밋을 취소하는 새 커밋 생성
    ↓
이전 버전으로 되돌리면서 히스토리 유지
```

### 사용법

```bash
# 1. 문제 있는 커밋 찾기
git log --oneline

# 2. 해당 커밋 취소 (새 커밋 생성)
git revert 커밋해시

# 3. GitHub 푸시
git push origin main
```

### 장점
- 히스토리가 깔끔하게 유지됨
- 언제든지 다시 되돌릴 수 있음

## 실전 워크플로우 (추천)

### 일상적인 개선 작업

```bash
# 1. 작업 시작 전
git checkout main
git pull origin main  # 최신 버전 가져오기

# 2. 새 브랜치 생성
git checkout -b feature/작업내용

# 3. 작업 및 커밋
# ... 코드 수정 ...
git add .
git commit -m "feat: 작업 내용 설명"

# 4. GitHub 푸시 (Preview 배포)
git push origin feature/작업내용

# 5. Preview URL에서 테스트
# ✅ OK → main에 병합
git checkout main
git merge feature/작업내용
git push origin main

# ❌ 문제 → 브랜치에서 수정
git checkout feature/작업내용
# ... 수정 ...
git commit -m "fix: 문제 수정"
git push origin feature/작업내용
```

### 긴급 버그 수정

```bash
# 1. hotfix 브랜치 생성
git checkout -b hotfix/버그수정

# 2. 긴급 수정
# ... 수정 ...

# 3. 즉시 배포
git commit -m "fix: 긴급 버그 수정"
git push origin hotfix/버그수정
git checkout main
git merge hotfix/버그수정
git push origin main
```

## 체크리스트

### 작업 전
- [ ] `git status`로 현재 상태 확인
- [ ] `git pull`로 최신 버전 가져오기
- [ ] 새 브랜치 생성 (`feature/작업내용`)

### 작업 중
- [ ] 작은 단위로 자주 커밋
- [ ] 의미 있는 커밋 메시지 작성
- [ ] 로컬에서 `vercel dev`로 테스트

### 배포 전
- [ ] Preview 배포에서 테스트
- [ ] 브라우저 개발자 도구로 오류 확인
- [ ] 실제 이미지로 테스트

### 배포 후
- [ ] Production에서 최종 확인
- [ ] 문제 발견 시 즉시 롤백 (Vercel 대시보드)

## 롤백 방법 비교

| 방법 | 속도 | 안전성 | 복잡도 | 추천도 |
|------|------|--------|--------|--------|
| Vercel 대시보드 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Git Revert | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| Git Reset | ⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |

**가장 추천: Vercel 대시보드 롤백**

## GitHub 저장소 연결하기

### 1. GitHub에서 저장소 생성
1. https://github.com 접속
2. "New repository" 클릭
3. 저장소 이름: `ocr_teacher`
4. Public 또는 Private 선택
5. "Create repository" 클릭

### 2. 로컬 저장소 연결

```bash
# GitHub 저장소 URL 복사 후
git remote add origin https://github.com/사용자명/ocr_teacher.git

# 첫 푸시
git push -u origin main
```

### 3. Vercel에 연결
1. Vercel 대시보드 → Settings → Git
2. "Connect Git Repository" 클릭
3. GitHub 저장소 선택
4. 자동 배포 활성화

## 자주 하는 실수와 해결법

### 실수 1: main 브랜치에서 직접 작업
**문제**: 실수로 잘못된 코드가 바로 배포됨

**해결**: 항상 새 브랜치에서 작업
```bash
git checkout -b feature/작업내용
```

### 실수 2: 커밋 메시지가 불명확
**문제**: 나중에 무엇을 수정했는지 기억 안 남

**해결**: 명확한 커밋 메시지
```bash
# 나쁜 예
git commit -m "수정"

# 좋은 예
git commit -m "feat: OCR 인식률 개선 - 숫자 화이트리스트 확장"
```

### 실수 3: 테스트 없이 배포
**문제**: Production에서 버그 발견

**해결**: Preview 배포에서 먼저 테스트
```bash
git push origin feature/작업내용
# → Preview URL에서 테스트 후 main에 병합
```

## 요약

### 안전한 개선 작업의 핵심
1. **브랜치 사용**: main은 항상 안정 버전 유지
2. **Preview 배포**: 실제 서비스에 영향 없이 테스트
3. **작은 단위 커밋**: 문제 발생 시 정확히 찾기 쉬움
4. **롤백 준비**: 항상 빠르게 되돌릴 수 있는 방법 준비

### 추천 워크플로우
```
작업 시작
    ↓
브랜치 생성
    ↓
작업 및 커밋
    ↓
Preview 배포
    ↓
테스트
    ↓
✅ OK → main 병합
❌ 문제 → 브랜치에서 수정
```

이제 안전하게 개선 작업을 할 수 있습니다! 🎉


