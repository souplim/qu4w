import { SITE_NAME } from '~/shared/config';

/** 사이트 로고 — 밝은 보라 단색 워드마크. */
export function Logo() {
  return (
    <span className="inline-block text-2xl leading-none font-extrabold tracking-tight text-rating">
      {SITE_NAME}
    </span>
  );
}
