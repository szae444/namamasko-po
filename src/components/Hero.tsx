import { ArrowDown, Play } from 'lucide-react';
import { ParolPrint } from './Ornaments';

export function Hero({ onPlayCarols }: { onPlayCarols: () => void }) {
  return <section className="evening-hero" aria-labelledby="hero-title">
    <div className="evening-edition"><span>Isang gabi ng musika at saya</span><span>Philippines · Christmas 2026</span></div>
    <div className="evening-spread">
      <div className="evening-copy">
        <p className="evening-kicker">The door is open. Come a little closer.</p>
        <h1 id="hero-title">May we<br/><em>sing you</em><br/>a little joy?</h1>
        <p className="evening-intro">Sa bawat pintuan, may awit. A few familiar carols, a little Christmas kindness, and a warm welcome from our home to yours.</p>
        <div className="evening-actions"><button className="btn btn--primary" onClick={onPlayCarols}><Play size={16} aria-hidden="true"/>Listen & sing along</button><a href="#aguinaldo">Leave a little aguinaldo <span aria-hidden="true">↗</span></a></div>
      </div>
      <figure className="evening-lantern"><span className="lantern-caption">A light in every window</span><ParolPrint className="evening-parol" label="A festive Filipino star lantern in vermilion, gold and green"/><figcaption>Maligayang Pasko, kaibigan.<span>Made for the people we call home.</span></figcaption></figure>
    </div>
    <div className="evening-bottom"><span>01 — A Christmas evening, together</span><a href="#carols">The songbook <ArrowDown size={15} aria-hidden="true"/></a><span>Tuloy po kayo.</span></div>
  </section>;
}
