import { Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from '~/pages/home';
import { MoviePage } from '~/pages/movie';
import { MovieNewPage } from '~/pages/movie-new';
import { SignInPage } from '~/pages/sign-in';
import { SignUpPage } from '~/pages/sign-up';
import { GuestOnly } from './GuestOnly';
import { MembersOnly } from './MembersOnly';

/**
 * 로그인·가입 화면만 방문자에게 열려 있고, 나머지는 회원만 본다.
 * 라우트에서 막는 것은 편의일 뿐 보안 경계가 아니다 — 읽기·쓰기 모두 DB(RLS)가 따로 확인한다.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MembersOnly />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/movies/new" element={<MovieNewPage />} />
        <Route path="/movies/:id" element={<MoviePage />} />
      </Route>
      <Route element={<GuestOnly />}>
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
