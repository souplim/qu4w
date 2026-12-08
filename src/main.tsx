import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Root } from './app';

const container = document.getElementById('root');
if (container === null) throw new Error('#root 를 찾을 수 없습니다.');

createRoot(container).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
