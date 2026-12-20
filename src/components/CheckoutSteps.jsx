import React from 'react';
import { Check } from 'lucide-react';

const STEPS = [
  { id: 'bag', label: 'Bag' },
  { id: 'address', label: 'Delivery Address' },
  { id: 'payment', label: 'Payment' },
  { id: 'confirmed', label: 'Confirmed' },
];

export default function CheckoutSteps({ currentStep = 'address' }) {
  const currentIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.id === currentStep)
  );
  const current = STEPS[currentIdx];
  const next = STEPS[currentIdx + 1];

  return (
    <nav aria-label="Checkout progress" className="mb-8 pb-5 border-b border-line">
      {/* Mobile Progress Header (< 640px) */}
      <div className="sm:hidden space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[11px] uppercase tracking-editorial font-semibold px-2 py-0.5 bg-ink text-canvas tabular-nums shrink-0">
              Step {currentIdx + 1} of {STEPS.length}
            </span>
            <span className="text-sm font-semibold text-ink truncate">
              {current.label}
            </span>
          </div>
          {next && (
            <span className="text-[11px] text-ink-muted shrink-0">
              Next: {next.label}
            </span>
          )}
        </div>

        <ol className="grid grid-cols-4 gap-1.5" aria-hidden="true">
          {STEPS.map((step, idx) => {
            const filled = idx <= currentIdx;
            return (
              <li
                key={step.id}
                className={`h-1 transition-colors ${filled ? 'bg-ink' : 'bg-line'}`}
              />
            );
          })}
        </ol>
      </div>

      {/* Tablet & Desktop 4-Column Step Grid (>= 640px) */}
      <ol className="hidden sm:grid sm:grid-cols-4 gap-4 max-w-3xl">
        {STEPS.map((step, idx) => {
          const isCompleted = idx < currentIdx;
          const isCurrent = idx === currentIdx;
          return (
            <li
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
              className="space-y-2.5 min-w-0"
            >
              <div
                aria-hidden="true"
                className={`h-0.5 w-full ${
                  isCompleted || isCurrent ? 'bg-ink' : 'bg-line'
                }`}
              />
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-6 h-6 text-[11px] font-medium tabular-nums flex items-center justify-center border shrink-0 ${
                    isCompleted
                      ? 'bg-ink text-canvas border-ink'
                      : isCurrent
                        ? 'bg-surface text-ink border-ink-strong ring-1 ring-ink-strong'
                        : 'bg-subtle text-ink-muted border-line'
                  }`}
                >
                  {isCompleted ? <Check className="w-3 h-3" aria-hidden="true" /> : idx + 1}
                </span>
                <span
                  className={`text-xs uppercase tracking-editorial truncate ${
                    isCurrent
                      ? 'font-semibold text-ink'
                      : isCompleted
                        ? 'text-ink-secondary'
                        : 'text-ink-muted'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
