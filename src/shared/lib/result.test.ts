import { afterEach, describe, expect, test, vi } from 'vitest';
import { isUniqueViolation, unwrap } from './result';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('unwrap', () => {
  test('성공하면 데이터를 그대로 돌려준다', () => {
    expect(unwrap({ data: [{ id: 'a' }], error: null }, '모임 목록 조회')).toEqual([{ id: 'a' }]);
  });

  test('빈 배열도 값으로 취급한다', () => {
    // 모임이 하나도 없는 것은 실패가 아니다.
    expect(unwrap({ data: [], error: null }, '모임 목록 조회')).toEqual([]);
  });

  test('false 나 0 도 값으로 취급한다', () => {
    expect(unwrap({ data: 0, error: null }, '조회')).toBe(0);
    expect(unwrap({ data: false, error: null }, '조회')).toBe(false);
  });

  test('오류가 오면 무엇을 하다 실패했는지 알려준다', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => unwrap({ data: null, error: { message: 'JWT expired' } }, '모임 생성')).toThrow(
      '모임 생성에 실패했습니다. 잠시 후 다시 시도해주세요.',
    );
  });

  test('원본 오류 메시지는 사용자에게 노출하지 않는다', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    try {
      unwrap({ data: null, error: { message: 'permission denied for table meetups' } }, '조회');
      expect.unreachable('예외가 발생해야 한다');
    } catch (error) {
      expect((error as Error).message).not.toContain('permission denied');
    }
  });

  test('원본 오류는 콘솔에 남긴다', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => unwrap({ data: null, error: { message: 'boom' } }, '조회')).toThrow();
    expect(spy).toHaveBeenCalledWith('[supabase] 조회 실패', { message: 'boom' });
  });

  test('오류도 데이터도 없으면 별도 문구로 알린다', () => {
    expect(() => unwrap({ data: null, error: null }, '멤버 목록 조회')).toThrow(
      '멤버 목록 조회 결과를 받지 못했습니다.',
    );
  });
});

describe('isUniqueViolation', () => {
  test('Postgres 유일 제약 위반(23505)만 참이다', () => {
    expect(isUniqueViolation({ code: '23505', message: 'duplicate key' })).toBe(true);
    expect(isUniqueViolation({ code: '42501', message: 'permission denied' })).toBe(false);
    expect(isUniqueViolation(null)).toBe(false);
    expect(isUniqueViolation('23505')).toBe(false);
  });
});
