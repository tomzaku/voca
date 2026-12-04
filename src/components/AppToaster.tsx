import { Toaster } from 'react-hot-toast';

/** Toasts in the app's own colors, for the full app and the /app/* tools alike. */
export function AppToaster() {
  return (
    <Toaster
      position="bottom-center"
      toastOptions={{
        style: {
          background: 'var(--color-bg-card)',
          color: 'var(--color-text-primary)',
          border: '1px solid var(--color-border)',
          fontFamily: 'var(--font-body)',
          fontSize: '14px',
        },
      }}
    />
  );
}
