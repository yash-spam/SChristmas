import { LETTER_FALLBACK } from '@/lib/content';
import Experience from './experience';

export const dynamic = 'force-dynamic';

export default function Page() {
  const hint = process.env.PASSWORD_HINT ?? '';
  return <Experience hint={hint} letterText={LETTER_FALLBACK} />;
}
