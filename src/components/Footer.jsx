import React from 'react';

const LINKS = ['About', 'Help', 'Privacy', 'Terms', 'Contact'];

/** Slim footer shown on every page except /login and /register. */
const Footer = () => (
    <footer className="relative z-10 mt-10 border-t border-slate-200/70 bg-slate-100/80 px-4 py-5 text-center">
        <p className="text-sm font-medium text-slate-500">© 2026 Smart Job Portal • Made for Job Seekers</p>
        <nav aria-label="Footer" className="mx-auto mt-3 grid max-w-xs grid-cols-3 gap-x-2 gap-y-1 sm:mt-2 sm:flex sm:max-w-none sm:justify-center sm:gap-x-0">
            {LINKS.map((l, i) => (
                <React.Fragment key={l}>
                    <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        className="inline-flex min-h-[40px] items-center justify-center px-3 text-sm font-semibold text-slate-500 transition hover:text-indigo-600 sm:min-h-0"
                    >
                        {l}
                    </a>
                    {i < LINKS.length - 1 && <span aria-hidden="true" className="hidden self-center text-slate-300 sm:inline">|</span>}
                </React.Fragment>
            ))}
        </nav>
    </footer>
);

export default Footer;
