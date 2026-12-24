import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Download, ImageDown, ImageUp, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import {
  WALLET_ACCENTS,
  WALLET_IDS,
  cloneSettings,
  getDefaultSettings,
  parseImportedSettings,
  type WalletAccent,
  type WalletConfig,
  type WalletId,
  type WalletSettings,
} from '../data/wallets';
import { fileToQrDataUrl } from '../lib/image';
import { preparePoster, type PreparedPoster } from '../lib/poster';
import { useModalFocus } from '../lib/useModalFocus';
import { useQrData } from '../lib/useQrData';
import { PosterPreviewContent } from './PosterPreview';
import { SparkMark } from './Ornaments';

const ACCENT_LABELS: Record<WalletAccent, string> = {
  pine: 'Pine',
  tangerine: 'Tangerine',
  cobalt: 'Cobalt',
  crimson: 'Crimson',
  rose: 'Rose',
  sky: 'Sky',
};

type CustomizeDrawerProps = {
  settings: WalletSettings;
  onSave: (next: WalletSettings) => void;
  onClose: () => void;
};

export function CustomizeDrawer({ settings, onSave, onClose }: CustomizeDrawerProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const qrInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const tabRefs = useRef<Record<WalletId, HTMLButtonElement | null>>({
    gcash: null,
    bank: null,
  });
  const [draft, setDraft] = useState<WalletSettings>(() => cloneSettings(settings));
  const [activeId, setActiveId] = useState<WalletId>('gcash');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [qrBusy, setQrBusy] = useState(false);
  const [posterBusy, setPosterBusy] = useState(false);
  const [poster, setPoster] = useState<PreparedPoster | null>(null);

  const active = draft.wallets.find((wallet) => wallet.id === activeId) ?? draft.wallets[0];
  const { dataUrl: previewUrl, error: previewError, loading: previewLoading } = useQrData(active, 480);
  const numberLabel = active.id === 'gcash' ? 'GCash number' : 'Account number';

  useModalFocus(panelRef, onClose);

  const posterUrl = poster?.url;
  useEffect(() => {
    return () => {
      if (posterUrl) {
        URL.revokeObjectURL(posterUrl);
      }
    };
  }, [posterUrl]);

  function updateActive(patch: Partial<WalletConfig>) {
    setError(null);
    setDraft((previous) => ({
      ...previous,
      wallets: previous.wallets.map((wallet) =>
        wallet.id === activeId ? { ...wallet, ...patch } : wallet,
      ),
    }));
  }

  function changeTab(id: WalletId) {
    setActiveId(id);
    setError(null);
    setPoster(null);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = WALLET_IDS.indexOf(activeId);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % WALLET_IDS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + WALLET_IDS.length) % WALLET_IDS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = WALLET_IDS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const nextId = WALLET_IDS[nextIndex];
    changeTab(nextId);
    tabRefs.current[nextId]?.focus();
  }

  async function handleQrUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    setQrBusy(true);
    setError(null);
    setNotice(null);
    try {
      const dataUrl = await fileToQrDataUrl(file, 720);
      updateActive({ qrImage: dataUrl, qrFileName: file.name.slice(0, 80) });
      setNotice('QR image added to this draft. Save changes to use it on the page.');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'The image could not be prepared.');
    } finally {
      setQrBusy(false);
    }
  }

  async function handleDownloadPoster() {
    setPosterBusy(true);
    setError(null);
    setNotice(null);
    try {
      setPoster(await preparePoster(draft.wallets));
    } catch {
      setError('The poster could not be generated in this browser.');
    } finally {
      setPosterBusy(false);
    }
  }

  function closePoster() {
    setPoster(null);
  }

  function handleRemoveQr() {
    updateActive({ qrImage: null, qrFileName: '' });
    setNotice('QR image removed. The generated sample code will show until you add another.');
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'namamasko-wallets.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setError(null);
    setNotice('Wallet settings exported as namamasko-wallets.json. Keep the file private.');
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setNotice(null);
      setError('That JSON file is too large. Export a fresh settings file and try again.');
      return;
    }
    try {
      const imported = parseImportedSettings(await file.text());
      setDraft(imported);
      setError(null);
      setNotice('Settings imported into this draft. Review them, then save changes.');
    } catch (importError) {
      setNotice(null);
      setError(importError instanceof Error ? importError.message : 'That file could not be imported.');
    }
  }

  function handleResetDraft() {
    setDraft(getDefaultSettings());
    setActiveId('gcash');
    setError(null);
    setNotice('Default wallet settings restored in this draft. Save changes to apply them.');
  }

  function handleSave() {
    if (qrBusy || posterBusy) return;
    const incomplete = draft.wallets.find(
      (wallet) =>
        !wallet.name.trim() || !wallet.accountName.trim() || !wallet.accountNumber.trim(),
    );
    if (incomplete) {
      setActiveId(incomplete.id);
      setNotice(null);
      setError('Each wallet needs a label, account name, and account number before saving.');
      return;
    }
    onSave(cloneSettings(draft));
  }

  return createPortal(
    <div className="drawer-layer">
      <button
        type="button"
        className="modal-backdrop"
        onClick={onClose}
        tabIndex={-1}
        aria-label="Close customization"
      />
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customize-title"
        ref={panelRef}
        tabIndex={-1}
      >
        <header className="drawer__head">
          <div>
            <p className="drawer__eyebrow">Make it yours</p>
            <h2 className="drawer__title" id="customize-title">
              Customize my <em>QR codes</em>
            </h2>
          </div>
          <button
            type="button"
            className="modal-close drawer__close"
            onClick={onClose}
            aria-label="Close customization"
            data-autofocus
          >
            <X size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </header>

        <div className="drawer__body">
          <p className="drawer__intro">
            These wallet settings live only in this browser. GCash and GoTyme start with the
            official QR images shipped with the page. Upload or replace either image below, or
            remove one to fall back to a generated sample code.
          </p>

          <div className="drawer__tabs" role="tablist" aria-label="Choose a wallet to edit">
            {WALLET_IDS.map((id) => {
              const wallet = draft.wallets.find((item) => item.id === id);
              const selected = activeId === id;
              return (
                <button
                  key={id}
                  ref={(node) => {
                    tabRefs.current[id] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`customize-tab-${id}`}
                  aria-selected={selected}
                  aria-controls="customize-panel"
                  tabIndex={selected ? 0 : -1}
                  className={`drawer__tab drawer__tab--${wallet?.accent ?? 'sky'}${selected ? ' is-active' : ''}`}
                  onClick={() => changeTab(id)}
                  onKeyDown={handleTabKeyDown}
                >
                  {wallet?.name ?? id}
                </button>
              );
            })}
          </div>

          <div
            className="drawer__panel"
            id="customize-panel"
            role="tabpanel"
            aria-labelledby={`customize-tab-${activeId}`}
          >
            {poster ? (
              <PosterPreviewContent poster={poster} altLabel="Namamasko Po! poster" onClose={closePoster} />
            ) : (
              <>
            <div className="drawer__preview">
              <div className="qr-tile qr-tile--preview">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={`Live preview of the ${active.name} QR code`}
                    width={480}
                    height={480}
                    decoding="async"
                  />
                ) : (
                  <span className="qr-tile__placeholder">
                    {previewLoading ? 'Preparing preview…' : 'Preview unavailable'}
                  </span>
                )}
              </div>
              <div className="drawer__preview-copy">
                <p className="drawer__preview-label">Live preview</p>
                <p className="drawer__preview-note">
                  {active.qrImage
                    ? `Payment QR image: ${active.qrFileName || 'official QR'}`
                    : 'Sample contact code, generated from the fields below.'}
                </p>
                {previewError ? (
                  <p className="drawer__error" role="alert">
                    {previewError}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="drawer__grid">
              <div className="field">
                <label htmlFor="customize-wallet-name">Wallet label</label>
                <input
                  id="customize-wallet-name"
                  type="text"
                  maxLength={28}
                  value={active.name}
                  autoComplete="off"
                  onChange={(event) => updateActive({ name: event.currentTarget.value })}
                />
                <p className="field__hint">Shown on the card header and QR modal.</p>
              </div>
              <div className="field">
                <label htmlFor="customize-account-name">Account name</label>
                <input
                  id="customize-account-name"
                  type="text"
                  maxLength={60}
                  value={active.accountName}
                  autoComplete="off"
                  onChange={(event) => updateActive({ accountName: event.currentTarget.value })}
                />
                <p className="field__hint">Match the name on your wallet.</p>
              </div>
            </div>

            <div className="field">
              <label htmlFor="customize-account-number">{numberLabel}</label>
              <input
                id="customize-account-number"
                type="text"
                inputMode="numeric"
                maxLength={40}
                value={active.accountNumber}
                autoComplete="off"
                onChange={(event) => updateActive({ accountNumber: event.currentTarget.value })}
              />
              <p className="field__hint">Used by the copy buttons and the sample QR text.</p>
            </div>

            {activeId === 'bank' ? (
              <div className="drawer__grid">
                <div className="field">
                  <label htmlFor="customize-secondary-label">Second bank label</label>
                  <input
                    id="customize-secondary-label"
                    type="text"
                    maxLength={28}
                    value={active.secondaryLabel}
                    autoComplete="off"
                    placeholder="SeaBank"
                    onChange={(event) => updateActive({ secondaryLabel: event.currentTarget.value })}
                  />
                  <p className="field__hint">Optional. Leave blank to hide.</p>
                </div>
                <div className="field">
                  <label htmlFor="customize-secondary-number">Second bank account</label>
                  <input
                    id="customize-secondary-number"
                    type="text"
                    inputMode="numeric"
                    maxLength={40}
                    value={active.secondaryNumber}
                    autoComplete="off"
                    onChange={(event) => updateActive({ secondaryNumber: event.currentTarget.value })}
                  />
                  <p className="field__hint">Shown only when this has a value.</p>
                </div>
              </div>
            ) : null}

            <div className="field">
              <label htmlFor="customize-note">Short note</label>
              <textarea
                id="customize-note"
                rows={2}
                maxLength={160}
                value={active.note}
                onChange={(event) => updateActive({ note: event.currentTarget.value })}
              />
              <p className="field__hint">{active.note.length} / 160 characters</p>
            </div>

            <fieldset className="field accent-field">
              <legend>Header color</legend>
              <div className="accent-swatches">
                {WALLET_ACCENTS.map((accent) => (
                  <label key={accent} className="accent-swatch">
                    <input
                      type="radio"
                      name="wallet-accent"
                      value={accent}
                      checked={active.accent === accent}
                      onChange={() => updateActive({ accent })}
                    />
                    <span className={`accent-swatch__chip accent-swatch__chip--${accent}`} aria-hidden="true" />
                    <span className="accent-swatch__label">{ACCENT_LABELS[accent]}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <section className="drawer__qr-upload" aria-labelledby="customize-qr-heading">
              <div>
                <h3 id="customize-qr-heading">Official QR image</h3>
                <p>
                  Upload a screenshot or export from your wallet app: PNG, JPG, or WebP, up to 12
                  MB. It is resized in your browser and never leaves this device. Once your name
                  and QR are set here, download the poster (both wallet cards) to share anywhere.
                </p>
              </div>
              <input
                ref={qrInputRef}
                type="file"
                className="sr-only"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleQrUpload}
                tabIndex={-1}
                aria-hidden="true"
              />
              <div className="drawer__qr-actions">
                <button
                  type="button"
                  className="btn btn--small btn--outline"
                  onClick={() => qrInputRef.current?.click()}
                  disabled={qrBusy}
                >
                  <ImageUp size={16} strokeWidth={2.3} aria-hidden="true" />
                  {qrBusy ? 'Preparing…' : active.qrImage ? 'Replace image' : 'Upload QR image'}
                </button>
                {active.qrImage ? (
                  <button
                    type="button"
                    className="btn btn--small btn--ghost"
                    onClick={handleRemoveQr}
                    disabled={qrBusy || posterBusy}
                  >
                    <Trash2 size={15} strokeWidth={2.2} aria-hidden="true" />
                    Remove image
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn btn--small btn--outline"
                  onClick={handleDownloadPoster}
                  disabled={qrBusy || posterBusy}
                >
                  <ImageDown size={16} strokeWidth={2.3} aria-hidden="true" />
                  {posterBusy ? 'Preparing poster…' : 'Download poster'}
                </button>
              </div>
              {active.qrImage ? (
                <p className="drawer__qr-file">
                  <SparkMark size={11} /> {active.qrFileName || 'Uploaded QR image'}
                </p>
              ) : null}
            </section>

            <section className="drawer__data" aria-labelledby="customize-backup-heading">
              <h3 id="customize-backup-heading">Backup &amp; restore</h3>
              <p>
                Move your wallet settings to another browser with a JSON file. Images are included,
                so keep the export private.
              </p>
              <input
                ref={importInputRef}
                type="file"
                className="sr-only"
                accept="application/json,.json"
                onChange={handleImport}
                tabIndex={-1}
                aria-hidden="true"
              />
              <div className="drawer__data-actions">
                <button type="button" className="btn btn--small btn--outline" onClick={handleExport}>
                  <Download size={15} strokeWidth={2.3} aria-hidden="true" />
                  Export JSON
                </button>
                <button
                  type="button"
                  className="btn btn--small btn--outline"
                  onClick={() => importInputRef.current?.click()}
                >
                  <Upload size={15} strokeWidth={2.3} aria-hidden="true" />
                  Import JSON
                </button>
                <button
                  type="button"
                  className="btn btn--small btn--ghost drawer__reset"
                  onClick={handleResetDraft}
                >
                  <RotateCcw size={15} strokeWidth={2.3} aria-hidden="true" />
                  Reset to sample
                </button>
              </div>
            </section>

            {error ? (
              <p className="drawer__error drawer__error--main" role="alert">
                {error}
              </p>
            ) : null}
            {notice ? (
              <p className="drawer__notice" role="status">
                <SparkMark size={12} /> {notice}
              </p>
            ) : null}
              </>
            )}
          </div>
        </div>

        <footer className="drawer__foot">
          <p className="drawer__foot-note">Changes stay a draft until you save.</p>
          <div className="drawer__foot-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn--primary" onClick={handleSave} disabled={qrBusy || posterBusy}>
              Save changes
            </button>
          </div>
        </footer>
      </aside>
    </div>,
    document.body,
  );
}
