import React from 'react';
import { Banknote, Smartphone } from 'lucide-react';

export default function PaymentSelector({
  selectedMethod,
  onSelect,
  disabled = false,
}) {
  const options = [
    {
      id: 'COD',
      title: 'Cash on Delivery (COD)',
      subtitle: 'Pay in cash or QR at your doorstep upon delivery.',
      icon: Banknote,
    },
    {
      id: 'UPI',
      title: 'UPI Payment',
      subtitle: 'Pay securely using your UPI ID.',
      icon: Smartphone,
    },
  ];

  return (
    <fieldset className="space-y-3" disabled={disabled}>
      <legend className="font-display text-xl sm:text-2xl text-ink mb-3">
        Choose Payment Method
      </legend>

      <div className="grid grid-cols-1 gap-3.5">
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = selectedMethod === opt.id;
          return (
            <label
              key={opt.id}
              className={`flex items-start gap-4 p-5 border bg-surface cursor-pointer transition-colors ${
                active
                  ? 'border-ink-strong ring-1 ring-ink-strong'
                  : 'border-line hover:border-ink/60'
              } ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={opt.id}
                checked={active}
                onChange={() => onSelect(opt.id)}
                className="mt-1 w-4 h-4 accent-ink shrink-0"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-ink" aria-hidden="true" />
                  <span className="text-sm font-semibold text-ink">{opt.title}</span>
                </div>
                <p className="text-xs text-ink-secondary mt-1">{opt.subtitle}</p>
              </div>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
