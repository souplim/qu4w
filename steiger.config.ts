import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    rules: {
      /*
       * 슬라이스 하나가 페이지 한 곳에서만 쓰인다고 경고하는 규칙.
       *
       * 페이지가 셋뿐인 앱에서는 거의 모든 위젯이 한 페이지에만 붙으므로
       * 이 규칙은 여기서 신호를 주지 못한다. 그렇다고 합치면 MeetupPage 가
       * 참석 보드와 종료 사진까지 품은 400줄짜리 파일이 된다.
       * 페이지가 늘어나 진짜 과분할이 생길 때 다시 켜는 편이 낫다.
       */
      'fsd/insignificant-slice': 'off',
    },
  },
  {
    files: ['./src/app/**'],
    rules: {
      // app 레이어의 providers·routes 는 FSD 문서가 쓰는 이름 그대로다.
      'fsd/segments-by-purpose': 'off',
    },
  },
]);
