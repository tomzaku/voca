import { useWorld } from '../world';
import { defineActivity } from '../activity';

// The collections list: kept at Tàng Thư Lâu with everything else about words.

function Screen() {
  return useWorld().collectionsHall(null);
}

export default defineActivity({
  id: 'collections', skill: 'vocabulary', kind: 'tool', key: 'Collections',
  emoji: '🗂️', icon: 'chest', place: 'Tàng Thư Lâu', order: 70,
  Screen,
});
