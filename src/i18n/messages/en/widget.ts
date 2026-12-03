import type { Catalog } from '../..';

// The /widget page, shown inside another app's card (components/widget).
export default {
  'widget.tabWord': 'Word',
  'widget.tabSearch': 'Search',
  'widget.tabPodcast': 'Podcast',
  'widget.fromYourWords': 'From your {count} words',
  'widget.fromVocaWords': 'From Voca’s word list',
  'widget.nextWord': 'Another',
  'widget.openWord': 'Open in Voca',
  'widget.loading': 'Loading…',
  'widget.lookupFailed': 'Couldn’t look up “{word}”. Check your connection.',
  'widget.notAWord': '“{word}” doesn’t look like a word.',
  'widget.didYouMean': 'Did you mean',
  'widget.previousEpisode': 'Previous episode',
  'widget.nextEpisode': 'Next episode',
  'widget.showMeaning': 'Tap to see the meaning',
  'widget.stillLearning': 'Still learning',
  'widget.recent': 'Recent',
  'widget.clear': 'Clear',
  'widget.previousSentence': 'Previous sentence',
  'widget.nextSentence': 'Next sentence',
  'widget.signIn': 'Sign in on Voca to practise your own words',
} satisfies Catalog;
