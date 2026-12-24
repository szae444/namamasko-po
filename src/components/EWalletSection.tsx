import { useState } from 'react';
import { QrCode } from 'lucide-react';
import type { WalletId, WalletSettings } from '../data/wallets';
import { copyToClipboard } from '../lib/clipboard';
import { SparkMark } from './Ornaments';
import { QrModal } from './QrModal';
import { WalletCard } from './WalletCard';

type EWalletSectionProps = {
  settings: WalletSettings;
  onOpenCustomize: () => void;
  onNotify: (text: string, kind?: 'ok' | 'error') => void;
};

export function EWalletSection({ settings, onOpenCustomize, onNotify }: EWalletSectionProps) {
  const [openId, setOpenId] = useState<WalletId | null>(null);
  const openWallet = openId ? settings.wallets.find((wallet) => wallet.id === openId) ?? null : null;

  async function handleCopy(text: string, label: string) {
    const copied = await copyToClipboard(text);
    if (copied) {
      onNotify(`${label} copied to clipboard.`);
    } else {
      onNotify(`Could not copy the ${label}. Select it and copy manually.`, 'error');
    }
  }

  return (
    <section className="wallets" id="aguinaldo" aria-labelledby="wallets-title">
      <div className="wallets__inner">
        <div className="section-head section-head--wallets">
          <div className="section-head__main">
            <p className="section-index">
              <span>02</span> E-Aguinaldo
            </p>
            <h2 className="section-title" id="wallets-title">
              Padala ang aguinaldo. <em>Walang pila.</em>
            </h2>
          </div>
          <div className="section-note section-note--wallets">
            <p>
              Scan with GCash or GoTyme Bank. Or tap a card to enlarge the QR for a friend&rsquo;s
              phone.
            </p>
          </div>
        </div>

        <div className="wallets__band" aria-hidden="true">
          <span>Aguinaldo station</span>
          <span>Scan · Send · Salamat</span>
          <span>Pasko 2026</span>
        </div>

        <div className="wallets__grid">
          {settings.wallets.map((wallet, index) => (
            <WalletCard
              key={wallet.id}
              wallet={wallet}
              index={index}
              onEnlarge={() => setOpenId(wallet.id)}
              onCopy={handleCopy}
            />
          ))}
        </div>

        <div className="wallets__foot">
          <p className="wallets__sample-note">
            <SparkMark size={13} /> GCash and GoTyme use official payment QR codes. If a card is
            marked “Sample QR” it is not a payment code — replace it in Customize. Everything
            stays in this browser.
          </p>
          <button type="button" className="btn btn--ink" onClick={onOpenCustomize}>
            <QrCode size={17} strokeWidth={2.3} aria-hidden="true" />
            Customize my QR codes
          </button>
        </div>
      </div>

      {openWallet ? <QrModal wallet={openWallet} wallets={settings.wallets} onClose={() => setOpenId(null)} /> : null}
    </section>
  );
}
