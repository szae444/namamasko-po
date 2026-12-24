import { useState } from 'react';
import { Copy, Eye, EyeOff, Maximize2 } from 'lucide-react';
import type { WalletConfig } from '../data/wallets';
import { hasMaskedDigits, maskAccount } from '../lib/format';
import { useQrData } from '../lib/useQrData';
import { SparkMark } from './Ornaments';

type WalletCardProps = {
  wallet: WalletConfig;
  index: number;
  onEnlarge: () => void;
  onCopy: (text: string, label: string) => void;
};

function primaryNumberLabel(wallet: WalletConfig): string {
  return wallet.id === 'gcash' ? 'GCash number' : 'Account number';
}

export function WalletCard({ wallet, index, onEnlarge, onCopy }: WalletCardProps) {
  const [revealed, setRevealed] = useState(false);
  const { dataUrl, error, loading } = useQrData(wallet);
  const isSample = !wallet.qrImage;
  const numberLabel = primaryNumberLabel(wallet);
  const secondaryLabel = wallet.secondaryLabel.trim() || 'Alternate bank';
  const hasSecondary = wallet.secondaryNumber.trim().length > 0;
  const numberHidden = hasMaskedDigits(wallet.accountNumber);
  const secondaryHidden = hasMaskedDigits(wallet.secondaryNumber);
  const shownNumber = numberHidden
    ? wallet.accountNumber
    : revealed
      ? wallet.accountNumber
      : maskAccount(wallet.accountNumber);
  const shownSecondary = secondaryHidden
    ? wallet.secondaryNumber
    : revealed
      ? wallet.secondaryNumber
      : maskAccount(wallet.secondaryNumber);
  const qrAlt = isSample
    ? `Sample QR code for ${wallet.name}; replace it with an official code before sending money`
    : `Official ${wallet.name} payment QR code`;

  return (
    <article
      className={`wallet-card wallet-card--${wallet.accent}`}
      aria-labelledby={`wallet-${wallet.id}-name`}
    >
      <header className="wallet-card__head">
        <div className="wallet-card__head-top">
          <span className="wallet-card__eyebrow">E-Aguinaldo</span>
          <span className="wallet-card__serial">QR {String(index + 1).padStart(2, '0')}</span>
        </div>
        <h3 className="wallet-card__name" id={`wallet-${wallet.id}-name`}>
          {wallet.name}
        </h3>
        <SparkMark className="wallet-card__mark" size={22} />
      </header>

      <div className="wallet-card__body">
        <div className="wallet-card__qr-zone">
          <button
            type="button"
            className="qr-tile qr-tile--card"
            onClick={onEnlarge}
            aria-label={`Enlarge ${wallet.name} QR code`}
          >
            {dataUrl ? (
              <img src={dataUrl} alt={qrAlt} width={640} height={640} decoding="async" />
            ) : (
              <span className="qr-tile__placeholder">
                {loading ? 'Preparing QR…' : 'QR unavailable'}
              </span>
            )}
          </button>
          <div className="wallet-card__qr-caption">
            <p className="wallet-card__qr-label">{isSample ? 'Sample QR' : 'Official QR'}</p>
            <p className="wallet-card__qr-note">
              {isSample ? 'Swap in your real code via Customize.' : wallet.qrFileName || 'Official wallet QR'}
            </p>
          </div>
          {error ? (
            <p className="wallet-card__error" role="alert">
              {error}
            </p>
          ) : null}
        </div>

        <div className="wallet-card__details">
          <div className="wallet-card__row">
            <span className="wallet-card__label">Account name</span>
            <span className="wallet-card__value wallet-card__value--name">{wallet.accountName}</span>
          </div>

          <div className="wallet-card__row wallet-card__row--number">
            <div className="wallet-card__number-block">
              <span className="wallet-card__label">{numberLabel}</span>
              <span className={`wallet-card__value wallet-card__value--number${revealed ? '' : ' is-masked'}`}>
                {shownNumber}
              </span>
            </div>
            {!numberHidden ? (
              <div className="wallet-card__row-actions">
                <button
                  type="button"
                  className="copy-chip"
                  onClick={() => setRevealed((value) => !value)}
                  aria-label={revealed ? `Hide ${numberLabel}` : `Show ${numberLabel}`}
                  aria-pressed={revealed}
                >
                  {revealed ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                  <span>{revealed ? 'Hide' : 'Show'}</span>
                </button>
                <button
                  type="button"
                  className="copy-chip copy-chip--copy"
                  onClick={() => onCopy(wallet.accountNumber, `${wallet.name} number`)}
                  aria-label={`Copy ${wallet.name} number`}
                >
                  <Copy size={15} aria-hidden="true" />
                  <span>Copy</span>
                </button>
              </div>
            ) : null}
          </div>

          {hasSecondary ? (
            <div className="wallet-card__row wallet-card__row--number">
              <div className="wallet-card__number-block">
                <span className="wallet-card__label">{secondaryLabel}</span>
                <span
                  className={`wallet-card__value wallet-card__value--number${revealed ? '' : ' is-masked'}`}
                >
                  {shownSecondary}
                </span>
              </div>
              {!secondaryHidden ? (
                <div className="wallet-card__row-actions">
                  <button
                    type="button"
                    className="copy-chip copy-chip--copy"
                    onClick={() => onCopy(wallet.secondaryNumber, `${secondaryLabel} number`)}
                    aria-label={`Copy ${secondaryLabel} number`}
                  >
                    <Copy size={15} aria-hidden="true" />
                    <span>Copy</span>
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          <p className="wallet-card__note">{wallet.note}</p>
        </div>

        <div className="wallet-card__actions">
          {!numberHidden ? (
            <button
              type="button"
              className="btn btn--small btn--primary"
              onClick={() => onCopy(wallet.accountNumber, `${wallet.name} number`)}
            >
              <Copy size={16} strokeWidth={2.3} aria-hidden="true" />
              Copy number
            </button>
          ) : null}
          <button type="button" className="btn btn--small btn--outline" onClick={onEnlarge}>
            <Maximize2 size={16} strokeWidth={2.3} aria-hidden="true" />
            Enlarge QR
          </button>
        </div>

        <p className={`wallet-card__sample${isSample ? '' : ' is-official'}`}>
          <SparkMark size={12} />
          {isSample
            ? 'Sample code only — replace it with your real wallet QR in Customize.'
            : 'Official payment QR. Double-check the account name before sending.'}
        </p>
      </div>
    </article>
  );
}
