import { useEffect, useState } from 'react';
import * as QRCode from 'qrcode';
import { buildQrPayload, resolveQrImage, type WalletConfig } from '../data/wallets';

const QR_DARK = '#1A1916';
const QR_LIGHT = '#FFFFFF';

export type QrState = {
  dataUrl: string | null;
  error: string | null;
  loading: boolean;
};

export function useQrData(wallet: WalletConfig, width = 640): QrState {
  const uploaded = resolveQrImage(wallet.qrImage);
  const [state, setState] = useState<QrState>(() =>
    uploaded
      ? { dataUrl: uploaded, error: null, loading: false }
      : { dataUrl: null, error: null, loading: true },
  );
  const payload = buildQrPayload(wallet);

  useEffect(() => {
    let cancelled = false;

    if (uploaded) {
      setState({ dataUrl: uploaded, error: null, loading: false });
      return () => {
        cancelled = true;
      };
    }

    setState((previous) => ({ dataUrl: previous.dataUrl, error: null, loading: true }));

    QRCode.toDataURL(payload, {
      errorCorrectionLevel: 'M',
      margin: 4,
      width,
      type: 'image/png',
      color: { dark: QR_DARK, light: QR_LIGHT },
    })
      .then((dataUrl) => {
        if (!cancelled) {
          setState({ dataUrl, error: null, loading: false });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({
            dataUrl: null,
            error: 'The QR code could not be generated in this browser.',
            loading: false,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [payload, uploaded, width]);

  return state;
}
