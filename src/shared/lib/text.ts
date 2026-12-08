export interface LengthRule {
  /** 오류 문구에 들어갈 이름. 예: '질문' */
  label: string;
  min: number;
  max: number;
}

/** 앞뒤 공백을 뺀 글자 수. 이모지를 한 글자로 세기 위해 코드 포인트 단위로 센다. */
export function countChars(value: string): number {
  return [...value.trim()].length;
}

/** 길이 규칙을 어기면 화면에 보일 문구를, 지키면 null 을 돌려준다. */
export function validateLength(value: string, rule: LengthRule): string | null {
  const length = countChars(value);
  if (length === 0 && rule.min > 0) return `${rule.label}${josaEulReul(rule.label)} 적어주세요.`;
  if (length < rule.min) return `${rule.label}${josaEunNeun(rule.label)} ${rule.min}자 이상 적어주세요.`;
  if (length > rule.max) return `${rule.label}${josaEunNeun(rule.label)} ${rule.max}자까지 적을 수 있어요.`;
  return null;
}

function hasFinalConsonant(word: string): boolean {
  const last = word.charCodeAt(word.length - 1);
  const HANGUL_START = 0xac00;
  const HANGUL_END = 0xd7a3;
  if (last < HANGUL_START || last > HANGUL_END) return false;
  return (last - HANGUL_START) % 28 !== 0;
}

function josaEulReul(word: string): string {
  return hasFinalConsonant(word) ? '을' : '를';
}

function josaEunNeun(word: string): string {
  return hasFinalConsonant(word) ? '은' : '는';
}
