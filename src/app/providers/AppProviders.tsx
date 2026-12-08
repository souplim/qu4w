import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ViewerProvider } from '~/entities/viewer';
import { queryClient } from './queryClient';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ViewerProvider>{children}</ViewerProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
