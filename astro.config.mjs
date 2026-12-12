// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { lastModified, sourceOf } from './src/lib/modified.ts';

const SITE = 'https://sound.changyeon.dev';

// 2026-12-11 6주 과정 개편: 옛 3장 레슨을 주차 레슨으로 합치고 실습실을 뺐다. 옛 주소는 내용을 이어받은 레슨으로 보낸다.
const moved = {
  '01-basics/01-signal-flow': 'w1/02-booth-tour',
  '01-basics/02-db-gain-staging': 'w3/02-gain-fader',
  '01-basics/03-frequency': 'w5/01-eq',
  '01-basics/04-microphones': 'w2/02-microphones',
  '01-basics/05-speakers-monitors': 'w4/03-feedback',
  '02-processing/01-preamp': 'w3/02-gain-fader',
  '02-processing/02-eq-basics': 'w5/01-eq',
  '02-processing/02-peq-hpf': 'w5/02-eq-controls',
  '02-processing/03-peq-hpf': 'w5/02-eq-controls',
  '02-processing/03-geq-feedback': 'w5/02-eq-controls',
  '02-processing/04-geq-feedback': 'w5/02-eq-controls',
  '02-processing/04-compressor': 'advanced/01-compressor',
  '02-processing/05-compressor': 'advanced/01-compressor',
  '02-processing/05-gate': 'advanced/02-gate',
  '02-processing/06-gate': 'advanced/02-gate',
  '02-processing/07-reverb-delay': 'advanced/03-reverb-delay',
  '02-processing/08-insert-send': 'advanced/04-insert-send',
  '02-processing/09-sidechain-deesser': 'advanced/05-sidechain-deesser',
  '02-processing/10-expander': 'advanced/06-expander',
  '03-consoles/01-console-tour': 'w3/01-channel-strip',
  '03-consoles/03-channel-config': 'advanced/07-channel-config',
  '03-consoles/04-buses-dca': 'w4/01-aux-bus',
  '03-consoles/05-solo-tools': 'w6/03-scenes-check',
  '03-consoles/06-scenes': 'w6/03-scenes-check',
};
const redirects = {
  ...Object.fromEntries(Object.entries(moved).map(([from, to]) => [`/lessons/${from}`, `/lessons/${to}/`])),
  '/lessons/03-consoles/02-lab-guide': '/',
  '/lab': '/',
  '/lab/x32': '/',
  '/lab/dlive': '/',
};
// 옮겨 간 옛 주소는 sitemap에 넣지 않는다.
const redirectPages = new Set(Object.keys(redirects).map((from) => `${SITE}${from}/`));

// https://astro.build/config
export default defineConfig({
  site: SITE,
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: (page) => !redirectPages.has(page),
      // 레슨·퀴즈는 원본이 마지막으로 커밋된 날을 lastmod로 단다. 검색엔진이 바뀐 페이지부터 다시 가져간다.
      serialize(item) {
        const src = sourceOf(new URL(item.url).pathname);
        const lastmod = src && lastModified(src);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  // 레슨 아래 고정 버튼과 겹쳐서 끈다.
  devToolbar: { enabled: false },
  redirects,
});
