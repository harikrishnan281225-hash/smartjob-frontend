import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Icon } from '../components/ui/Icons';
import { FadeUp } from '../components/ui/Motion';
import heroImage from '../assets/intro-hero.jpg';

/** Brand logo: outlined rounded square with a briefcase + wordmark. */
export const JobSmartLogo = ({ size = 'md', light = false }) => {
    const box = size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';
    return (
        <span className="inline-flex items-center gap-3">
            <span
                className={`grid ${box} place-items-center rounded-[14px] border-[3px] ${light ? 'border-white/90 text-white' : 'border-teal-600 text-teal-600'}`}
                style={{ background: light ? 'rgba(255,255,255,.14)' : 'rgba(31,122,140,.08)' }}
            >
                <Icon name="briefcase" size={size === 'lg' ? 26 : 22} strokeWidth={2.2} />
            </span>
            <span className={`text-[30px] font-extrabold tracking-tight sm:text-4xl ${light ? 'text-white' : 'text-teal-600'}`}>JobSmart</span>
        </span>
    );
};

/** Intro / landing screen shown before the login page. */
const Intro = () => {
    const reduce = useReducedMotion();

    return (
        <div className="relative min-h-[100dvh] overflow-hidden bg-white lg:grid lg:grid-cols-2">
            {/* Left: content */}
            <div className="relative z-10 flex flex-col justify-between gap-10 px-6 py-8 sm:px-10 lg:min-h-[100dvh] lg:px-14 lg:py-12 xl:px-20">
                <FadeUp>
                    <JobSmartLogo />
                </FadeUp>

                <div className="max-w-[640px]">
                    <FadeUp delay={0.1}>
                        <h1 className="font-extrabold leading-[1.03] tracking-tight text-teal-800 text-[clamp(2.4rem,4.9vw,4.9rem)]">
                            <span className="block">JobSmart</span>
                            <span className="block">Find Your Dream</span>
                            <span className="block">Job <span className="text-crimson-600">Smarter</span></span>
                        </h1>
                    </FadeUp>
                    <FadeUp delay={0.22}>
                        <p className="mt-6 text-2xl font-medium text-cocoa-600 sm:text-3xl">AI matched jobs for you</p>
                    </FadeUp>
                    <FadeUp delay={0.34} className="mt-10 flex flex-col gap-4 sm:flex-row">
                        <Link
                            to="/register"
                            className="inline-flex min-h-[60px] items-center justify-center rounded-2xl bg-teal-600 px-10 text-xl font-bold text-white shadow-[0_18px_34px_-14px_rgba(31,122,140,.8)] transition hover:-translate-y-0.5 hover:bg-teal-700 active:scale-[.97]"
                        >
                            Get Started
                        </Link>
                        <Link
                            to="/login"
                            className="inline-flex min-h-[60px] items-center justify-center rounded-2xl border-2 border-teal-600 bg-white px-12 text-xl font-bold text-teal-600 transition hover:-translate-y-0.5 hover:bg-teal-50 active:scale-[.97]"
                        >
                            Login
                        </Link>
                    </FadeUp>
                </div>

                <div className="hidden items-center gap-2 text-sm font-semibold text-cocoa-500 lg:flex">
                    <span className="h-2 w-2 rounded-full bg-crimson-600" />
                    Smart matches. Faster hiring. Better careers.
                </div>
            </div>

            {/* Right: hero picture */}
            <div className="relative mx-4 mb-6 h-[420px] overflow-hidden rounded-[28px] sm:mx-8 lg:m-0 lg:h-auto lg:rounded-none">
                <motion.img
                    src={heroImage}
                    alt="Three colleagues browsing AI matched job openings together"
                    className="absolute inset-0 h-full w-full object-cover object-center"
                    initial={reduce ? false : { scale: 1.08, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
                />
                {/* soft fade into the white panel on large screens */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-6 bg-gradient-to-r from-white to-transparent lg:block" />

                <Link
                    to="/login"
                    className="absolute right-4 top-4 z-10 inline-flex min-h-[48px] items-center rounded-xl border border-teal-600/60 bg-white/70 px-6 text-lg font-semibold text-teal-700 backdrop-blur-md transition hover:bg-white hover:text-crimson-600 sm:right-8 sm:top-8 lg:right-10 lg:top-10"
                >
                    Skip Intro
                </Link>
            </div>
        </div>
    );
};

export default Intro;
