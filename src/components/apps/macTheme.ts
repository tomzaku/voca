import { useTheme } from '../../hooks/useTheme';
import { isInMacApp, onMacMessage } from './macApp';

// The Mac app sets Voca's theme from its own Theme menu: before a page loads (it writes the
// stored theme, which useTheme reads) and while it's open (this).
if (isInMacApp()) {
  onMacMessage((message) => {
    if (message.type === 'theme') useTheme.getState().setTheme(message.theme);
  });
}
