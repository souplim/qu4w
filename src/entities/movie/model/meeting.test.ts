import { describe, expect, it } from 'vitest';
import { formatMeetingWhen, toMeeting, toMeetingDraft, validateMeetingDraft } from './meeting';

const empty = { date: '', time: '', place: '' };

describe('validateMeetingDraft', () => {
  it('모두 비어 있어도 통과한다 — 모임 정보는 선택이다', () => {
    expect(validateMeetingDraft(empty)).toEqual({ date: null, time: null, place: null });
  });

  it('날짜·시간·장소를 모두 채우면 통과한다', () => {
    expect(validateMeetingDraft({ date: '2026-12-20', time: '19:30', place: '강남 CGV' })).toEqual({
      date: null,
      time: null,
      place: null,
    });
  });

  it('시간만 있고 날짜가 없으면 날짜를 요구한다', () => {
    expect(validateMeetingDraft({ ...empty, time: '19:30' }).date).toBe('시간을 정했다면 날짜도 골라 주세요.');
  });

  it('달력에 없는 날짜는 거절한다', () => {
    expect(validateMeetingDraft({ ...empty, date: '2026-02-30' }).date).toBe('날짜를 다시 확인해 주세요.');
  });

  it('형식이 맞지 않는 시간은 거절한다', () => {
    expect(validateMeetingDraft({ date: '2026-12-20', time: '25:00', place: '' }).time).toBe('시간을 다시 확인해 주세요.');
  });

  it('장소가 100자를 넘으면 거절한다', () => {
    expect(validateMeetingDraft({ ...empty, place: '가'.repeat(101) }).place).toBe('모임 장소는 100자까지 적을 수 있어요.');
  });
});

describe('toMeeting', () => {
  it('빈 값은 null 로, 장소는 앞뒤 공백을 지운다', () => {
    expect(toMeeting({ date: '', time: '', place: '  ' })).toEqual({ date: null, time: null, place: '' });
    expect(toMeeting({ date: '2026-12-20', time: '19:30', place: ' 홍대 ' })).toEqual({
      date: '2026-12-20',
      time: '19:30',
      place: '홍대',
    });
  });
});

describe('toMeetingDraft', () => {
  it('저장된 모임을 폼 값으로 되돌린다 — null 은 빈 문자열이 된다', () => {
    expect(toMeetingDraft({ date: null, time: null, place: '' })).toEqual({ date: '', time: '', place: '' });
    expect(toMeetingDraft({ date: '2026-12-20', time: '19:30', place: '홍대' })).toEqual({
      date: '2026-12-20',
      time: '19:30',
      place: '홍대',
    });
  });

  it('폼 값으로 되돌렸다가 다시 저장 모양으로 바꾸면 원래와 같다', () => {
    const meeting = { date: '2026-12-20', time: null, place: '강남 CGV' };
    expect(toMeeting(toMeetingDraft(meeting))).toEqual(meeting);
  });
});

describe('formatMeetingWhen', () => {
  it('날짜에 요일을 붙이고, 시간이 있으면 오전·오후로 적는다', () => {
    expect(formatMeetingWhen({ date: '2026-12-20', time: '19:05', place: '' })).toBe('2026. 12. 20. (일) 오후 7:05');
  });

  it('시간이 없으면 날짜만 적는다', () => {
    expect(formatMeetingWhen({ date: '2026-12-20', time: null, place: '' })).toBe('2026. 12. 20. (일)');
  });

  it('날짜가 없으면 null 이다', () => {
    expect(formatMeetingWhen({ date: null, time: null, place: '홍대' })).toBeNull();
  });
});
