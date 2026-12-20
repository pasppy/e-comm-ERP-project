import React, { useEffect, useRef, useState } from 'react';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const EMPTY_FORM = {
  fullName: '',
  mobile: '',
  house: '',
  street: '',
  city: '',
  state: 'Karnataka',
  pinCode: '',
  instructions: '',
  isDefault: false,
};

function validateField(name, value) {
  const v = (value || '').trim();
  switch (name) {
    case 'fullName':
      if (!v) return 'Full name is required.';
      if (v.length < 2) return 'Enter at least 2 characters.';
      return '';
    case 'mobile':
      if (!v) return 'Mobile number is required.';
      if (!/^[6-9]\d{9}$/.test(v)) return 'Enter a valid 10-digit Indian mobile number.';
      return '';
    case 'house':
      if (!v) return 'House / Flat / Building is required.';
      return '';
    case 'street':
      if (!v) return 'Street / Area is required.';
      return '';
    case 'city':
      if (!v) return 'City is required.';
      return '';
    case 'state':
      if (!v) return 'State is required.';
      return '';
    case 'pinCode':
      if (!v) return 'PIN code is required.';
      if (!/^\d{6}$/.test(v)) return 'Enter a valid 6-digit PIN code.';
      return '';
    default:
      return '';
  }
}

export default function AddressForm({
  initialData = null,
  onSave,
  onCancel,
  submitLabel = 'Save Address',
}) {
  const [form, setForm] = useState(initialData ? { ...EMPTY_FORM, ...initialData } : EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const formRef = useRef(null);

  useEffect(() => {
    setForm(initialData ? { ...EMPTY_FORM, ...initialData } : EMPTY_FORM);
    setErrors({});
    setTouched({});
  }, [initialData]);

  const handleChange = (name, value) => {
    let cleanValue = value;
    if (name === 'mobile') cleanValue = value.replace(/\D/g, '').slice(0, 10);
    if (name === 'pinCode') cleanValue = value.replace(/\D/g, '').slice(0, 6);

    setForm((prev) => ({ ...prev, [name]: cleanValue }));
    if (errors[name]) {
      const nextErr = validateField(name, cleanValue);
      setErrors((prev) => ({ ...prev, [name]: nextErr }));
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateField(name, form[name]);
    setErrors((prev) => ({ ...prev, [name]: err }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const requiredFields = ['fullName', 'mobile', 'house', 'street', 'city', 'state', 'pinCode'];
    const newErrors = {};
    requiredFields.forEach((field) => {
      const err = validateField(field, form[field]);
      if (err) newErrors[field] = err;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstInvalidKey = requiredFields.find((f) => newErrors[f]);
      const el = formRef.current?.querySelector(`[name="${firstInvalidKey}"]`);
      if (el) el.focus();
      return;
    }

    onSave({
      fullName: form.fullName.trim(),
      mobile: form.mobile.trim(),
      house: form.house.trim(),
      street: form.street.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pinCode: form.pinCode.trim(),
      instructions: form.instructions.trim(),
      isDefault: Boolean(form.isDefault),
    });
  };

  const inputClass = (name) =>
    `w-full min-h-[46px] px-3.5 bg-surface border text-sm text-ink focus:outline-none transition-colors ${
      errors[name] ? 'border-status-error' : 'border-line focus:border-ink-strong'
    }`;

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="addr-fullName" className="block text-xs font-medium text-ink mb-1">
            Full Name <span aria-hidden="true" className="text-accent">*</span>
          </label>
          <input
            id="addr-fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={form.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            onBlur={() => handleBlur('fullName')}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'err-fullName' : undefined}
            className={inputClass('fullName')}
          />
          {errors.fullName && (
            <p id="err-fullName" className="mt-1 text-xs text-status-error">
              {errors.fullName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="addr-mobile" className="block text-xs font-medium text-ink mb-1">
            Mobile Number <span aria-hidden="true" className="text-accent">*</span>
          </label>
          <input
            id="addr-mobile"
            name="mobile"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            required
            placeholder="10-digit mobile number"
            value={form.mobile}
            onChange={(e) => handleChange('mobile', e.target.value)}
            onBlur={() => handleBlur('mobile')}
            aria-invalid={Boolean(errors.mobile)}
            aria-describedby={errors.mobile ? 'err-mobile' : undefined}
            className={`${inputClass('mobile')} tabular-nums`}
          />
          {errors.mobile && (
            <p id="err-mobile" className="mt-1 text-xs text-status-error">
              {errors.mobile}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="addr-house" className="block text-xs font-medium text-ink mb-1">
          House / Flat / Building <span aria-hidden="true" className="text-accent">*</span>
        </label>
        <input
          id="addr-house"
          name="house"
          type="text"
          autoComplete="address-line1"
          required
          value={form.house}
          onChange={(e) => handleChange('house', e.target.value)}
          onBlur={() => handleBlur('house')}
          aria-invalid={Boolean(errors.house)}
          aria-describedby={errors.house ? 'err-house' : undefined}
          className={inputClass('house')}
        />
        {errors.house && (
          <p id="err-house" className="mt-1 text-xs text-status-error">
            {errors.house}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="addr-street" className="block text-xs font-medium text-ink mb-1">
          Street / Area / Locality <span aria-hidden="true" className="text-accent">*</span>
        </label>
        <input
          id="addr-street"
          name="street"
          type="text"
          autoComplete="address-line2"
          required
          value={form.street}
          onChange={(e) => handleChange('street', e.target.value)}
          onBlur={() => handleBlur('street')}
          aria-invalid={Boolean(errors.street)}
          aria-describedby={errors.street ? 'err-street' : undefined}
          className={inputClass('street')}
        />
        {errors.street && (
          <p id="err-street" className="mt-1 text-xs text-status-error">
            {errors.street}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="addr-city" className="block text-xs font-medium text-ink mb-1">
            City <span aria-hidden="true" className="text-accent">*</span>
          </label>
          <input
            id="addr-city"
            name="city"
            type="text"
            autoComplete="address-level2"
            required
            value={form.city}
            onChange={(e) => handleChange('city', e.target.value)}
            onBlur={() => handleBlur('city')}
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'err-city' : undefined}
            className={inputClass('city')}
          />
          {errors.city && (
            <p id="err-city" className="mt-1 text-xs text-status-error">
              {errors.city}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="addr-state" className="block text-xs font-medium text-ink mb-1">
            State <span aria-hidden="true" className="text-accent">*</span>
          </label>
          <select
            id="addr-state"
            name="state"
            autoComplete="address-level1"
            required
            value={form.state}
            onChange={(e) => handleChange('state', e.target.value)}
            onBlur={() => handleBlur('state')}
            className={inputClass('state')}
          >
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="addr-pinCode" className="block text-xs font-medium text-ink mb-1">
            PIN Code <span aria-hidden="true" className="text-accent">*</span>
          </label>
          <input
            id="addr-pinCode"
            name="pinCode"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            required
            maxLength={6}
            placeholder="6-digit PIN"
            value={form.pinCode}
            onChange={(e) => handleChange('pinCode', e.target.value)}
            onBlur={() => handleBlur('pinCode')}
            aria-invalid={Boolean(errors.pinCode)}
            aria-describedby={errors.pinCode ? 'err-pinCode' : undefined}
            className={`${inputClass('pinCode')} tabular-nums`}
          />
          {errors.pinCode && (
            <p id="err-pinCode" className="mt-1 text-xs text-status-error">
              {errors.pinCode}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="addr-instructions" className="block text-xs font-medium text-ink mb-1">
          Delivery Instructions <span className="text-ink-muted font-normal">(Optional)</span>
        </label>
        <input
          id="addr-instructions"
          name="instructions"
          type="text"
          placeholder="Gate code, landmark, or preferred drop-off note"
          value={form.instructions}
          onChange={(e) => handleChange('instructions', e.target.value)}
          className={inputClass('instructions')}
        />
      </div>

      <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer select-none pt-1">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(e) => handleChange('isDefault', e.target.checked)}
          className="w-4 h-4 accent-ink"
        />
        <span>Set as default delivery address</span>
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          className="px-6 py-3 bg-ink text-canvas text-xs uppercase tracking-editorial font-medium hover:bg-ink/88 transition-colors"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-3 border border-line-strong text-xs uppercase tracking-editorial font-medium text-ink hover:bg-subtle transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
