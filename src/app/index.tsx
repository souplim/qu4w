import { App } from './App';
import { AppProviders } from './providers/AppProviders';
import './styles/global.css';

export function Root() {
  return (
    <AppProviders>
      <App />
    </AppProviders>
  );
}
