import { SITE_NAME } from '~/shared/config';

/** 사이트 로고 — 노랑 도트 워드마크(Bitcount Grid Double). */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-1.5 text-rating">
      <span className="font-title text-2xl leading-none font-normal">{SITE_NAME}</span>
    </span>
  );
}
