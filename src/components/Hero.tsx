import { ArrowDown, Play } from 'lucide-react';
import { ParolPrint } from './Ornaments';
import { assetUrl } from '../lib/assets';

export function Hero({ onPlayCarols }: { onPlayCarols: () => void }) {
  return <section className="collage-hero" aria-labelledby="hero-title">
    <div className="collage-hero__nav"><span>HOME</span><a href="#carols">SELECTED CAROLS</a><a href="#aguinaldo">E-AGUINALDO</a><span className="collage-hero__brand">Namamasko Po!</span><a href="#guestbook">GUESTBOOK</a><button type="button" onClick={() => document.getElementById('footer')?.scrollIntoView()}>ABOUT THIS PAGE</button></div>
    <div className="collage-hero__stage">
      <div className="collage-hero__pink-sheet" aria-hidden="true" />
      <span className="collage-hero__scribble" aria-hidden="true">★</span>
      <span className="collage-hero__orbit" aria-hidden="true">✳︎  ✦  ✳︎</span>
      <span className="collage-hero__background-word" aria-hidden="true">KANTO</span>
      <div className="collage-hero__copy">
        <p className="collage-hero__hand">Tuloy po kayo!</p>
        <h1 id="hero-title">Knock,<br />knock. <em>Namamasko po!</em></h1>
        <p className="collage-hero__intro">A little scrapbook for the songs, lights, and people that make Christmas feel like home.</p>
        <button className="collage-hero__cta" onClick={onPlayCarols}><Play size={15} fill="currentColor" aria-hidden="true" /> Play the carols</button>
        <a className="collage-hero__scroll" href="#carols">Scroll sa kanto <ArrowDown size={14} aria-hidden="true" /></a>
      </div>
      <figure className="collage-hero__parol"><ParolPrint label="A hand drawn Filipino parol lantern" /><figcaption>parol no. 01<br /><span>made for the kanto</span></figcaption></figure>
      <figure className="collage-hero__photo"><img src={assetUrl('art/carolers-print.svg')} alt="Illustrated carolers outside a glowing home" /><figcaption>caroling sa kanto · Pasko 1998</figcaption></figure>
      <article className="collage-hero__dossier"><span className="collage-hero__hole" /><span className="collage-hero__hole" /><span className="collage-hero__hole" /><p>WELCOME<br />TO THE WORLD OF</p><h2>Namamasko<br />Po!</h2><dl><div><dt>HANDOG</dt><dd>4 carols, 1 bright parol</dd></div><div><dt>PADALA</dt><dd>GCash · GoTyme Bank</dd></div><div><dt>TONIGHT</dt><dd>Kahit saan may kanto</dd></div></dl><span className="collage-hero__stamp">PASKO<br />2026</span></article>
      <div className="collage-hero__ticket">MALIGAYANG<br />PASKO!</div>
      <div className="collage-hero__label" aria-hidden="true">KEEP THIS<br />MEMORY</div>
    </div>
    <div className="collage-hero__footer"><span>ISANG GABI NG MUSIKA AT SAYA</span><a href="#carols">HEAR THE CAROLS <ArrowDown size={14} aria-hidden="true" /></a><span>PHILIPPINES · DECEMBER 2026</span></div>
  </section>;
}
