'use client';

import type { MouseEvent } from 'react';
import { trackAppStoreClick, trackPlayStoreClick } from '@/lib/analytics';

// An article's text, which counts clicks on its store links (data-store,
// set in lib/blog.ts) like the store buttons count theirs.
export default function ArticleBody({ html }: { html: string }) {
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const link = (e.target as Element).closest('a[data-store]');
    const store = link?.getAttribute('data-store');
    if (store === 'google') trackPlayStoreClick('blog');
    else if (store === 'apple') trackAppStoreClick('blog');
  };
  return (
    <div
      className="article-body"
      onClick={onClick}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
