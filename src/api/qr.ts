import { BASE_URL, API_HEADERS } from '../config/constants';

export async function fetchMyQrs(token?: string) {
  if (!token) throw new Error('No access token provided');
  
  const res = await fetch(`${BASE_URL}/qr-codes/my-qrs`, {
    headers: {
      [API_HEADERS.AUTHORIZATION]: `Bearer ${token}`,
      [API_HEADERS.NGROK_SKIP_BROWSER_WARNING]: 'true',
    },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Failed to fetch QRs: ${res.status} ${body}`);
  }

  const data = await res.json().catch(() => []);
  return Array.isArray(data) ? data : [];
}

export default fetchMyQrs;

// Release (unassign) QR code from user account
export async function releaseQr(token: string, hash: string) {
  if (!token) throw new Error('No access token provided');
  if (!hash) throw new Error('No QR hash provided');

  const res = await fetch(`${BASE_URL}/qr-codes/${hash}/release`, {
    method: 'PATCH',
    headers: {
      [API_HEADERS.AUTHORIZATION]: `Bearer ${token}`,
      [API_HEADERS.CONTENT_TYPE]: API_HEADERS.CONTENT_TYPE_JSON,
      [API_HEADERS.NGROK_SKIP_BROWSER_WARNING]: 'true',
    },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Failed to release QR: ${res.status} ${body}`);
  }

  return await res.json().catch(() => null);
}

// Assign QR code to user account with custom name
export async function assignQr(token: string, hash: string, qrName: string) {
  if (!token) throw new Error('No access token provided');
  if (!hash) throw new Error('No QR hash provided');
  if (!qrName) throw new Error('No QR name provided');

  const res = await fetch(`${BASE_URL}/qr-codes/${hash}/assign`, {
    method: 'PATCH',
    headers: {
      [API_HEADERS.AUTHORIZATION]: `Bearer ${token}`,
      [API_HEADERS.CONTENT_TYPE]: API_HEADERS.CONTENT_TYPE_JSON,
      [API_HEADERS.NGROK_SKIP_BROWSER_WARNING]: 'true',
    },
    body: JSON.stringify({ qrName }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Failed to assign QR: ${res.status} ${body}`);
  }

  return await res.json().catch(() => null);
}
