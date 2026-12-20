import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function UPIPaymentSimulator({
  amount,
  defaultUpiId = 'aarav.mehta@okaxis',
  isProcessing,
  onPay,
}) {
  const [upiId, setUpiId] = useState(defaultUpiId);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isProcessing) return;

    const finalUpiId = upiId.trim();
    if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(finalUpiId)) {
      setError('Enter a valid UPI ID (for example: name@okaxis or user@upi).');
      return;
    }

    setError('');
    onPay(finalUpiId);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-line-strong bg-surface p-6 space-y-5"
    >
      <div className="space-y-2">
        <label htmlFor="upi-id-input" className="block text-xs uppercase tracking-editorial font-medium text-ink">
          Enter UPI ID
        </label>
        <input
          id="upi-id-input"
          type="text"
          disabled={isProcessing}
          value={upiId}
          onChange={(e) => {
            setUpiId(e.target.value);
            setError('');
          }}
          placeholder="username@bank"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          className="w-full h-11 px-3.5 bg-canvas border border-line text-sm text-ink focus:border-ink-strong focus:outline-none disabled:opacity-60"
        />
        {error && (
          <p role="alert" className="text-xs text-status-error">
            {error}
          </p>
        )}
        <p className="text-xs text-ink-muted">
          Format: username@bankhandle (you may keep your default UPI ID or edit it).
        </p>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-ink-secondary">
          <ShieldCheck className="w-4 h-4 text-status-success" aria-hidden="true" />
          <span>Encrypted UPI Checkout</span>
        </div>

        <button
          type="submit"
          disabled={isProcessing}
          className="h-12 px-7 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium inline-flex items-center justify-center gap-2 hover:bg-ink/88 disabled:opacity-55 disabled:pointer-events-none transition-colors tabular-nums"
        >
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          Pay {formatINR(amount)}
        </button>
      </div>
    </form>
  );
}
