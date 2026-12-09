// src/components/JobStatusChart.jsx
import React, { useEffect, useState } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts';
import api from '../services/api';
import useMedia from './ui/useMedia';

// Brand palette: teal, crimson, cocoa (extra keys reuse the palette)
const PALETTE = [
    ['#1F7A8C', '#72BFCD'],
    ['#C41E3A', '#F29AA8'],
    ['#7A4A33', '#CFA583'],
    ['#2A8A9C', '#A5D8E1'],
];

const prettify = (key) => String(key).replace(/[_-]/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

const FONT = "'Plus Jakarta Sans', Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";

const JobTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    const { name, value } = payload[0].payload;
    return (
        <div style={{ background: '#2B1A12', color: '#fff', borderRadius: 12, padding: '10px 14px', fontFamily: FONT, fontWeight: 700, fontSize: 13, boxShadow: '0 16px 32px -12px rgba(43,26,18,.4)' }}>
            {name}: {value} {Number(value) === 1 ? 'job' : 'jobs'}
        </div>
    );
};

const JobStatusChart = () => {
    const [chartData, setChartData] = useState([]);
    const isPhone = useMedia('(max-width: 639px)');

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
                    <span className="h-3 w-3 rounded-full" style={{ background: '#1F7A8C' }} />
                    Jobs by Status
                </span>
            </div>

            {/* Fixed chart box: 280px desktop / 220px mobile, full width, nothing clipped */}
            <div className="h-[260px] w-full md:h-[280px]">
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
                        <CartesianGrid vertical={false} stroke="rgba(163,147,132,.25)" />
                        <XAxis
                            dataKey="name" axisLine={false} tickLine={false} interval={0} tickMargin={10}
                            angle={isPhone ? -35 : 0} textAnchor={isPhone ? 'end' : 'middle'} height={isPhone ? 64 : 30}
                            tick={{ fill: '#7A6A5D', fontSize: isPhone ? 11 : 13, fontWeight: 600, fontFamily: FONT }}
                        />
                        <YAxis
                            axisLine={false} tickLine={false} allowDecimals={false} domain={[0, (max) => Math.max(max, 1)]}
                            tick={{ fill: '#A39384', fontSize: 12, fontFamily: FONT }}
                        />
                        <Tooltip content={<JobTooltip />} cursor={{ fill: 'rgba(42,138,156,.07)' }} />
                        <Bar dataKey="value" maxBarSize={60} radius={[8, 8, 0, 0]} animationDuration={900}>
                            {chartData.map((_, i) => <Cell key={i} fill={`url(#jobBar${i % PALETTE.length})`} />)}
                            <LabelList dataKey="value" position="top" style={{ fill: '#44342A', fontSize: 13, fontWeight: 700, fontFamily: FONT }} />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default JobStatusChart;
