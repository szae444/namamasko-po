import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Copy, ImageDown, X } from 'lucide-react';
import type { WalletConfig } from '../data/wallets';
import { copyToClipboard } from '../lib/clipboard';
import { preparePoster, type PreparedPoster } from '../lib/poster';
import { hasMaskedDigits, maskAccount } from '../lib/format';
import { useModalFocus } from '../lib/useModalFocus';
import { useQrData } from '../lib/useQrData';
import { PosterPreviewContent } from './PosterPreview';
import { SparkMark } from './Ornaments';

type QrModalProps = {
  wallet: WalletConfig;
  wallets: WalletConfig[];
  onClose: () => void;
};

export function QrModal({ wallet, wallets, onClose }: QrModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [posterBusy, setPosterBusy] = useState(false);
  const [poster, setPoster] = useState<PreparedPoster | null>(null);
  const [status, setStatus] = useState('');
  const { dataUrl, error, loading } = useQrData(wallet, 720);
  const isSample = !wallet.qrImage;
  const numberLabel = wallet.id === 'gcash' ? 'GCash number' : 'Account number';
  const secondaryLabel = wallet.secondaryLabel.trim() || 'Alternate bank';
  const hasSecondary = wallet.secondaryNumber.trim().length > 0;
  const numberHidden = hasMaskedDigits(wallet.accountNumber);
  const qrAlt = isSample
    ? `Sample QR code for ${wallet.name}; replace it with an official code before sending money`
    : `Official ${wallet.name} payment QR code`;

  useModalFocus(panelRef, onClose);

  const posterUrl = poster?.url;
  useEffect(() => {
    return () => {
      if (posterUrl) {
        URL.revokeObjectURL(posterUrl);
      }
    };
  }, [posterUrl]);

  async function handleDownloadPoster() {
    setPosterBusy(true);
    try {
      setPoster(await preparePoster(wallets.length > 0 ? wallets : [wallet]));
    } catch {
      setStatus('The poster could not be generated in this browser.');
    } finally {
      setPosterBusy(false);
    }
  }

  async function handleCopy() {
    const ok = await copyToClipboard(wallet.accountNumber);
    setStatus(
      ok
        ? 'Account number copied to clipboard.'
        : 'Could not copy. Select the number and copy it manually.',
    );
  }

  return createPortal(
    <div className="modal-layer">
      <button
        type="button"
        className="modal-backdrop"
        onClick={onClose}
        tabIndex={-1}
        aria-label="Close QR view"
      />
      <div
        className="qr-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-modal-title"
        aria-describedby="qr-modal-desc"
        ref={panelRef}
        tabIndex={-1}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close QR view"
          data-autofocus
        >
          <X size={20} strokeWidth={2.4} aria-hidden="true" />
        </button>

        <header className="qr-modal__head">
          <p className="qr-modal__eyebrow">E-Aguinaldo · {wallet.name}</p>
          <h2 className="qr-modal__title" id="qr-modal-title">
            {wallet.name} <em>QR</em>
          </h2>
          <p className="qr-modal__sub" id="qr-modal-desc">
            {isSample
              ? 'Sample code — swap in your official wallet QR in Customize.'
              : 'Official payment QR. Double-check the name before sending.'}
          </p>
        </header>

        {poster ? (
          <PosterPreviewContent
            poster={poster}
            altLabel="Namamasko Po! poster"
            onClose={() => setPoster(null)}
            closeLabel="Back to QR"
          />
        ) : (
          <>
        <div className="qr-modal__tile">
          {dataUrl ? (
            <img src={dataUrl} alt={qrAlt} width={720} height={720} decoding="async" />
          ) : (
            <span className="qr-tile__placeholder">
              {loading ? 'Preparing QR…' : 'QR unavailable'}
            </span>
          )}
          {error ? (
            <p className="qr-modal__error" role="alert">
              {error}
            </p>
          ) : null}
        </div>

        {isSample ? (
          <p className="qr-modal__sample">
            <SparkMark size={13} /> Sample QR — not a real payment code yet.
          </p>
        ) : null}

        <dl className="qr-modal__rows">
          <div>
            <dt>Account name</dt>
            <dd>{wallet.accountName}</dd>
          </div>
          <div>
            <dt>{numberLabel}</dt>
            <dd>
              <span className="qr-modal__number">
                {revealed ? wallet.accountNumber : maskAccount(wallet.accountNumber)}
              </span>
              {!numberHidden ? (
                <button
                  type="button"
                  className="qr-modal__reveal"
                  onClick={() => setRevealed((value) => !value)}
                  aria-pressed={revealed}
                >
                  {revealed ? 'Hide' : 'Show'}
                </button>
              ) : null}
            </dd>
          </div>
          {hasSecondary ? (
            <div>
              <dt>{secondaryLabel}</dt>
              <dd>
                <span className="qr-modal__number">
                  {revealed ? wallet.secondaryNumber : maskAccount(wallet.secondaryNumber)}
                </span>
              </dd>
            </div>
          ) : null}
        </dl>

        <div className="qr-modal__actions">
          {!numberHidden ? (
            <button type="button" className="btn btn--primary" onClick={handleCopy}>
              <Copy size={16} strokeWidth={2.3} aria-hidden="true" />
              Copy number
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn--outline"
            onClick={handleDownloadPoster}
            disabled={posterBusy}
          >
            <ImageDown size={16} strokeWidth={2.3} aria-hidden="true" />
            {posterBusy ? 'Preparing…' : 'Save poster'}
          </button>
          <button type="button" className="btn btn--outline" onClick={onClose}>
            Close
          </button>
        </div>

        <p className="qr-modal__status" role="status" aria-live="polite">
          {status}
        </p>
        {wallet.note ? <p className="qr-modal__note">“{wallet.note}”</p> : null}
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
