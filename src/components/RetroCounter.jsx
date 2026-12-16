import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useVisitorReport } from '../hooks/useVisitorReport';
import { counterDigits } from '../lib/visitorReport';
import './RetroCounter.css';

// Five LEDs per row, seven rows per digit. Draw the lit pixels in one path.
const glyphs = {
  0: [14, 17, 19, 21, 25, 17, 14],
  1: [4, 12, 4, 4, 4, 4, 14],
  2: [14, 17, 1, 2, 4, 8, 31],
  3: [30, 1, 1, 14, 1, 1, 30],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 16, 30, 1, 1, 30],
  6: [14, 16, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 1, 14],
  '-': [0, 0, 0, 14, 0, 0, 0],
};
const pixels = rows => rows.map((row, y) => Array.from({ length: 5 }, (_, x) =>
  row & (16 >> x) ? `M${x * 4} ${y * 4}h3v3h-3z` : '').join('')).join('');
const grid = pixels(Array(7).fill(31));
const paths = Object.fromEntries(Object.entries(glyphs).map(([key, rows]) => [key, pixels(rows)]));

export function RetroCounter({ total, status }) {
  const { locale, t } = useLanguage();
  const digits = counterDigits(total);
  const value = total == null ? (status === 'error' ? '' : t('Receiving…'))
    : new Intl.NumberFormat(locale).format(total);
  return (
    <span className="retro-counter">
      <span className="retro-case" dir="ltr" aria-hidden="true" translate="no">
        <span className="retro-glass">
          {[...digits].map((digit, index) => (
            <svg key={digits.length - index} viewBox="0 0 19 27" focusable="false">
              <path d={grid} className="retro-grid" />
              <path key={digit} d={paths[digit]} className="retro-lit" />
            </svg>
          ))}
        </span>
      </span>
      <span className="retro-caption">
        <span>Counted visits</span>
        <span className="retro-value">{value}</span>
        <span>{status === 'error' ? t('Could not load visitor counts.') : t('90 days')}</span>
      </span>
    </span>
  );
}

export function HomeCounter() {
  const { report, status } = useVisitorReport({ recordVisit: true });
  const { t } = useLanguage();
  return (
    <Link className="retro-link" to="/visitors" title={t('Open visitor dashboard')}>
      <RetroCounter total={report?.total} status={status} />
      <span className="retro-value">{t('Open visitor dashboard')}</span>
    </Link>
  );
}
