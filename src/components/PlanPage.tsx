import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useIntl } from 'react-intl';
import { useCourse } from '../hooks/useCourse';
import { useCollections } from '../hooks/useCollections';
import { CourseSetup } from './course/CourseSetup';
import { PlanCard } from './course/PlanCard';
import { PlanCalendar } from './course/PlanCalendar';
import { PlanCourse } from './course/PlanCourse';
import { PlanActivities } from './course/PlanActivities';

/**
 * /plan — the learner's course: the plan as a sentence to change in place,
 * today's to-do, which activities it picks from, a calendar of
 * what was done and what's coming, and the whole course week by week. With no
 * course yet (or `?edit=1`, from "Change"), the same setup a new learner sees on
 * their first visit; finishing it here shows the plan it made, so the learner
 * sees what they signed up for before the first word. (Setup on the flash card
 * goes straight to the words — that learner came to study.)
 */
export function PlanPage() {
  const course = useCourse((s) => s.course);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const setActive = useCollections((s) => s.setActive);
  const intl = useIntl();

  if (!course || params.get('edit')) {
    return (
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="card-game border-accent-purple p-5 sm:p-6 animate-fade-in">
          <CourseSetup
            onDone={(collectionId, label) => {
              setActive(collectionId);
              toast.success(intl.formatMessage({ id: 'flashcard.start.studying' }, { name: label }));
              navigate('/plan', { replace: true });
              window.scrollTo({ top: 0 });
            }}
          />
        </div>
      </div>
    );
  }

  return (
    // Desktop: what to do (today, the weeks ahead) on the left, how it's set
    // up and what's been done (mix, calendar) on the right. Phone: one column,
    // today first.
    <div className="max-w-2xl lg:max-w-6xl mx-auto px-4 py-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
      <div className="flex flex-col gap-5 min-w-0">
        <PlanCard />
        <PlanCourse course={course} />
      </div>
      <div className="flex flex-col gap-5 min-w-0">
        <PlanActivities course={course} />
        <PlanCalendar course={course} />
      </div>
    </div>
  );
}
