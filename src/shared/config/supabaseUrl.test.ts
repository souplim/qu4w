import { describe, expect, it } from 'vitest';
import { parseSupabaseUrl } from './supabaseUrl';

describe('parseSupabaseUrl', () => {
  it('프로젝트 주소를 그대로 받는다', () => {
    expect(parseSupabaseUrl('https://abcd.supabase.co')).toBe('https://abcd.supabase.co');
  });

  it('끝의 슬래시는 걷어낸다', () => {
    expect(parseSupabaseUrl('https://abcd.supabase.co/')).toBe('https://abcd.supabase.co');
  });

  it('/rest/v1 같은 경로가 붙어 있으면 무엇이 틀렸는지 알려 준다', () => {
    expect(() => parseSupabaseUrl('https://abcd.supabase.co/rest/v1/')).toThrow(
      'VITE_SUPABASE_URL 에는 프로젝트 주소만 넣어야 합니다. 예: https://abcd.supabase.co (지금 값 끝의 /rest/v1/ 를 지우세요)',
    );
  });

  it('주소가 아니면 거절한다', () => {
    expect(() => parseSupabaseUrl('abcd.supabase.co')).toThrow('VITE_SUPABASE_URL 이 올바른 주소가 아닙니다.');
  });
});
