export interface Question {
  id: string;
  movieId: string;
  authorId: string;
  authorNickname: string;
  body: string;
  createdAt: string;
  /** 고친 적이 없으면 null */
  updatedAt: string | null;
}
