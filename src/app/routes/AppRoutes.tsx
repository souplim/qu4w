import { Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from '~/pages/home';
import { MoviePage } from '~/pages/movie';
import { MovieNewPage } from '~/pages/movie-new';
import { SignInPage } from '~/pages/sign-in';
import { SignUpPage } from '~/pages/sign-up';

/**
 * 읽는 화면은 누구에게나 열려 있다. 쓰기 권한은 각 화면과 DB(RLS)가 따로 확인한다 —
 * 라우트에서 막는 것은 편의일 뿐 보안 경계가 아니다.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/movies/new" element={<MovieNewPage />} />
      <Route path="/movies/:id" element={<MoviePage />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/sign-up" element={<SignUpPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
