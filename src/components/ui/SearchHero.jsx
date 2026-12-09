import React, { useState } from 'react';
import { FadeUp } from './Motion';
import { Icon } from './Icons';
import { SearchIllustration } from './Illustrations';

const JOB_TAGS = ['React', 'Java'];
const LOCATION_TAGS = ['Chennai', 'Remote'];

/**
 * Presentational hero search card. All state + handlers stay in the page;
 * Job title input, Location input and Search button keep the same order.
 */
const SearchHero = ({
    eyebrow, heading, text,
    query, setQuery, location, setLocation,
    onSearch, loading, enterToSearch = false,
    queryPlaceholder, locationPlaceholder,
    recent = [], onClearRecent,
}) => {
    const [showFilters, setShowFilters] = useState(false); // phones: location lives under a collapsible Filters button
    const keyHandler = enterToSearch ? (e) => e.key === 'Enter' && onSearch() : undefined;

    return (
        <FadeUp delay={0.05} className="glass-card mb-8 overflow-hidden p-6 md:p-8">
            <div className="grid items-center gap-6 lg:grid-cols-[1.9fr_1fr]">
                <div>
                    <p className="eyebrow mb-2 text-indigo-500">{eyebrow}</p>
                    <h2 className="text-2xl font-extrabold tracking-tight text-[#2B1A12] md:text-3xl">
                        {heading} <span className="text-gradient">faster.</span>
                    </h2>
                    <p className="mt-2 max-w-md text-sm font-medium text-slate-500">{text}</p>

                    <div className="mt-6 flex flex-col gap-3 md:flex-row">
                        <div className="input-wrap flex-grow max-md:order-1">
                            <Icon name="search" className="lead" />
                            <input
                                type="text" value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={keyHandler}
                                className="input input-icon"
                                placeholder={queryPlaceholder}
                            />
                        </div>
                        <button
                            type="button" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}
                            className="btn btn-secondary w-full md:hidden max-md:order-3"
                        >
                            <Icon name="filter" size={16} /> Filters
                            <Icon name="chevron" size={16} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                        </button>
                        <div className={`input-wrap w-full md:w-1/3 max-md:order-4 ${showFilters ? '' : 'max-md:hidden'}`}>
                            <Icon name="pin" className="lead" />
                            <input
                                type="text" value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                onKeyDown={keyHandler}
                                className="input input-icon"
                                placeholder={locationPlaceholder}
                            />
                        </div>
                        <button onClick={onSearch} disabled={loading} className="btn btn-primary w-full px-8 md:w-auto max-md:order-2">
                            {loading ? 'Searching...' : 'Search'}
                        </button>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2">
                        <span className="eyebrow mr-1">Popular</span>
                        {JOB_TAGS.map((t) => (
                            <button key={t} type="button" className="tag" onClick={() => setQuery(t)}>{t}</button>
                        ))}
                        {LOCATION_TAGS.map((t) => (
                            <button key={t} type="button" className="tag" onClick={() => setLocation(t)}>
                                <Icon name="pin" size={12} />{t}
                            </button>
                        ))}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="eyebrow mr-1 inline-flex items-center gap-1"><Icon name="history" size={12} />Recent</span>
                        {recent.length === 0 ? (
                            <span className="text-xs font-medium text-slate-400">Your recent searches will appear here.</span>
                        ) : (
                            <>
                                {recent.map((r, i) => (
                                    <button key={`${r.q}-${r.l}-${i}`} type="button" className="tag"
                                        onClick={() => { setQuery(r.q); setLocation(r.l); }}>
                                        {r.q}{r.l ? ` · ${r.l}` : ''}
                                    </button>
                                ))}
                                {onClearRecent && (
                                    <button type="button" onClick={onClearRecent} className="text-xs font-bold text-slate-400 hover:text-rose-500">Clear</button>
                                )}
                            </>
                        )}
                    </div>
                </div>

                <div className="hidden lg:block">
                    <SearchIllustration />
                </div>
            </div>
        </FadeUp>
    );
};

export default SearchHero;
