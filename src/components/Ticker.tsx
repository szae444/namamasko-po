import { SparkMark } from './Ornaments';

const PHRASES = [
  'Maligayang Pasko',
  'Simbang Gabi',
  'Puto bumbong at tsaa',
  'Parol sa bawat kanto',
  'Aguinaldo via GCash o GoTyme',
  'Manigong Bagong Taon',
  'Namamasko po!',
];

export function Ticker() {
  return (
    <div className="ticker">
      <p className="sr-only">{PHRASES.join(' · ')}</p>
      <div className="ticker__track" aria-hidden="true">
        {[0, 1].map((groupIndex) => (
          <div className="ticker__group" key={groupIndex}>
            {PHRASES.map((phrase) => (
              <span className="ticker__item" key={`${groupIndex}-${phrase}`}>
                {phrase}
                <SparkMark className="ticker__spark" size={14} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
