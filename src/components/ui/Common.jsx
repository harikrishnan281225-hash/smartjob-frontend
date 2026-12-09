import React from 'react';
import { FadeUp } from './Motion';

import { hashGrad, getInitials } from './helpers';

export const Avatar = ({ name, size = 40, round = true, label, className = '' }) => (
    <span
        aria-hidden="true"
        className={`inline-grid place-items-center shrink-0 select-none font-extrabold text-white ${className}`}
        style={{
            width: size, height: size,
            borderRadius: round ? 9999 : Math.round(size * 0.3),
            background: hashGrad(name),
            fontSize: Math.round(size * 0.38),
            boxShadow: '0 6px 14px -6px rgba(31,122,140,.55), inset 0 0 0 2px rgba(255,255,255,.35)',
        }}
    >
        {label ?? getInitials(name)}
    </span>
);

export const PageHeader = ({ eyebrow, title, subtitle, actions, className = '' }) => (
    <FadeUp className={`mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between ${className}`}>
        <div>
            {eyebrow && <p className="eyebrow mb-2 text-indigo-500">{eyebrow}</p>}
            <h1 className="h-page">{title}</h1>
            {subtitle && <p className="sub-page">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3 max-sm:[&>.btn]:w-full">{actions}</div>}
    </FadeUp>
);

/* Floating-label field. Works with <input> or <textarea> (as="textarea"). */
export const Field = ({ label, as = 'input', required, className = '', ...props }) => {
    const Tag = as;
    return (
        <div className={`field ${className}`}>
            <Tag {...props} required={required} placeholder=" " className="field-input" />
            <label>{label}{required && <span className="text-rose-500"> *</span>}</label>
        </div>
    );
};

export const PageSpinner = ({ label = 'Loading...', className = '' }) => (
    <div className={`flex flex-col items-center justify-center gap-3 py-16 ${className}`} role="status" aria-live="polite">
        <div className="spinner" />
        <p className="text-sm font-semibold text-slate-500">{label}</p>
    </div>
);
