'use client';

import { useState } from 'react';
import { requestMyLocation } from '../../data/myLocation';

const FAILED = {
  denied: 'Location not shared.',
  unavailable: "Couldn't find your location.",
  timeout: 'That took too long.',
  unsupported: "This browser can't share location.",
};

// "Share location": the browser asks first; if you say yes your position becomes
// one more place in the list. It's only used in this page, never sent anywhere.
export default function ShareLocation({ onShare }) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'asking' | a FAILED key

  async function handleClick() {
    setStatus('asking');
    try {
      onShare(await requestMyLocation());
      setStatus('idle');
    } catch (error) {
      setStatus(error?.reason ?? 'unavailable');
    }
  }

  return (
    <p className="info__share">
      <button type="button" onClick={handleClick} disabled={status === 'asking'}>
        {status === 'asking' ? 'Waiting for permission…' : 'Share my location'}
      </button>
      <span aria-live="polite">{FAILED[status]}</span>
    </p>
  );
}
