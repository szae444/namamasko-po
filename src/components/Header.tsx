import { QrCode } from 'lucide-react';
import { StarMark } from './Ornaments';

type HeaderProps = {
  onCustomize: () => void;
};

export function Header({ onCustomize }: HeaderProps) {
  return (
    <header className="masthead">
      <div className="masthead__inner">
        <nav className="masthead__nav masthead__nav--left" aria-label="Christmas scrapbook sections">
          <a href="#carols">Carols</a>
          <a href="#aguinaldo">E-Aguinaldo</a>
        </nav>

        <a className="masthead__brand" href="#top" aria-label="Namamasko Po — back to top">
          <StarMark className="masthead__star masthead__star--left" size={15} />
          <span className="masthead__script">Namamasko Po!</span>
          <StarMark className="masthead__star masthead__star--right" size={13} />
        </a>

        <nav className="masthead__nav masthead__nav--right" aria-label="Guestbook and settings">
          <a href="#guestbook">Guestbook</a>
          <button type="button" className="masthead__customize" onClick={onCustomize}>
            <QrCode size={16} strokeWidth={2.3} aria-hidden="true" />
            Customize
          </button>
        </nav>
      </div>
    </header>
  );
}
