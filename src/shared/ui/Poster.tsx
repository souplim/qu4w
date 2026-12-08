import './poster.css';

interface PosterProps {
  src: string | null;
  title: string;
  /** 렌더 폭(px). 2:3 비율로 높이를 잡아 이미지가 늦게 와도 레이아웃이 흔들리지 않는다. */
  width: number;
  priority?: boolean;
}

/** 영화 포스터. 이미지가 없으면 제목을 활자로 찍은 빈 포스터를 보여 준다. */
export function Poster({ src, title, width, priority = false }: PosterProps) {
  const height = Math.round(width * 1.5);
  if (src === null) {
    return (
      <div className="poster poster--blank" aria-hidden="true">
        <span className="poster__blank-title">{title}</span>
      </div>
    );
  }
  return (
    <img
      className="poster"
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
