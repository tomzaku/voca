import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { FormattedMessage } from 'react-intl';

/** "That's a Pro feature", with the way to get Pro right next to it. */
export function proToast(message: string): void {
  toast(
    (self) => (
      <span className="flex items-center gap-3">
        <span>{message}</span>
        <Link to="/pro" onClick={() => toast.dismiss(self.id)} className="shrink-0 font-bold text-accent-cyan hover:underline">
          <FormattedMessage id="pro.get" />
        </Link>
      </span>
    ),
    { icon: '👑', duration: 5000 },
  );
}
