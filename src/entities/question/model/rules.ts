import type { LengthRule } from '~/shared/lib';

/** 한도는 schema.sql 의 check 와 같다. */
export const QUESTION_BODY_RULE: LengthRule = { label: '질문', min: 2, max: 1000 };
