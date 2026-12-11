import { useEffect, useState } from 'react';
import { subscribe } from './toastBus';

// Bottom-right navy notice (the redesign's #notice) for save / delete /
// upload feedback. Any component calls notify(message) from toastBus;
// this component, rendered once in Layout, shows it for ~3.2s.
export default function Toast() {
  const [message, setMessage] = useState('');

  useEffect(() => subscribe((m) => setMessage(m)), []);

  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(() => setMessage(''), 3200);
    return () => clearTimeout(t);
  }, [message]);

  if (!message) return null;
  return (
    <div id="notice" role="status">
      {message}
    </div>
  );
}
