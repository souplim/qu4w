export interface Movie {
  id: string;
  tmdbId: number;
  title: string;
  originalTitle: string;
  releaseYear: number | null;
  /** TMDB 이미지 경로. posterUrl() 로 주소를 만든다. */
  posterPath: string | null;
  overview: string;
  createdAt: string;
}

/** 목록·상세 머리에 쓰는, 리뷰와 질문을 센 영화. */
export interface MovieSummary extends Movie {
  reviewCount: number;
  /** 반 별 단위 평균(1~10). 리뷰가 없으면 null */
  averageScore: number | null;
  questionCount: number;
}

/** 등록할 때 TMDB 에서 가져오는 값. */
export type NewMovie = Omit<Movie, 'id' | 'createdAt'>;

export type MovieSort = 'recent' | 'rating';
