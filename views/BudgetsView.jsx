import React, { useState, useMemo } from 'react';
import { useFinance, useFormatCurrency } from '../state/FinanceContext';
import Card from '../components/ui/Card';
import Icons from '../components/Icons';
import { generateId, COLORS } from '../utils/helpers';

export default function BudgetsView() {
    const { state, dispatch } = useFinance();
    const { formatCurrency } = useFormatCurrency();

    /* ─── budgets with spending calc ─── */
    const budgetsWithSpending = useMemo(() => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        return state.budgets.map(b => {
            const spent = state.transactions
                .filter(t => t.type === 'expense' && t.category === b.category)
                .filter(t => {
                    const d = new Date(t.date);
                    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
                })
                .reduce((sum, t) => sum + t.amount, 0);
            return { ...b, spent, remaining: b.limit - spent, percent: Math.min((spent / b.limit) * 100, 100) };
        });
    }, [state.budgets, state.transactions]);

    const totalBudgeted = budgetsWithSpending.reduce((acc, curr) => acc + curr.limit, 0);
    const totalSpent = budgetsWithSpending.reduce((acc, curr) => acc + curr.spent, 0);
    const totalRemaining = totalBudgeted - totalSpent;

    const [showAdd, setShowAdd] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ category: '', limit: '', color: COLORS[0], icon: '🍔' });
    const [error, setError] = useState('');
    const [toast, setToast] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const EMOJIS = ['🍔', '🚗', '🏠', '🎮', '🛒', '💊', '⚡', '✈️'];

    const getProgressBarColor = (percent) => {
        if (percent > 80) return '#ef4444';
        if (percent >= 50) return '#f59e0b';
        return '#10b981';
    };

    const handleOpenForm = (budget = null) => {
        if (budget) {
            setFormData({ category: budget.category, limit: budget.limit, color: budget.color, icon: budget.icon || '💰' });
            setEditingId(budget.id);
        } else {
            setFormData({ category: '', limit: '', color: COLORS[0], icon: '🍔' });
            setEditingId(null);
        }
        setShowAdd(true);
        setError('');
    };

    const handleCloseForm = () => {
        setShowAdd(false);
        setEditingId(null);
        setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.category.trim() || !formData.limit) {
            setError('Both fields are required.');
            return;
        }
        const numLimit = parseFloat(formData.limit);
        if (numLimit <= 0) {
            setError('Limit must be greater than zero.');
            return;
        }
        setError('');

        if (editingId) {
            dispatch({ type: 'EDIT_BUDGET', payload: { ...formData, id: editingId, limit: numLimit } });
        } else {
            dispatch({ type: 'ADD_BUDGET', payload: { ...formData, id: generateId(), limit: numLimit } });
        }

        setToast(true);
        setTimeout(() => setToast(false), 2000);
        handleCloseForm();
    };

    return (
        <div className="space-y-6 animate-[fadeIn_0.5s_ease-out]">
            <div className="flex justify-between items-center relative">
                <h2 className="text-2xl font-bold text-white">Budgets</h2>
                <div className="flex items-center gap-4">
                    {toast && (
                        <div className="px-4 py-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 rounded-lg text-sm font-medium animate-[fadeIn_0.3s_ease-out_forwards]">
                            Budget saved!
                        </div>
                    )}
                    <button onClick={() => showAdd ? handleCloseForm() : handleOpenForm()} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 shadow-lg shadow-indigo-500/30">
                        <Icons.Plus /> {showAdd ? 'Cancel' : 'New Budget'}
                    </button>
                </div>
            </div>

            {/* Summary Bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-l-4 border-l-blue-500">
                    <div className="text-sm text-slate-400">Total Budgeted</div>
                    <div className="text-2xl font-bold text-white mt-1">{formatCurrency(totalBudgeted)}</div>
                </Card>
                <Card className="border-l-4 border-l-rose-500">
                    <div className="text-sm text-slate-400">Total Spent (This Month)</div>
                    <div className="text-2xl font-bold text-white mt-1">{formatCurrency(totalSpent)}</div>
                </Card>
                <Card className="border-l-4 border-l-emerald-500">
                    <div className="text-sm text-slate-400">Overall Remaining</div>
                    <div className="text-2xl font-bold text-white mt-1">{formatCurrency(totalRemaining > 0 ? totalRemaining : 0)}</div>
                </Card>
            </div>

            {showAdd && (
                <Card className="animate-[slideDown_0.3s_ease-out]">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <h3 className="text-lg font-semibold text-white">{editingId ? 'Edit Budget' : 'Create New Budget'}</h3>
                        {error && <div className="text-red-400 text-sm font-medium">{error}</div>}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1">Category Name</label>
                                <input type="text" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 transition-colors" placeholder="e.g. Groceries" />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1">Monthly Limit</label>
                                <input type="number" min="0.01" step="0.01" value={formData.limit} onChange={e => setFormData({ ...formData, limit: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 transition-colors" placeholder="e.g. 500.00" />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Icon</label>
                                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                                    {EMOJIS.map(emoji => (
                                        <button type="button" key={emoji} onClick={() => setFormData({ ...formData, icon: emoji })} className={`text-2xl p-2 rounded-xl transition-all duration-200 ${formData.icon === emoji ? 'bg-indigo-500/20 border-2 border-indigo-500 scale-110 shadow-lg shadow-indigo-500/20' : 'bg-slate-900 border-2 border-slate-800 hover:border-slate-600 hover:bg-slate-800'}`}>
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Color</label>
                                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                                    {COLORS.map(c => (
                                        <button type="button" key={c} onClick={() => setFormData({ ...formData, color: c })} className={`h-12 rounded-xl flex items-center justify-center transition-all duration-200 ${formData.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-110' : 'hover:scale-105 opacity-80 hover:opacity-100'}`} style={{ backgroundColor: c }}>
                                            {formData.color === c && <Icons.Check />}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-700/50">
                            <button type="button" onClick={handleCloseForm} className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors">Cancel</button>
                            <button type="submit" className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors shadow-lg shadow-emerald-500/20">{editingId ? 'Update Budget' : 'Save Budget'}</button>
                        </div>
                    </form>
                </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {budgetsWithSpending.map(budget => (
                    <Card key={budget.id} className="transition-transform hover:-translate-y-1 duration-200 group relative overflow-hidden">
                        {deletingId === budget.id ? (
                            <div className="absolute inset-0 z-10 bg-slate-800/95 backdrop-blur rounded-xl flex flex-col items-center justify-center animate-[fadeIn_0.2s_ease-out]">
                                <p className="text-white font-medium mb-4 text-lg">Delete this budget?</p>
                                <div className="flex gap-4">
                                    <button onClick={() => setDeletingId(null)} className="px-5 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors">Cancel</button>
                                    <button onClick={() => { dispatch({ type: 'DELETE_BUDGET', payload: budget.id }); setDeletingId(null); }} className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors shadow-lg shadow-red-500/30">Yes, delete</button>
                                </div>
                            </div>
                        ) : null}

                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl bg-slate-900/50 shadow-inner" style={{ border: `2px solid ${budget.color}` }}>
                                    {budget.icon || '💰'}
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-white leading-tight">{budget.category}</h3>
                                    <div className="text-sm text-slate-400 mt-0.5">{formatCurrency(budget.limit)} monthly limit</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-900 text-slate-300 border border-slate-700">
                                    {budget.percent.toFixed(0)}% Used
                                </span>
                                <button onClick={() => handleOpenForm(budget)} className="text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition-all p-2 rounded-lg bg-slate-700/0 hover:bg-slate-700/80">
                                    <Icons.Edit />
                                </button>
                                <button onClick={() => setDeletingId(budget.id)} className="text-slate-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-2 rounded-lg bg-slate-700/0 hover:bg-red-500/20 hover:shadow-[0_0_12px_rgba(239,68,68,0.3)]">
                                    <Icons.Trash />
                                </button>
                            </div>
                        </div>

                        <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden mb-3 border border-slate-700/50">
                            <div className="h-full rounded-full transition-all duration-1000 ease-out relative" style={{ width: `${Math.min(budget.percent, 100)}%`, backgroundColor: getProgressBarColor(budget.percent) }}>
                                <div className="absolute inset-0 bg-white/20 animate-[pulse_2s_infinite]"></div>
                            </div>
                        </div>

                        <div className="flex justify-between text-sm font-medium">
                            <span className="text-slate-300"><span style={{ color: getProgressBarColor(budget.percent) }}>{formatCurrency(budget.spent)}</span> spent</span>
                            <span className="text-slate-400">{formatCurrency(budget.remaining > 0 ? budget.remaining : 0)} remaining</span>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
