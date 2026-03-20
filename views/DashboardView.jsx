import React, { useMemo } from 'react';
import {
    AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { useFinance, useFormatCurrency } from '../state/FinanceContext';
import Card from '../components/ui/Card';
import KPICard from '../components/ui/KPICard';
import Icons from '../components/Icons';
import { formatDate, COLORS } from '../utils/helpers';

export default function DashboardView({ onNavigate }) {
    const { state } = useFinance();
    const { formatCurrency, currencySymbol } = useFormatCurrency();

    /* ───── KPI stats ───── */
    const stats = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

        let currIncome = 0, currExpense = 0, lastIncome = 0, lastExpense = 0;

        state.transactions.forEach(t => {
            const d = new Date(t.date);
            if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
                if (t.type === 'income') currIncome += t.amount;
                else currExpense += t.amount;
            } else if (d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear) {
                if (t.type === 'income') lastIncome += t.amount;
                else lastExpense += t.amount;
            }
        });

        const totalBalance = state.accounts.reduce((acc, curr) => acc + curr.balance, 0);
        const currSavingsRate = currIncome ? ((currIncome - currExpense) / currIncome) * 100 : 0;
        const lastSavingsRate = lastIncome ? ((lastIncome - lastExpense) / lastIncome) * 100 : 0;

        const currNet = currIncome - currExpense;
        const lastNet = lastIncome - lastExpense;

        const calcChange = (curr, last) =>
            last === 0 ? (curr > 0 ? 100 : 0) : (((curr - last) / last) * 100).toFixed(1);

        return {
            totalBalance,
            balanceChange: calcChange(currNet, lastNet),
            balancePositive: currNet >= lastNet,
            income: currIncome,
            incomeChange: calcChange(currIncome, lastIncome),
            expense: currExpense,
            expenseChange: calcChange(currExpense, lastExpense),
            savingsRate: currSavingsRate.toFixed(1),
            savingsRateChange: (currSavingsRate - lastSavingsRate).toFixed(1),
        };
    }, [state.transactions, state.accounts]);

    /* ───── Monthly data (12 months) ───── */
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

    /* ───── Last 6 months (simplified) ───── */
    const sixMonthChartData = useMemo(() => monthlyChartData.slice(-6), [monthlyChartData]);

    /* ───── Category pie ───── */
    const categoryChartData = useMemo(() => {
        const data = {};
        state.transactions
            .filter(t => t.type === 'expense')
            .forEach(t => {
                data[t.category] = (data[t.category] || 0) + t.amount;
            });
        return Object.entries(data)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);
    }, [state.transactions]);

    /* ───── Weekly bar ───── */
    const weeklyChartData = useMemo(() => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const data = Array(7).fill(0).map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return { name: days[d.getDay()], amount: 0, fullDate: d.toISOString().split('T')[0] };
        });
        state.transactions.forEach(t => {
            const entry = data.find(d => d.fullDate === t.date);
            if (entry && t.type === 'expense') entry.amount += t.amount;
        });
        return data;
    }, [state.transactions]);

    /* ───── Render ───── */
    return (
        <div className="space-y-6 animate-[fadeIn_0.5s_ease-out]">
            {/* KPI Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard title="Total Balance" value={formatCurrency(stats.totalBalance)} change={stats.balanceChange} isPositive={stats.balancePositive} icon={Icons.Accounts} />
                <KPICard title="Monthly Income" value={formatCurrency(stats.income)} change={stats.incomeChange} isPositive={stats.incomeChange >= 0} icon={Icons.ArrowUp} />
                <KPICard title="Monthly Expenses" value={formatCurrency(stats.expense)} change={stats.expenseChange} isPositive={stats.expenseChange <= 0} icon={Icons.ArrowDown} />
                <KPICard title="Savings Rate" value={`${stats.savingsRate}%`} change={stats.savingsRateChange} isPositive={stats.savingsRateChange >= 0} icon={Icons.Analytics} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Area Chart */}
                <Card className="lg:col-span-2">
                    <h3 className="text-lg font-semibold text-white mb-4">Income vs Expenses (6 Months)</h3>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={sixMonthChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${currencySymbol}${v}`} />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} />
                                <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" isAnimationActive={true} />
                                <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" isAnimationActive={true} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Donut Chart */}
                <Card>
                    <h3 className="text-lg font-semibold text-white mb-4">Spending by Category</h3>
                    <div className="h-72 w-full flex items-center justify-center">
                        {categoryChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={categoryChartData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none" isAnimationActive={true}>
                                        {categoryChartData.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} formatter={value => formatCurrency(value)} />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="text-slate-500">No expenses this month</div>
                        )}
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Bar Chart */}
                <Card>
                    <h3 className="text-lg font-semibold text-white mb-4">Weekly Spending</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={weeklyChartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `${currencySymbol}${v}`} />
                                <Tooltip cursor={{ fill: '#334155', opacity: 0.4 }} contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} formatter={value => formatCurrency(value)} />
                                <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} isAnimationActive={true} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Recent Transactions */}
                <Card className="lg:col-span-2 overflow-hidden">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-white">Recent Transactions</h3>
                        <button onClick={() => onNavigate('Transactions')} className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">View All</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-slate-400 text-sm border-b border-slate-700/50">
                                    <th className="pb-3 font-medium">Description</th>
                                    <th className="pb-3 font-medium hidden sm:table-cell">Category</th>
                                    <th className="pb-3 font-medium hidden sm:table-cell">Date</th>
                                    <th className="pb-3 font-medium text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {state.transactions.slice(0, 5).map(t => (
                                    <tr key={t.id} className="border-b border-slate-700/50 last:border-0 hover:bg-slate-700/20 transition-colors">
                                        <td className="py-3 text-white font-medium flex items-center gap-2">
                                            {t.title}
                                            {t.isDemo && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-700 text-slate-400">DEMO</span>}
                                        </td>
                                        <td className="py-3 text-slate-300 hidden sm:table-cell"><span className="px-2 py-1 bg-slate-700 rounded-md text-xs">{t.category}</span></td>
                                        <td className="py-3 text-slate-400 text-sm hidden sm:table-cell">{formatDate(t.date)}</td>
                                        <td className={`py-3 text-right font-semibold ${t.type === 'income' ? 'text-green-500' : 'text-white'}`}>
                                            {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                                        </td>
                                    </tr>
                                ))}
                                {state.transactions.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="py-8 text-center text-slate-500 text-sm">No recent transactions. Add one to get started!</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
}
