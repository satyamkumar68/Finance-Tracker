import React, { useMemo } from 'react';
import {
    AreaChart, Area, BarChart, Bar, Cell, ComposedChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { useFinance, useFormatCurrency } from '../state/FinanceContext';
import Card from '../components/ui/Card';
import { COLORS } from '../utils/helpers';

export default function AnalyticsView() {
    const { state } = useFinance();
    const { formatCurrency, currencySymbol } = useFormatCurrency();

    /* ─── Monthly trend (12 months) ─── */
    const monthlyChartData = useMemo(() => {
        const months = {};
        for (let i = 11; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            months[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`] = {
                name: d.toLocaleString('en-US', { month: 'short' }),
                sortIndex: d.getFullYear() * 12 + d.getMonth(),
                income: 0,
                expense: 0,
            };
        }
        state.transactions.forEach(t => {
            const key = t.date.substring(0, 7);
            if (months[key]) {
                if (t.type === 'income') months[key].income += t.amount;
                else months[key].expense += t.amount;
            }
        });
        return Object.values(months).sort((a, b) => a.sortIndex - b.sortIndex);
    }, [state.transactions]);

    /* ─── Category breakdown ─── */
    const categoryChartData = useMemo(() => {
        const data = {};
        state.transactions
            .filter(t => t.type === 'expense')
            .forEach(t => { data[t.category] = (data[t.category] || 0) + t.amount; });
        return Object.entries(data)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);
    }, [state.transactions]);

    return (
        <div className="space-y-6 animate-[fadeIn_0.5s_ease-out]">
            <h2 className="text-2xl font-bold text-white mb-6">Analytics</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Income vs Expenses Trend */}
                <Card className="col-span-1 lg:col-span-2">
                    <h3 className="text-lg font-semibold text-white mb-4">Income vs Expenses Trend (12 Months)</h3>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={monthlyChartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                <CartesianGrid stroke="#334155" strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} />
                                <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={v => `${currencySymbol}${v}`} />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                <Bar dataKey="expense" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={true} />
                                <Line type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#1e293b' }} isAnimationActive={true} />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Top Spending Categories */}
                <Card>
                    <h3 className="text-lg font-semibold text-white mb-4">Top Spending Categories</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryChartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid stroke="#334155" strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" stroke="#94a3b8" tickFormatter={v => `${currencySymbol}${v}`} />
                                <YAxis dataKey="name" type="category" stroke="#94a3b8" width={80} />
                                <Tooltip cursor={{ fill: '#334155', opacity: 0.4 }} contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} formatter={v => formatCurrency(v)} />
                                <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} isAnimationActive={true}>
                                    {categoryChartData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Savings Over Time */}
                <Card>
                    <h3 className="text-lg font-semibold text-white mb-4">Savings Over Time</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={monthlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} />
                                <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} tickFormatter={v => `${currencySymbol}${v}`} />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                                <Area type="monotone" dataKey={(d) => d.income - d.expense} name="Net Savings" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorSavings)" isAnimationActive={true} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>
        </div>
    );
}
