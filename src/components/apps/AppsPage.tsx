import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { ImproveWritingPage } from '../ImproveWritingPage';
import { ReadAloudTab } from '../EnglishSpeakingPage';
import { openInVoca } from '../widget/widgetBridge';
import { AppToaster } from '../AppToaster';

/** Any other Voca page a tool links to opens in Voca itself, not inside the window. */
function OpenElsewhere() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    openInVoca(pathname + search);
    navigate(-1);
  }, [pathname, search, navigate]);
  return null;
}

/** /app/write and /app/read: one tool each, filling the window it's shown in. */
export function AppsPage() {
  const intl = useIntl();
  const { user, loading } = useAuth();
  return (
    <div className="min-h-screen px-4 py-5">
      {!loading && !user && (
        <button
          type="button"
          onClick={() => openInVoca('/login')}
          className="mb-4 text-sm text-accent-cyan hover:underline cursor-pointer"
        >
          {intl.formatMessage({ id: 'apps.signIn' })}
        </button>
      )}
      <Routes>
        <Route path="/app/write" element={<ImproveWritingPage />} />
        <Route path="/app/read" element={<ReadAloudTab />} />
        <Route path="/app" element={<Navigate to="/app/write" replace />} />
        <Route path="*" element={<OpenElsewhere />} />
      </Routes>
      <AppToaster />
    </div>
  );
}
