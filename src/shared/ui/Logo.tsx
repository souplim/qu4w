import { Popcorn } from 'lucide-react';

import { SITE_NAME } from '~/shared/config';

/** 사이트 로고 — favicon 과 같은 팝콘 아이콘 + 노랑 도트 워드마크(Bitcount Grid Double). */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-1.5 text-rating">
      <Popcorn className="size-6 shrink-0" strokeWidth={2.25} aria-hidden="true" />
      <span className="font-title text-2xl leading-none font-normal">{SITE_NAME}</span>
    </span>
  );
}
