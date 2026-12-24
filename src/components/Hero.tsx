import { QrCode, Play } from 'lucide-react';
import { assetUrl } from '../lib/assets';
import { BellMark, CharmStar, Paperclip, ParolMark, ParolPrint, ScribbleArrow, StarMark } from './Ornaments';

type HeroProps = {
  onPlayCarols: () => void;
};

const NOTES = ['4 carols, built in', 'Works offline', 'QR ready'];

export function Hero({ onPlayCarols }: HeroProps) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__meta">
        <span>A Filipino Christmas scrapbook</span>
        <span className="hero__meta-mid">Pasko 2026 · Vol. 01</span>
        <span>Est. every December</span>
      </div>

      <div className="hero__grid">
        <div className="hero__copy">
          <p className="hero__hello">
            <span>Kumusta, kaibigan!</span>
            <ScribbleArrow className="hero__hello-arrow" />
          </p>

          <h1 className="hero__title" id="hero-title">
            <span className="hero__line">Knock,</span>
            <span className="hero__line">
              knock. <ParolMark className="hero__inline hero__inline--parol" />
            </span>
            <span className="hero__line">
              A carol <span className="hero__amp">&amp;</span>
            </span>
            <span className="hero__line hero__line--soft">a little</span>
            <span className="hero__line hero__line--last">
              aguinaldo <BellMark className="hero__inline hero__inline--bell" />
            </span>
          </h1>

          <p className="hero__lead">
            Maligayang Pasko! Play the carols, sing along, and send a little aguinaldo
            straight to my e-wallet — no envelope required.
          </p>

          <div className="hero__actions">
            <button type="button" className="btn btn--primary btn--lg" onClick={onPlayCarols}>
              <Play size={18} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
              Play the carols
            </button>
            <a className="btn btn--outline btn--lg" href="#aguinaldo">
              <QrCode size={18} strokeWidth={2.3} aria-hidden="true" />
              Send e-aguinaldo
            </a>
          </div>

          <ul className="hero__notes" aria-label="Good to know">
            {NOTES.map((note) => (
              <li key={note}>
                <StarMark size={11} />
                {note}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero__scene">
          <div className="folder">
            <div className="folder__tab" aria-hidden="true">
              Pasko file no. 1225
            </div>
            <div className="folder__body">
              <div className="scene__sky-paper" aria-hidden="true">
                <p className="scene__sky-kicker">Simbang Gabi</p>
                <p className="scene__sky-title">mga himig<br />para sa kanto</p>
                <div className="scene__sky-lines">
                  <span />
                  <span />
                  <span />
                </div>
                <p className="scene__sky-hand">kumanta nang mula sa puso</p>
              </div>

              <figure className="polaroid">
                <span className="tape tape--polaroid" aria-hidden="true" />
                <img
                  src={assetUrl('art/carolers-print.svg')}
                  alt="Risograph-style print of four carolers singing from songbooks outside a house with a glowing doorway under a starry blue sky."
                  width={640}
                  height={800}
                  decoding="async"
                />
                <figcaption>caroling sa kanto · Pasko 1998</figcaption>
              </figure>

              <article className="dossier" aria-label="Pasko dossier scrapbook note">
                <span className="dossier__hole dossier__hole--1" aria-hidden="true" />
                <span className="dossier__hole dossier__hole--2" aria-hidden="true" />
                <span className="dossier__hole dossier__hole--3" aria-hidden="true" />
                <Paperclip className="dossier__clip" />

                <header className="dossier__head">
                  <p className="dossier__eyebrow">Pasko file no. 1225</p>
                  <h2 className="dossier__title">Namamasko Po!</h2>
                  <p className="dossier__sub">Dossier ng karoling · Disyembre 24</p>
                </header>

                <dl className="dossier__rows">
                  <div>
                    <dt>MGA KAROLERO</dt>
                    <dd>The Neighborhood</dd>
                  </div>
                  <div>
                    <dt>HANDOG</dt>
                    <dd>4 carols, 1 maliwanag na parol</dd>
                  </div>
                  <div>
                    <dt>PADALA</dt>
                    <dd>GCash · GoTyme Bank</dd>
                  </div>
                  <div>
                    <dt>TONIGHT</dt>
                    <dd>Kahit saan may kanto</dd>
                  </div>
                </dl>

                <p className="dossier__stamp" aria-hidden="true">
                  Aguinaldo
                  <br />
                  accepted
                </p>
                <p className="dossier__hand">kumanta na kayo ha! — TM</p>
              </article>

              <figure className="art-card">
                <span className="tape tape--art" aria-hidden="true" />
                <ParolPrint className="art-card__img" label="Risograph-style illustration of a Filipino parol star lantern with paper streamers." />
                <figcaption>parol no. 01 · riso print</figcaption>
              </figure>

              <figure className="ephemera">
                <img
                  src={assetUrl('art/bell-print.svg')}
                  alt="Risograph-style print of two golden jingle bells tied with a crimson bow and pine sprigs on a deep green disc."
                  width={640}
                  height={640}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>jingle bell, circa 1225</figcaption>
              </figure>

              <div className="velvet-tag" aria-hidden="true">
                Maligayang Pasko
              </div>

              <CharmStar className="charm charm--a" />
              <CharmStar className="charm charm--b" />
              <CharmStar className="charm charm--c" />
            </div>
          </div>
        </div>
      </div>

      <div className="hero__foot">
        <span className="hero__foot-label">Scroll sa kanto</span>
        <a className="hero__scroll" href="#carols">
          Hear the carols
          <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}
