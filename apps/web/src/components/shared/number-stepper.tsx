'use client';

interface NumberStepperProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
}

export function NumberStepper({
  value,
  onChange,
  min,
  max,
  step = 1,
  disabled = false
}: NumberStepperProps) {
  function clamp(v: number) {
    return Math.min(max, Math.max(min, v));
  }

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    const parsed = parseFloat(e.target.value);
    if (!isNaN(parsed)) onChange(clamp(parsed));
  }

  return (
    <div
      className={`flex items-center border border-arena-border rounded-lg overflow-hidden transition-opacity ${disabled ? 'opacity-40 pointer-events-none' : ''}`}
    >
      <button
        type="button"
        onClick={() => onChange(clamp(value - step))}
        disabled={disabled || value <= min}
        className="px-3 py-2 bg-arena-surface hover:bg-arena-surface-hover text-sm font-bold disabled:opacity-30 transition-colors"
      >
        −
      </button>
      <input
        type="number"
        value={value}
        onChange={handleInput}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        className="w-16 text-center bg-transparent font-mono text-sm py-2 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => onChange(clamp(value + step))}
        disabled={disabled || value >= max}
        className="px-3 py-2 bg-arena-surface hover:bg-arena-surface-hover text-sm font-bold disabled:opacity-30 transition-colors"
      >
        +
      </button>
    </div>
  );
}
