import { purchaseOffers } from './pricing.js';

const datasetId = import.meta.env.VITE_META_DATASET_ID?.trim();
let pendingPurchaseId;

export function initializeMetaPixel() {
  if (!/^\d+$/.test(datasetId ?? '')) return;

  window.fbq?.('set', 'autoConfig', false, datasetId);
  window.fbq?.('init', datasetId);
  window.fbq?.('trackSingle', datasetId, 'PageView');
}

export const trackLead = () => {
  if (datasetId) window.fbq?.('trackSingle', datasetId, 'Lead');
};

export const trackCheckout = () => {
  if (datasetId) window.fbq?.('trackSingle', datasetId, 'InitiateCheckout');
};

function rememberPurchase(purchase) {
  window.history.replaceState({ ...window.history.state, metaPurchase: purchase }, '');
}

export async function trackPurchase(path) {
  if (!/^\d+$/.test(datasetId ?? '')) return;

  const { amount, currency } = purchaseOffers[path];
  const purchase = window.history.state?.metaPurchase ?? { eventId: crypto.randomUUID() };
  const { eventId } = purchase;

  if (!purchase.pixelSent && typeof window.fbq === 'function') {
    window.fbq('trackSingle', datasetId, 'Purchase', { value: amount, currency }, { eventID: eventId });
    purchase.pixelSent = true;
  }
  rememberPurchase(purchase);

  if (purchase.serverSent || pendingPurchaseId === eventId) return;
  pendingPurchaseId = eventId;
  try {
    const response = await fetch('/api/meta-purchase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, path }),
      referrerPolicy: 'origin',
      keepalive: true,
    });
    if (response.ok && window.history.state?.metaPurchase?.eventId === eventId) {
      rememberPurchase({ ...purchase, serverSent: true });
    }
  } catch {
    // A reload can retry the server event with the same ID.
  } finally {
    if (pendingPurchaseId === eventId) pendingPurchaseId = undefined;
  }
}
