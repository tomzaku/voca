import { TvSingAlong } from '../TvSingAlong';
import { defineActivity } from '../activity';

// The TV by the stage: put on a YouTube video, follow the words, sing it.

export default defineActivity({
  id: 'tv', skill: 'speaking', kind: 'practice', key: 'Tv',
  emoji: '📺', icon: 'tv', place: 'Sân khấu cải lương', order: 25,
  Screen: TvSingAlong,
});
