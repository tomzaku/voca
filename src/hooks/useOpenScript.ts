import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { scriptPath, type ScriptTab } from '../lib/speakingRoutes';
import { isPracticed, useSpeakingProgress } from './useSpeakingProgress';

/**
 * Which script of a list is open, kept in the address (`/speaking/ielts/<id>`).
 *
 * The list is one step back from any script, however many were looked at:
 * opening one from the list adds to the browser's history, and going on to
 * another from there takes its place.
 */
export function useOpenScript(tab: ScriptTab, items: { id: string }[]) {
  const { id: routeId } = useParams<{ id: string }>();
  const { state } = useLocation();
  const navigate = useNavigate();
  const openId = items.find((x) => x.id === routeId)?.id ?? null;

  // What a desktop shows beside the list with nothing opened: the script just
  // left, or on arrival the first unpractised one, so the pane is never empty.
  const [lastId, setLastId] = useState(
    () => openId ?? (items.find((x) => !isPracticed(useSpeakingProgress.getState().questions[x.id])) ?? items[0]).id,
  );
  if (openId && openId !== lastId) setLastId(openId);

  // A link to a script that isn't there any more shows the list.
  const unknown = routeId !== undefined && openId === null;
  useEffect(() => { if (unknown) navigate(scriptPath(tab), { replace: true }); }, [unknown, tab, navigate]);

  const open = useCallback((id: string) => {
    if (id === openId) return;
    navigate(scriptPath(tab, id), openId ? { replace: true, state } : { state: { fromList: true } });
  }, [navigate, tab, openId, state]);

  /** Back to the list — the same step as the browser's Back when they came from it. */
  const close = useCallback(() => {
    if (!openId) return;
    if ((state as { fromList?: boolean } | null)?.fromList) navigate(-1);
    else navigate(scriptPath(tab), { replace: true });
  }, [navigate, tab, openId, state]);

  return { activeId: openId ?? lastId, isOpen: openId !== null, open, close };
}
