import { useTheme } from '../../hooks/useTheme';
import { isInMacApp, onMacMessage, tellMac } from './macApp';

// The Mac app sets Voca's theme from its own Theme menu: before a page loads (it writes the
// stored theme, which useTheme reads) and while it's open (this).
if (isInMacApp()) {
  onMacMessage((message) => {
    if (message.type === 'theme') useTheme.getState().setTheme(message.theme);
  });
  // Voca's own switch, back the other way: or the app would put its theme back on the next load.
  // It ignores the theme it already shows, so its own message coming back ends here.
  useTheme.subscribe((now, before) => {
    if (now.theme !== before.theme) tellMac({ type: 'theme', theme: now.theme });
  });
}
