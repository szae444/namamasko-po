import { useRef } from 'react';
import { Snowflake } from 'lucide-react';

type FooterProps = {
  onCustomize: () => void;
  snowOn: boolean;
  reducedMotion: boolean;
  onToggleSnow: () => void;
  onResetAll: () => void;
};

export function Footer({ onCustomize, snowOn, reducedMotion, onToggleSnow, onResetAll }: FooterProps) {
  const topLinkRef = useRef<HTMLAnchorElement>(null);
  const snowActive = snowOn && !reducedMotion;

  return (
    <footer className="footer" id="footer">
      <div className="footer__inner">
        <div className="footer__top">
          <div className="footer__signoff">
            <p className="footer__script">Maligayang Pasko!</p>
            <p className="footer__sub">at Manigong Bagong Taon.</p>
          </div>
          <p className="footer__hand">Salamat sa pagdalaw. Ingat ka pauwi.</p>
        </div>

        <div className="footer__cols">
          <div className="footer__col">
            <h2>Sa page na ito</h2>
            <ul>
              <li><a href="#carols">Carols &amp; songbook</a></li>
              <li><a href="#aguinaldo">E-aguinaldo QR codes</a></li>
              <li><a href="#guestbook">Guestbook</a></li>
              <li>
                <button type="button" className="footer__link" onClick={onCustomize}>
                  Customize my QR codes
                </button>
              </li>
            </ul>
          </div>

          <div className="footer__col">
            <h2>Keep it local</h2>
            <p>
              No accounts, no analytics, no cookies. Your notes, QR settings, and sound volume
              stay in this browser. The carols are knitted live with the Web Audio API.
            </p>
          </div>

          <div className="footer__col">
            <h2>Ambience</h2>
            <button
              type="button"
              role="switch"
              aria-checked={snowActive}
              className="snow-switch"
              disabled={reducedMotion}
              onClick={onToggleSnow}
            >
              <Snowflake size={18} strokeWidth={2.2} aria-hidden="true" />
              <span className="snow-switch__label">Let it snow</span>
              <span className="snow-switch__track" aria-hidden="true">
                <span className="snow-switch__thumb" />
              </span>
            </button>
            <p className="footer__small">
              {reducedMotion
                ? 'Reduced motion is on — snow and sway are paused.'
                : snowActive
                  ? 'Gentle flakes are drifting. Toggle off for a still page.'
                  : 'Snow is off. Toggle on for gentle flakes.'}
            </p>
          </div>
        </div>

        <div className="footer__bottom">
          <p>© 2026 Namamasko Po! · Made for the kanto.</p>
          <div className="footer__bottom-links">
            <button type="button" className="footer__link" onClick={onResetAll}>
                Reset site data
            </button>
            <a
              ref={topLinkRef}
              href="#top"
              onClick={() => {
                if (reducedMotion) {
                  window.scrollTo(0, 0);
                }
              }}
            >
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
