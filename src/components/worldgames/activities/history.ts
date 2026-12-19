import { createElement } from 'react';
import { KhaiDinhTomb } from '../KhaiDinhTomb';
import { useWorld } from '../world';
import { defineActivity } from '../activity';

// Every word you've met, kept in Tàng Thư Lâu's archive.

function Screen() {
  return createElement(KhaiDinhTomb, { onLearn: useWorld().learnWord });
}

export default defineActivity({
  id: 'history', skill: 'vocabulary', kind: 'tool', key: 'Words',
  emoji: '📜', icon: 'scroll', place: 'Tàng Thư Lâu', order: 60,
  Screen,
});
