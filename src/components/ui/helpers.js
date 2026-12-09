const GRADS = [
    'linear-gradient(135deg,#2A8A9C,#186474)',
    'linear-gradient(135deg,#B5805B,#7A4A33)',
    'linear-gradient(135deg,#E5586F,#C41E3A)',
    'linear-gradient(135deg,#1F7A8C,#7A4A33)',
    'linear-gradient(135deg,#C41E3A,#7A4A33)',
    'linear-gradient(135deg,#7A4A33,#1F7A8C)',
];

export const hashGrad = (s = '') => {
    let h = 0;
    for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return GRADS[h % GRADS.length];
};

export const getInitials = (name = '') => {
    const parts = String(name).trim().split(/[\s._@-]+/).filter(Boolean);
    if (!parts.length) return '?';
    return (parts[0][0] + (parts.length > 1 ? parts[1][0] : '')).toUpperCase();
};


export const meaningful = (v) => !!v && !/^(not specified|n\/a|null|undefined)$/i.test(String(v).trim());

/** "2h ago" style label. Accepts ISO strings, dates or 'YYYY-MM-DD'. */
export const timeAgo = (value) => {
    if (!value) return '';
    const t = new Date(value).getTime();
    if (Number.isNaN(t)) return '';
    const sec = Math.max(0, Math.floor((Date.now() - t) / 1000));
    if (sec < 60) return 'just now';
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    const day = Math.floor(hr / 24);
    if (day < 30) return `${day}d ago`;
    const mo = Math.floor(day / 30);
    if (mo < 12) return `${mo}mo ago`;
    return `${Math.floor(mo / 12)}y ago`;
};

/** Best display name: real name, else the part of the email before "@". */
export const displayNameOf = (user = {}) => {
    const email = user.email || '';
    const raw = (user.fullName || user.username || '').trim();
    if (raw && raw !== email && !raw.includes('@')) return raw;
    const src = email || raw;
    return src.split('@')[0] || 'User';
};
