import type { Meeting } from './meeting';

/** TMDB 에서 가져오는 작품 정보. 검색 결과와 등록 요청이 이 모양이다. */
export interface NewMovie {
  tmdbId: number;
  title: string;
  originalTitle: string;
  releaseYear: number | null;
  /** TMDB 이미지 경로. posterUrl() 로 주소를 만든다. */
  posterPath: string | null;
  overview: string;
}

export interface Movie extends NewMovie {
  id: string;
  /** 등록한 회원. 탈퇴했으면 null. 이 회원만 영화를 지울 수 있다. */
  createdBy: string | null;
  meeting: Meeting;
  createdAt: string;
}

/** 목록·상세 머리에 쓰는, 리뷰와 질문을 센 영화. */
export interface MovieSummary extends Movie {
  reviewCount: number;
  /** 반 별 단위 평균(1~10). 리뷰가 없으면 null */
  averageScore: number | null;
  questionCount: number;
}

export type MovieSort = 'recent' | 'rating';
