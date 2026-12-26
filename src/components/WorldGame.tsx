import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Navigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { t } from '../i18n';
import { hasChosenCollection, useCollections } from '../hooks/useCollections';
import { useGameMode } from '../hooks/useGameMode';
import { useWorldStations } from '../hooks/useWorldStations';
import { onAnswerEvent } from '../lib/answerEvents';
import type { Recap } from '../lib/keeperAdvice';
import { keeperLookFor } from '../game/textures';
import { type WorldActivity, type WorldFeature, type WorldSkill } from '../game/features';
import { WORLD_SKILLS, findActivity, modeOf } from './worldgames/registry';
import { WorldContext, type WorldApi } from './worldgames/world';
import type { WorldStation } from '../game/types';
import { PreviewModal, sampleWords } from './PreviewModal';
import { CollectionForm } from './CollectionForm';
import { CollectionStats } from './CollectionStats';
import { QuizSetup } from './QuizSetup';
import { useWordSearch } from '../hooks/useWordSearch';
import { ActivityChromeProvider, type Chrome } from './worldgames/pixel/ActivityChrome';
import { STARTER_LOOK, useCompanion } from '../hooks/useCompanion';
import { type Look } from '../game/wardrobe';
import { KEEPERS } from './worldgames/keepers';
import { KeeperMenu, KeeperTalk } from './worldgames/KeeperTalk';
import { recordPlay } from './worldgames/menuMemory';
import { MISTAKES_KEY } from '../lib/course';
import { usePlanToday } from './worldgames/usePlanToday';
import { usePlanCheerCard } from '../hooks/usePlanCheer';
import { useCourse } from '../hooks/useCourse';
import { CollectionsHall } from './worldgames/CollectionsHall';
import { WorldLoading } from './worldgames/WorldLoading';
import { HuntHud, HuntWindow } from './worldgames/HuntHud';
import { useHunt } from '../hooks/useHunt';
import { WorldCheer } from './worldgames/WorldCheer';
import { WorldPlan } from './worldgames/WorldPlan';
import { WorldVoucher } from './worldgames/WorldVoucher';
import { VOUCHER_PARAM } from '../lib/vouchersApi';

// The world pulls in Phaser (~1 MB) — only load it when the page mounts.
const GameWorld = lazy(() => import('./GameWorld').then((m) => ({ default: m.GameWorld })));

/**
 * The standalone World game at /world: your buddy walks Huế to reach the
 * skills' keepers (whose menus hold every activity) and the collections'
 * keeper (whose list holds every collection and level). Enabled and configured from Settings only — visiting while off
 * bounces to Collections.
 */
export function WorldGame() {
  const intl = useIntl();
  const enabled = useGameMode((s) => s.enabled);

  // A treasure hunt played here (/world?hunt=CODE): a banner says where the
  // team goes next, reaching that landmark opens the station, and its
  // question shows in a window over the map. See worldgames/HuntHud.
  const [search] = useSearchParams();
  const huntCode = search.get('hunt')?.toUpperCase() || null;
  const hunt = useHunt(huntCode);
  const [huntOpen, setHuntOpen] = useState(false);
  const closeHunt = useCallback(() => setHuntOpen(false), []);
  const { found: huntFound } = hunt;
  const huntTarget = hunt.play?.hunt.status === 'live' && hunt.play.team.phase === 'find' ? hunt.play.team.place : null;
  // Where the buddy stands, not just where it arrives: the target can become
  // the very place you're on (the hunt starting, a teammate finishing the
  // last station) without you taking a step.
  const [landmark, setLandmark] = useState<string | null>(null);
  useEffect(() => {
    if (!huntTarget || landmark !== huntTarget) return;
    void huntFound(huntTarget).then((r) => { if (r === 'found') setHuntOpen(true); });
  }, [landmark, huntTarget, huntFound]);
  // Someone who chose the game on a voucher link finds their code waiting.
  const [voucherOpen, setVoucherOpen] = useState(() => search.has(VOUCHER_PARAM));
  const [planEdit, setPlanEdit] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  // Listened for here, not in the card: a goal met during a quiz (its own
  // screen, below) is cheered on coming back.
  const [cheer, closeCheer] = usePlanCheerCard();
  const setActive = useCollections((s) => s.setActive);
  const { stations, mine } = useWorldStations();

  // Words the in-game activities draw from: the collection you're studying, or
  // everything you have if none is active.
  const wordPool = useMemo(() => {
    const active = stations.find((s) => s.active);
    const src = active?.words.length ? active.words : stations.flatMap((s) => s.words);
    return [...new Set(src)];
  }, [stations]);

  const [preview, setPreview] = useState<{ name: string; all: string[]; sample: string[] } | null>(null);
  const [stats, setStats] = useState<{ name: string; words: string[] } | null>(null);
  const [quiz, setQuiz] = useState<{ name: string; words: string[] } | null>(null);
  // form set = the create/edit modal is open (editingId null = creating).
  const [form, setForm] = useState<{ editingId: string | null; name: string; words: string[] } | null>(null);
  // What's open over the world: a skill keeper's menu (activity null), or
  // one of its activities. Null = just the map.
  // A learner's first time in the world begins at the tailor's.
  // `mode`: which of an activity's modes is showing (its first if unset).
  // `from`: on the menu, the activity you've just come back from — its
  // cursor starts there rather than on the keeper's suggestion.
  // `fromPlan`: opened from a line of today's plan, so the activity starts on
  // its next thing instead of asking which.
  const [open, setOpen] = useState<{ skill: WorldSkill; activity: WorldActivity | null; mode?: string; from?: string; fromPlan?: boolean } | null>(
    // …unless they've come for a treasure hunt, which shouldn't wait on a fitting.
    () => (useCompanion.getState().dress === null && !huntCode ? findActivity('wardrobe') : null),
  );
  // The keeper talking — on coming back from an activity, with how it went.
  // Walking in goes straight to their menu. "Something else" (or picking an
  // activity) hushes them.
  const [talk, setTalk] = useState<{ recap?: Recap } | null>(null);
  const openSkill = (f: WorldFeature) => {
    const skill = WORLD_SKILLS.find((x) => x.id === f.id);
    if (skill) { setOpen({ skill, activity: null }); setTalk(null); }
  };
  // Your portrait: straight to An Hiên's menu — clothes and buddy.
  const openProfile = () => {
    const skill = WORLD_SKILLS.find((x) => x.id === 'you');
    if (skill) { setOpen({ skill, activity: null }); setTalk(null); }
  };
  const openActivity = (id: string, fromPlan = false) => {
    const found = findActivity(id);
    if (found) { setOpen({ ...found, fromPlan }); setTalk(null); }
  };

  // Answers given in the activity open now, for the keeper's recap — and, on
  // leaving it, for its line on the menu (played, best round).
  const tally = useRef<Recap>({ right: 0, total: 0 });
  const activityId = open?.activity?.id;
  useEffect(() => {
    if (!activityId) return;
    tally.current = { right: 0, total: 0, from: activityId };
    const off = onAnswerEvent((e) => {
      if (e.kind === 'correct') tally.current = { ...tally.current, right: tally.current.right + 1, total: tally.current.total + 1 };
      else if (e.kind === 'wrong') tally.current = { ...tally.current, total: tally.current.total + 1 };
    });
    return () => { off(); recordPlay(activityId, tally.current); };
  }, [activityId]);

  // Today's plan: reaching a task's activity ticks it — the app's own rule
  // (course/PlanTracker), so the plan fills the same way wherever it's done.
  // Tasks ticked by a result (words said well, mistakes practised) wait for it.
  const plan = usePlanToday();
  const planRef = useRef(plan);
  useEffect(() => { planRef.current = plan; });
  useEffect(() => {
    for (const item of planRef.current.items) {
      if (item.activity === activityId && item.task && !item.task.byResult && item.key !== MISTAKES_KEY && !item.done) useCourse.getState().markDone(item.key);
    }
  }, [activityId]);
  /** Marks a skill's menu lines that are on today's plan and still to do. */
  const planBadges = Object.fromEntries(plan.items.filter((i) => !i.done).map((i) => [i.activity, intl.formatMessage({ id: 'world.planTitle' })]));

  // The tailor's: what the buddy wears (null until the first visit, which is
  // where the world starts), and what's being tried on.
  const dress = useCompanion((s) => s.dress);
  const setDress = useCompanion((s) => s.setDress);
  const [trying, setTrying] = useState<Look | null>(null);
  const firstVisit = dress === null;
  const leaveTailor = (look: Look) => { setDress(look); setTrying(null); setOpen(null); };

  // Search lives in the library: the header's search (button, ⌘K) opens
  // it here instead of the app's modal.
  useEffect(() => useWordSearch.subscribe((s, prev) => {
    if (s.openCount === prev.openCount) return;
    const found = findActivity('search');
    if (found) setOpen(found);
  }), []);

  const study = (s: WorldStation) => {
    setActive(s.id);
    toast.success(t('world.toastStudying', { name: s.name }));
  };

  const openEdit = (s: WorldStation) => {
    const c = mine.find((x) => x.id === s.id);
    if (c) setForm({ editingId: c.id, name: c.name, words: c.words });
  };

  const share = async (s: WorldStation) => {
    try {
      const url = await useCollections.getState().shareCollection(s.id);
      await navigator.clipboard.writeText(url);
      toast.success(t('world.toastShareCopied'));
    } catch (err) {
      toast.error((err as Error).message || t('world.toastShareFailed'));
    }
  };

  const remove = async (s: WorldStation) => {
    if (!window.confirm(t('world.confirmDelete', { name: s.name }))) return;
    try {
      await useCollections.getState().deleteCollection(s.id);
      toast.success(t('world.toastDeleted', { name: s.name }));
    } catch (err) {
      toast.error((err as Error).message || t('world.toastDeleteFailed'));
    }
  };

  // The collections list — the collections' keeper's, and Vocabulary's
  // "Collections" activity, so a list can be picked without leaving the skill.
  const collectionsHall = (focus: string | null, prompt?: string) => (
    <CollectionsHall
      stations={stations}
      focusId={focus}
      prompt={prompt}
      onStudy={study}
      onPreview={(s) => setPreview({ name: s.name, all: s.words, sample: sampleWords(s.words) })}
      onQuiz={(s) => setQuiz({ name: s.name, words: s.words })}
      onStats={(s) => setStats({ name: s.name, words: s.words })}
      onCreate={() => setForm({ editingId: null, name: '', words: [] })}
      onEdit={openEdit}
      onShare={share}
      onDelete={remove}
    />
  );

  const chosen = hasChosenCollection();
  const active = stations.find((s) => s.active);
  const activeName = active?.name;
  /** The skill's keeper talking: their advice when you walk in, and how the
   *  last activity went when you come back. */
  const keeperTalk = (skill: WorldSkill) => {
    const keeper = KEEPERS[skill.id];
    if (!keeper || !talk) return null;
    return (
      <KeeperTalk
        key={skill.id}
        keeper={keeper}
        look={keeperLookFor(WORLD_SKILLS.findIndex((s) => s.id === skill.id))}
        recap={talk.recap}
        onAction={(id) => openActivity(id)}
        onOther={() => setTalk(null)}
      />
    );
  };

  /** What the activities' screens take from the world (./worldgames/world.ts). */
  const world: WorldApi = {
    wordPool,
    openActivity: (id) => openActivity(id),
    fromPlan: !!open?.fromPlan,
    chosen,
    activeCollection: active ? { name: active.name, pct: active.pct } : null,
    collectionsHall,
    tailor: {
      initial: dress ?? STARTER_LOOK,
      firstVisit,
      tryOn: setTrying,
      done: leaveTailor,
    },
  };
  /** Back to the keeper, and an activity's modes as tabs — shown inside its
   *  popup (pixel/ActivityChrome). */
  const activityChrome = (activity: WorldActivity, mode?: string): Chrome => {
    const def = findActivity(activity.id)?.activity;
    return {
      // Like a page's back: straight to the menu you came from.
      back: () => { if (open) { setOpen({ skill: open.skill, activity: null, from: open.activity?.id }); setTalk(null); } },
      modes: (def?.modes ?? []).map((m) => ({ id: m.id, label: intl.formatMessage({ id: m.nameId }), icon: m.icon })),
      current: def ? modeOf(def, mode)?.id : undefined,
      setMode: (id) => { if (open) setOpen({ ...open, mode: id }); },
    };
  };
  /** The screen that plays an activity — its own file declares it — in the
   *  mode chosen, for one with modes. */
  const activityScreen = (id: string, mode?: string) => {
    const found = findActivity(id);
    if (!found) return null;
    const m = modeOf(found.activity, mode);
    const Screen = m?.Screen ?? found.activity.Screen;
    return <Screen key={m?.id} />;
  };

  // A hunt brings students who've never switched the world on — let them in.
  if (!enabled && !huntCode) return <Navigate to="/collections" replace />;

  if (quiz) {
    // Same shareable quiz engine as elsewhere — with progress recording on so
    // collection completion still tracks quiz answers.
    return <QuizSetup words={quiz.words} recordProgress onBack={() => setQuiz(null)} />;
  }

  return (
    // Full-screen: the world is the page (App hides the header and rail
    // here); its own menu, in the status bar, leads back to the app.
    <div className="relative">
      <WorldContext.Provider value={world}>
        <Suspense fallback={<div className="relative h-screen"><WorldLoading /></div>}>
          <GameWorld
            skills={WORLD_SKILLS}
            onOpenFeature={openSkill}
            onOpenProfile={openProfile}
            onOpenActivity={openActivity}
            onVoucher={() => setVoucherOpen(true)}
            voucherOpen={voucherOpen}
            onPlan={() => setPlanEdit(true)}
            planOpen={planOpen}
            setPlanOpen={setPlanOpen}
            onLandmark={huntCode ? setLandmark : undefined}
            paused={open !== null || huntOpen || voucherOpen || planEdit || cheer !== null}
            panel={huntOpen && huntCode ? {
              title: hunt.play?.hunt.title ?? intl.formatMessage({ id: 'hunt.title' }),
              emoji: '🗺️',
              onClose: closeHunt,
              content: <HuntWindow hunt={hunt} onClose={closeHunt} />,
            } : open && {
              title: open.activity
                ? `${intl.formatMessage({ id: open.skill.nameId })} › ${intl.formatMessage({ id: open.activity.nameId })}`
                : intl.formatMessage({ id: open.skill.nameId }),
              emoji: open.activity?.emoji ?? open.skill.emoji,
              // Leaving the tailor's on a first visit keeps what you have on, so
              // the shop doesn't greet you again next time.
              onClose: () => (open.activity?.id === 'wardrobe' && firstVisit ? leaveTailor(trying ?? STARTER_LOOK) : setOpen(null)),
              room: open.activity?.id === 'wardrobe' ? 'tailor' : open.skill.id,
              dress: open.activity?.id === 'wardrobe' ? trying ?? dress ?? STARTER_LOOK : undefined,
              // The keeper's speech bubble while they talk: their message box,
              // or the tailor fitting you.
              talking: open.activity?.id === 'wardrobe' || (!open.activity && !!KEEPERS[open.skill.id] && talk !== null),
              // Inside an activity: Back (to the skill's menu) and its tabs, in
              // the activity's own popup.
              content: open.activity
                ? <ActivityChromeProvider key={open.activity.id} chrome={activityChrome(open.activity, open.mode)}>{activityScreen(open.activity.id, open.mode)}</ActivityChromeProvider>
                : keeperTalk(open.skill) ?? (
                  <KeeperMenu
                    key={open.skill.id}
                    keeper={KEEPERS[open.skill.id]}
                    skill={open.skill}
                    start={open.from}
                    onPick={(activity) => setOpen({ skill: open.skill, activity })}
                    onClose={() => setOpen(null)}
                    // Collections names the list you're studying, and asks
                    // for one until you've picked.
                    extraBadges={{ ...planBadges, collections: chosen && activeName ? activeName : intl.formatMessage({ id: 'world.collectionsPick' }) }}
                  />
                ),
            }}
          />
        </Suspense>
      </WorldContext.Provider>

      {huntCode && !huntOpen && !open && <HuntHud code={huntCode} hunt={hunt} onOpen={() => setHuntOpen(true)} />}

      {voucherOpen && <WorldVoucher onClose={() => setVoucherOpen(false)} />}

      {cheer && (
        <WorldCheer
          finished={cheer}
          plan={plan}
          onClose={closeCheer}
          onGo={(id) => { closeCheer(); setPlanOpen(false); openActivity(id, true); }}
          onSeePlan={() => { closeCheer(); setOpen(null); setPlanOpen(true); }}
        />
      )}

      {planEdit && <WorldPlan onClose={() => setPlanEdit(false)} />}

      {/* Create / edit collection — a modal over the map. */}
      {form && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setForm(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-border bg-bg-card shadow-2xl p-4 max-h-[85vh] overflow-y-auto space-y-3"
            onClick={(e) => e.stopPropagation()}
            // Keep typing (Space, arrows) away from the Phaser keyboard captures.
            onKeyDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-text-primary">
                <FormattedMessage id={form.editingId ? 'world.editCollection' : 'world.buildCollection'} />
              </h3>
              <button
                onClick={() => setForm(null)}
                className="w-8 h-8 shrink-0 rounded-full bg-bg-tertiary text-text-muted flex items-center justify-center hover:text-text-primary"
                title={intl.formatMessage({ id: 'world.close' })}
              >
                <Icon icon="lucide:x" />
              </button>
            </div>
            <CollectionForm
              editingId={form.editingId}
              initialName={form.name}
              initialWords={form.words}
              onDone={() => setForm(null)}
            />
          </div>
        </div>
      )}

      {preview && (
        <PreviewModal
          name={preview.name}
          total={preview.all.length}
          words={preview.sample}
          onReshuffle={() => setPreview({ ...preview, sample: sampleWords(preview.all) })}
          onClose={() => setPreview(null)}
        />
      )}

      {stats && (
        <CollectionStats name={stats.name} words={stats.words} onClose={() => setStats(null)} />
      )}
    </div>
  );
}
