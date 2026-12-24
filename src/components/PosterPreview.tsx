import { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, Share2 } from 'lucide-react';
import {
  canSharePosterFile,
  sharePosterFile,
  triggerPosterDownload,
  type PreparedPoster,
} from '../lib/poster';
import { SparkMark } from './Ornaments';

type PosterPreviewProps = {
  poster: PreparedPoster;
  walletName: string;
  onClose: () => void;
  closeLabel?: string;
};

export function PosterPreviewContent({ poster, walletName, onClose, closeLabel = 'Done' }: PosterPreviewProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const coarsePointer =
    typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  const shareable = coarsePointer && canSharePosterFile(poster.file);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  async function handleSave() {
    setBusy(true);
    try {
      if (shareable) {
        const result = await sharePosterFile(poster.file);
        if (result === 'shared') {
          setStatus('Shared — save it to your gallery or files app from there.');
          return;
        }
        if (result === 'cancelled') {
          setStatus('Share cancelled. Use Download below, or long-press the image to save it.');
          return;
        }
      }
      doDownload();
    } finally {
      setBusy(false);
    }
  }

  function doDownload() {
    triggerPosterDownload(poster.url, poster.file.name);
    setStatus('Download started. Check your downloads — on a phone you can also long-press the image.');
  }

  return (
    <div className="poster-preview">
      <h3 className="poster-preview__title" ref={headingRef} tabIndex={-1} data-autofocus>
        Your poster is ready
      </h3>
      {poster.isSample ? (
        <p className="poster-preview__warn" role="note">
          <SparkMark size={13} /> Sample QR — add your official QR image to make this poster payable.
        </p>
      ) : null}
      <img
        className="poster-preview__img"
        src={poster.url}
        alt={`${walletName} aguinaldo poster preview`}
        draggable={false}
      />
      <p className="poster-preview__hint">
        Long-press the image to save it straight to your gallery, or use the buttons below.
      </p>
      <div className="poster-preview__actions">
        <button type="button" className="btn btn--primary" onClick={handleSave} disabled={busy}>
          {shareable ? (
            <Share2 size={16} strokeWidth={2.3} aria-hidden="true" />
          ) : (
            <Download size={16} strokeWidth={2.3} aria-hidden="true" />
          )}
          {busy ? 'Preparing…' : shareable ? 'Share / save image' : 'Download PNG'}
        </button>
        {shareable ? (
          <button type="button" className="btn btn--outline" onClick={doDownload} disabled={busy}>
            <Download size={16} strokeWidth={2.3} aria-hidden="true" />
            Download PNG
          </button>
        ) : null}
        <a
          className="btn btn--outline"
          href={poster.url}
          target="_blank"
          rel="noopener noreferrer"
          download={poster.file.name}
        >
          <ExternalLink size={16} strokeWidth={2.3} aria-hidden="true" />
          Open full size
        </a>
        <button type="button" className="btn btn--ghost" onClick={onClose}>
          {closeLabel}
        </button>
      </div>
      <p className="poster-preview__status" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
