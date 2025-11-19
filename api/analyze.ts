// Vercel 서버리스 함수: Gemini API 프록시
// 한글 주석: 클라이언트에서 이미지와 옵션을 받아 Gemini API를 호출하고 결과를 반환합니다.

import { GoogleGenAI } from '@google/genai';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import dotenv from 'dotenv';
import { existsSync } from 'fs';
import { join } from 'path';

// 로컬 개발 환경에서 .env.local 파일 로드
if (process.env.NODE_ENV !== 'production') {
  const envPath = join(process.cwd(), '.env.local');
  if (existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}

// CORS 헤더 설정
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // OPTIONS 요청 처리 (CORS preflight)
  if (req.method === 'OPTIONS') {
    return res.status(200).json({}).end();
  }

  // POST 요청만 허용
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' }).end();
  }

  try {
    // 환경 변수에서 API 키 가져오기
    const API_KEY = process.env.GEMINI_API_KEY;
    if (!API_KEY) {
      return res
        .status(500)
        .json({ error: 'GEMINI_API_KEY is not configured' })
        .end();
    }

    const ai = new GoogleGenAI({ apiKey: API_KEY });

    // 요청 본문에서 데이터 추출
    const {
      imageBase64,
      mimeType,
      subject,
      additionalPrompt,
      model = 'gemini-2.5-flash',
      temperature = 0.3,
      ocrText,
    } = req.body;

    if (!imageBase64 || !mimeType) {
      return res
        .status(400)
        .json({ error: 'imageBase64 and mimeType are required' })
        .end();
    }

    // 과목/단원 정보가 있을 때와 없을 때 다른 프롬프트 사용
    const subjectContext = subject?.trim()
      ? `이 문제는 ${subject} 영역의 수학 문제입니다.`
      : '이 수학 문제를 분석해주세요.';

    const prompt = `
다음은 학생이 수학 문제를 풀이한 과정이 담긴 사진입니다.

${subjectContext}

**분석 단계:**

0. **출력/인식 원칙 (엄수)**
   - 문제와 풀이를 반드시 문항 단위로 구분하여 추출하고, 각 문항 앞에 (1), (2), (3) 형태로 번호를 붙이세요.
   - 정답 확인은 반드시 각 문항별로 "학생의 최종 답"과 "정답"을 명시하여 비교하고, 판정(정답/오답/부분 점수)을 정확히 표기하세요.
   - 손글씨 숫자 인식에 특히 주의하여, 숫자(예: 1/7, 3/8, 5/6 등)와 기호(+,-,×,÷,=)를 혼동하지 않도록 정확히 판독하세요. 애매하면 [불분명]으로 표시하고 가능한 후보를 제시하세요.

1. **문제 및 풀이 과정 추출**
   - 사진 속의 문제 내용을 정확하게 추출해주세요.
   - 학생이 작성한 풀이 과정의 모든 단계를 순서대로 추출해주세요.
   - 수식, 계산 과정, 그래프 등을 정확하게 인식해주세요.
   - 읽기 어려운 부분이 있다면 [불분명] 표시를 해주세요.

2. **단계별 풀이 과정 분석**
   - 각 단계가 논리적으로 올바른지 평가해주세요.
   - 개념과 공식을 올바르게 사용했는지 확인해주세요.
   - 계산 오류나 실수가 있는지 세밀하게 체크해주세요.

3. **오류 및 개선점 파악**
   - 오류가 발생한 지점을 정확히 찾아주세요.
   - 오류의 원인을 분석해주세요 (계산 실수, 개념 오해, 공식 오용 등).
   - 각 오류에 대한 올바른 풀이 방법을 제시해주세요.

4. **정답 확인 및 풀이 평가**
   - 최종 답이 정확한지 판단해주세요.
   - 풀이 과정의 완성도를 평가해주세요.
   - 더 효율적이거나 간단한 풀이 방법이 있는지 제안해주세요.

5. **개념 이해도 평가**
   - 학생이 해당 수학 개념을 이해하고 있는지 평가해주세요.
   - 개념 이해가 부족한 부분이 있다면 보완 방법을 제시해주세요.

${additionalPrompt ? `\n**추가 요청사항:**\n${additionalPrompt}\n` : ''}

**결과 형식:** (마크다운 사용, LaTeX 수식은 \\( \\) 또는 \\(\\[ \\]\\) 형식 사용)

## 📋 문제 및 풀이 과정

### 문제
[추출한 문제 내용]

### 학생의 풀이 과정
[단계별로 추출한 풀이 과정]

## ✅ 정답 확인

**정답 여부**: [정답 / 오답 / 부분 점수 가능]

**최종 답안**: [학생의 최종 답 vs 정답 비교]

## 📊 단계별 풀이 평가

### 각 단계 분석
1. **[단계 1]**: [올바름/오류] - [설명]
2. **[단계 2]**: [올바름/오류] - [설명]
3. ... (각 단계별로 상세히 평가)

## 🎯 오류 분석 및 개선

### 발견된 오류
- **오류 위치**: [어느 단계에서 발생했는지]
- **오류 내용**: [무엇이 잘못되었는지]
- **오류 원인**: [왜 이런 오류가 발생했는지 분석]
- **올바른 풀이**: [정확한 풀이 방법 제시]

## 💡 더 나은 풀이 방법

[더 효율적이거나 간단한 풀이 방법이 있다면 제시해주세요]

## 📚 개념 이해도 평가

### 잘 이해한 부분
- [구체적인 개념이나 방법]

### 보완이 필요한 부분
- [개념 이해가 부족한 부분과 보완 방법]

## 🌟 칭찬할 점

[학생이 잘한 부분을 구체적으로 칭찬해주세요. 격려의 어조로 작성해주세요.]

## 🎯 다음 학습 팁

[학생이 다음에 같은 유형의 문제를 풀 때 적용할 수 있는 실용적인 조언 2-3개]
`;

    // 모델 이름 검증 및 fallback
    let modelName = model;
    const supportedModels = [
      'gemini-2.5-flash',
      'gemini-2.0-flash-exp',
      'gemini-1.5-flash',
      'gemini-1.5-pro',
    ];
    if (!supportedModels.includes(modelName)) {
      modelName = 'gemini-2.5-flash';
    }

    // Gemini API 호출
    const contents: any[] = [
      { inlineData: { data: imageBase64, mimeType } },
    ];

    if (ocrText) {
      contents.push({ text: `[OCR 텍스트 참조]\n${ocrText}` });
    }

    contents.push({ text: prompt });

    try {
      const result = await ai.models.generateContent({
        model: modelName,
        config: {
          thinkingConfig: { thinkingBudget: 0 },
          temperature: typeof temperature === 'number' ? temperature : 0.3,
        },
        contents,
      });

      const text = result.text ?? '';

      // CORS 헤더와 함께 성공 응답 반환
      return res
        .status(200)
        .setHeader('Access-Control-Allow-Origin', '*')
        .json({ text })
        .end();
    } catch (error: any) {
      // 모델을 찾을 수 없는 경우 fallback 모델로 재시도
      if (error?.error?.code === 404 && modelName !== 'gemini-2.5-flash') {
        console.warn(
          `모델 ${modelName}을 찾을 수 없습니다. gemini-2.5-flash로 재시도합니다.`
        );

        const result = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          config: {
            thinkingConfig: { thinkingBudget: 0 },
            temperature: typeof temperature === 'number' ? temperature : 0.3,
          },
          contents,
        });

        const text = result.text ?? '';

        return res
          .status(200)
          .setHeader('Access-Control-Allow-Origin', '*')
          .json({ text })
          .end();
      }

      throw error;
    }
  } catch (error: any) {
    console.error('Gemini API 오류:', error);
    return res
      .status(500)
      .setHeader('Access-Control-Allow-Origin', '*')
      .json({
        error: error?.message || '알 수 없는 오류가 발생했습니다.',
      })
      .end();
  }
}

