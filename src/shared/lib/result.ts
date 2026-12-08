/**
 * Supabase 응답을 벗겨내는 순수 함수.
 *
 * 클라이언트 생성 코드와 분리해 둔 이유는 두 가지다. 이 로직은 실패 문구를
 * 결정하는 규칙이라 테스트 가치가 있는데, 클라이언트 모듈은 불러오는 순간
 * 환경변수를 요구해서 함께 두면 테스트할 수가 없다.
 */

export interface SupabaseResult<T> {
  data: T | null;
  error: { message: string } | null;
}

/**
 * 원본 오류는 콘솔에만 남기고, 화면에는 무엇을 하다 실패했는지를 보여준다.
 * Supabase 가 돌려주는 영어 메시지를 사용자에게 그대로 노출하지 않기 위함이다.
 */
export function unwrap<T>(result: SupabaseResult<T>, action: string): T {
  if (result.error !== null) {
    console.error(`[supabase] ${action} 실패`, result.error);
    throw new Error(`${action}에 실패했습니다. 잠시 후 다시 시도해주세요.`);
  }
  if (result.data === null) {
    throw new Error(`${action} 결과를 받지 못했습니다.`);
  }
  return result.data;
}

/** Postgres 유일 제약 위반(23505). 이미 등록된 영화·이미 쓴 리뷰를 알아볼 때 쓴다. */
export function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505';
}
