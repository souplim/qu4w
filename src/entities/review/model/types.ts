export interface Review {
  id: string;
  movieId: string;
  authorId: string;
  authorNickname: string;
  /** 반 별 단위 점수(1~10) */
  score: number;
  /** 한 줄 평. 별점만 남기면 빈 문자열 */
  body: string;
  createdAt: string;
  /** 고친 적이 없으면 null */
  updatedAt: string | null;
}

export interface ReviewInput {
  score: number;
  body: string;
}

export interface ScoreBucket {
  stars: number;
  count: number;
}
