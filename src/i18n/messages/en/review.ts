import type { Catalog } from '../..';

export default {
  // ReviewPage
  'review.title': 'Review',
  'review.intro': 'Pick a way to practice — each one lets you choose which list (Recent, Saved, Struggling, …) it draws from.',
  'review.emptyTitle': 'Nothing to review yet',
  'review.emptyBody': "Answer a few words on Flashcards first — these games play with what you've seen.",
  'review.proFeature': '{feature} is a Pro feature.',
  'review.tileQuiz': 'Quiz',
  'review.tileQuizBlurb': 'Multiple choice, spelling, listening — test yourself',
  'review.tileStoryGaps': 'Story Gaps',
  'review.tileStoryGapsBlurb': 'An AI story from your words — drag each one into its gap',
  'review.tileSpeaking': 'Speaking',
  'review.tileSpeakingBlurb': 'An AI conversation built from your words',
  'review.tileMindMap': 'Mind Map',
  'review.tileMindMapBlurb': 'Group your words into themed, illustrated branches',

  // ReviewPanel
  'review.panelTitle': 'Review',
  'review.explainDue': 'You learned these earlier and their review gap has now passed, so they’re back. Reviewing them again — right as you’re about to forget — is what makes them stick.',
  'review.dueNow': 'due now',
  'review.dueOn': 'Due {day}',
  'review.emptySchedule': "Answer words on the <link>Vocabulary</link> page to start your schedule. Get one right and it comes back later at a longer gap — again and again until it's mastered.",
  'review.statDueNow': 'Due now',
  'review.dueNowCount': '{count, plural, one {word} other {words}} due now',
  'review.laterToday': '+{count} more later today',
  'review.reviewNow': 'Review now',
  'review.quiz': 'Quiz',
  'review.caughtUp': 'All caught up',
  'review.caughtUpHint': 'Nothing is due right now.',
  'review.comingUp': 'Coming up',
  'review.comingUpCount': '{count, plural, one {# word} other {# words}} this week',
  'review.quizDueTitle': 'Take a quiz on the words due right now — your answers count towards your progress.',
  'review.barTitleOn': '{count, plural, one {# review} other {# reviews}} on {day} — tap to see',
  'review.nothingScheduled': 'Nothing scheduled',
  'review.close': 'Close',
  'review.quizThese': 'Quiz these {count} words',

  // QuickReview
  'review.quickLoadFailed': 'Couldn’t load “{word}”.',
  'review.quickLoadFailedGeneric': 'Couldn’t load that word.',
  'review.quickGoToLearn': 'Go to Learn',
  'review.quickTitle': 'Quick review',
  'review.quickHearWord': 'Hear the word',
  'review.quickRemember': 'Do you remember what it means?',
  'review.quickWhatMeans': 'What does it mean?',
  'review.quickKnow': 'I know this one',
  'review.quickNotSure': 'Not sure',
  'review.quickGotIt': 'Got it',
  'review.quickHereMeaning': "Here's what it means",
  'review.quickKeepLearning': 'Keep learning',
  'review.quickFullCard': 'See the full card for this word',

  // IeltsChart (aria labels only — the chart data itself is learning content)
  'review.chartLine': 'Line chart',
  'review.chartBar': 'Bar chart',
  'review.chartPie': 'Pie chart: {title}',
} satisfies Catalog;
