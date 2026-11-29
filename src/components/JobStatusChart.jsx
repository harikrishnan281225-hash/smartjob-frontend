// src/components/JobStatusChart.jsx
import React, { useEffect, useState } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts';
import api from '../services/api';

// Total = purple gradient, Assigned = cyan, Posted = light blue (extra keys reuse the palette)
const PALETTE = [
    ['#4F46E5', '#A5B4FC'],
    ['#06B6D4', '#A5F3FC'],
    ['#38BDF8', '#BAE6FD'],
    ['#7C3AED', '#C4B5FD'],
];

const prettify = (key) => String(key).replace(/[_-]/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

const FONT = "'Plus Jakarta Sans', Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";

const JobTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    const { name, value } = payload[0].payload;
    return (
        <div style={{ background: '#0B1220', color: '#fff', borderRadius: 12, padding: '10px 14px', fontFamily: FONT, fontWeight: 700, fontSize: 13, boxShadow: '0 16px 32px -12px rgba(11,18,32,.4)' }}>
            {name}: {value} {Number(value) === 1 ? 'job' : 'jobs'}
        </div>
    );
};

const JobStatusChart = () => {
    const [chartData, setChartData] = useState([]);

    useEffect(() => {
        const fetchJobStats = async () => {
            const res = await api.get('/admin/job-stats'); // The new endpoint
            const data = res.data;
            setChartData(Object.keys(data).map((key) => ({ name: prettify(key), value: Number(data[key]) || 0 })));
        };
        fetchJobStats();
    }, []);

    return (
        <div className="w-full">
            {/* Legend: top-right */}
            <div className="mb-2 flex justify-end">
                <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-slate-500">
                    <span className="h-3 w-3 rounded-full" style={{ background: '#4F46E5' }} />
                    Jobs by Status
                </span>
            </div>

            {/* Fixed chart box: 280px desktop / 220px mobile, full width, nothing clipped */}
            <div className="h-[220px] w-full md:h-[280px]">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart data={chartData} barCategoryGap="30%" margin={{ top: 18, right: 12, left: -8, bottom: 0 }}>
                        <defs>
                            {PALETTE.map(([top, bottom], i) => (
                                <linearGradient key={i} id={`jobBar${i}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor={top} stopOpacity={1} />
                                    <stop offset="100%" stopColor={bottom} stopOpacity={0.85} />
                                </linearGradient>
                            ))}
                        </defs>
                        <CartesianGrid vertical={false} stroke="rgba(148,163,184,.25)" />
                        <XAxis
                            dataKey="name" axisLine={false} tickLine={false} interval={0} tickMargin={10}
                            tick={{ fill: '#64748B', fontSize: 13, fontWeight: 600, fontFamily: FONT }}
                        />
                        <YAxis
                            axisLine={false} tickLine={false} allowDecimals={false} domain={[0, (max) => Math.max(max, 1)]}
                            tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: FONT }}
                        />
                        <Tooltip content={<JobTooltip />} cursor={{ fill: 'rgba(99,102,241,.07)' }} />
                        <Bar dataKey="value" maxBarSize={60} radius={[8, 8, 0, 0]} animationDuration={900}>
                            {chartData.map((_, i) => <Cell key={i} fill={`url(#jobBar${i % PALETTE.length})`} />)}
                            <LabelList dataKey="value" position="top" style={{ fill: '#334155', fontSize: 13, fontWeight: 700, fontFamily: FONT }} />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default JobStatusChart;
