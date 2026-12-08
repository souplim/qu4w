import { cn } from '~/shared/lib/cn';

interface PosterProps {
  src: string | null;
  title: string;
  /** 렌더 폭(px). 2:3 비율로 높이를 잡아 이미지가 늦게 와도 레이아웃이 흔들리지 않는다. */
  width: number;
  priority?: boolean;
  className?: string;
}

const FRAME = 'aspect-2/3 w-full rounded-sm bg-muted shadow-poster';

/** 영화 포스터. 이미지가 없으면 제목을 활자로 찍은 빈 포스터를 보여 준다. */
export function Poster({ src, title, width, priority = false, className }: PosterProps) {
  const height = Math.round(width * 1.5);
  if (src === null) {
    return (
      <div
        className={cn(
          FRAME,
          '@container grid place-items-center overflow-hidden bg-[repeating-linear-gradient(-45deg,transparent_0_10px,rgb(255_255_255/4%)_10px_11px)] p-2',
          className,
        )}
        aria-hidden="true"
      >
        {/* 썸네일부터 상세 화면까지 같은 부품을 쓰므로 포스터 폭에 맞춰 글자를 줄인다 */}
        <span className="text-center text-[clamp(0.625rem,11cqi,1.5rem)] leading-snug font-bold text-muted-foreground">
          {title}
        </span>
      </div>
    );
  }
  return (
    <img
      className={cn(FRAME, 'h-auto object-cover', className)}
      src={src}
      alt={`${title} 포스터`}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  );
}
