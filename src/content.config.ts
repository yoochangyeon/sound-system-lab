import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 강의 원고. 폴더 = 주차(w1~w6) 또는 심화(advanced), 파일명 앞 번호 = 순서. 과정은 docs/curriculum.md.
const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    part: z.enum(['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'advanced']),
    order: z.number(),
    summary: z.string(),
    /** 이 레슨이 끝나면 할 수 있는 것(커리큘럼 5장 「목표」). 홈과 레슨 첫 카드에 보인다 */
    goal: z.string().optional(),
    /** 이 레슨이 답하는 현장 질문(봉사자의 말, '~요' 체). 레슨 첫 화면과 FAQ 구조화 데이터에 쓴다. answer와 같이 쓴다 */
    question: z.string().optional(),
    /** question에 대한 한두 문장 답('~한다' 체). 사실은 이 레슨 본문을 벗어나지 않는다 */
    answer: z.string().optional(),
    /** 홈 레슨 카드에 보이는 핵심 키워드, 두 개까지 */
    topics: z.array(z.string()).max(2).default([]),
    minutes: z.number().default(15),
    draft: z.boolean().default(false),
  }),
});

export const collections = { lessons };
