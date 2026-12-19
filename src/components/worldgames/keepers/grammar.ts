import { grammarAdvice } from '../../../lib/keeperAdvice';
import { defineKeeper } from '../keeper';

// Thầy Năm the schoolmaster, in Quốc Học's forecourt.

export default defineKeeper({
  skill: 'grammar',
  nameId: 'world.keeperGrammar',
  useAdvice: (recap) => grammarAdvice(recap),
});
