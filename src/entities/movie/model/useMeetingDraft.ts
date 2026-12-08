import { useState } from 'react';
import {
  type Meeting,
  type MeetingDraft,
  type MeetingErrors,
  hasMeetingErrors,
  toMeeting,
  toMeetingDraft,
  validateMeetingDraft,
} from './meeting';

const EMPTY_MEETING: Meeting = { date: null, time: null, place: '' };
const NO_ERRORS: MeetingErrors = { date: null, time: null, place: null };

export interface MeetingDraftState {
  draft: MeetingDraft;
  errors: MeetingErrors;
  update: (field: keyof MeetingDraft, value: string) => void;
  /** 검사해서 통과하면 저장할 모임을, 아니면 오류를 표시하고 null 을 돌려준다. */
  submit: () => Meeting | null;
}

/** 등록·수정 폼이 함께 쓰는 모임 입력 상태. 고친 칸의 오류는 바로 지운다. */
export function useMeetingDraft(initial: Meeting = EMPTY_MEETING): MeetingDraftState {
  const [draft, setDraft] = useState<MeetingDraft>(() => toMeetingDraft(initial));
  const [errors, setErrors] = useState<MeetingErrors>(NO_ERRORS);

  function update(field: keyof MeetingDraft, value: string) {
    setDraft((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: null }));
  }

  function submit(): Meeting | null {
    const nextErrors = validateMeetingDraft(draft);
    setErrors(nextErrors);
    return hasMeetingErrors(nextErrors) ? null : toMeeting(draft);
  }

  return { draft, errors, update, submit };
}
