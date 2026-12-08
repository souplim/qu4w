import { type LengthRule, validateLength } from '~/shared/lib';

/**
 * 영화를 두고 모이는 날과 곳. 모두 선택이다.
 * 날짜·시간은 한국 시간 기준 벽시계 값('YYYY-MM-DD', 'HH:MM')으로 두어 시간대 변환이 끼지 않게 한다.
 */
export interface Meeting {
  date: string | null;
  time: string | null;
  place: string;
}

/** 폼 입력 그대로의 값. 비어 있으면 빈 문자열이다. */
export interface MeetingDraft {
  date: string;
  time: string;
  place: string;
}

export interface MeetingErrors {
  date: string | null;
  time: string | null;
  place: string | null;
}

export const MEETING_PLACE_RULE: LengthRule = { label: '모임 장소', min: 0, max: 100 };

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function isCalendarDate(value: string): boolean {
  const match = DATE_PATTERN.exec(value);
  if (match === null) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function validateDate(draft: MeetingDraft): string | null {
  if (draft.date === '') return draft.time === '' ? null : '시간을 정했다면 날짜도 골라 주세요.';
  return isCalendarDate(draft.date) ? null : '날짜를 다시 확인해 주세요.';
}

export function validateMeetingDraft(draft: MeetingDraft): MeetingErrors {
  return {
    date: validateDate(draft),
    time: draft.time === '' || TIME_PATTERN.test(draft.time) ? null : '시간을 다시 확인해 주세요.',
    place: validateLength(draft.place, MEETING_PLACE_RULE),
  };
}

export function hasMeetingErrors(errors: MeetingErrors): boolean {
  return errors.date !== null || errors.time !== null || errors.place !== null;
}

export function toMeeting(draft: MeetingDraft): Meeting {
  return {
    date: draft.date === '' ? null : draft.date,
    time: draft.time === '' ? null : draft.time,
    place: draft.place.trim(),
  };
}

/** 저장된 모임을 폼에 채울 값으로 되돌린다. 수정 폼의 처음 값이다. */
export function toMeetingDraft(meeting: Meeting): MeetingDraft {
  return { date: meeting.date ?? '', time: meeting.time ?? '', place: meeting.place };
}

// 벽시계 값을 UTC 로 읽고 UTC 로 적어, 브라우저 시간대와 상관없이 같은 날·같은 시각이 나오게 한다.
const meetingDateFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  weekday: 'short',
});
const meetingTimeFormatter = new Intl.DateTimeFormat('ko-KR', { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' });

/** '2026. 12. 20. (일) 오후 7:30'. 날짜가 없으면 null. */
export function formatMeetingWhen(meeting: Meeting): string | null {
  if (meeting.date === null) return null;
  const day = meetingDateFormatter.format(new Date(`${meeting.date}T00:00:00Z`));
  if (meeting.time === null) return day;
  return `${day} ${meetingTimeFormatter.format(new Date(`1970-01-01T${meeting.time}:00Z`))}`;
}

export function hasMeeting(meeting: Meeting): boolean {
  return meeting.date !== null || meeting.place !== '';
}
