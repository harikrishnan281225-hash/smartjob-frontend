import React from 'react';
import { FloatingShapes, FadeUp } from './Motion';
import { Icon } from './Icons';

/** Presentational shell shared by Login & Register. */
const AuthShell = ({ title, subtitle, children }) => (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-[#FAF6F2] p-4">
        <FloatingShapes />
        <FadeUp className="glass-card relative z-10 w-full max-w-md p-6 sm:p-8 md:p-9">
            <div className="mb-7 text-center">
                <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl text-white"
                    style={{ background: 'linear-gradient(135deg,#1F7A8C,#186474)', boxShadow: '0 16px 30px -10px rgba(31,122,140,.7)' }}>
                    <Icon name="briefcase" size={26} />
                </span>
                <h2 className="text-[22px] font-extrabold tracking-tight text-[#2B1A12] sm:text-3xl">{title}</h2>
                <p className="mt-1.5 text-sm font-medium text-slate-500">{subtitle}</p>
            </div>
            {children}
        </FadeUp>
    </div>
);

export default AuthShell;
