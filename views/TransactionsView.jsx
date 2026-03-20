import React, { useState, useMemo } from 'react';
import { useFinance, useFormatCurrency } from '../state/FinanceContext';
import Card from '../components/ui/Card';
import Icons from '../components/Icons';
import { formatDate, generateId } from '../utils/helpers';

export default function TransactionsView() {
    const { state, dispatch } = useFinance();
    const { formatCurrency } = useFormatCurrency();

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState({ search: '', type: 'all', category: 'all' });
    const [sort, setSort] = useState({ key: 'date', order: 'desc' });
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState('');

    const defaultFormData = {
        title: '', amount: '', type: 'expense',
        category: state.budgets[0]?.category || 'Other',
        date: new Date().toISOString().split('T')[0], notes: '',
    };
    const [formData, setFormData] = useState(defaultFormData);

    const hasDemoData = state.transactions.some(t => t.isDemo);

    /* ─── sort handler ─── */
    const handleSort = (key) => {
        setSort(prev => ({ key, order: prev.key === key && prev.order === 'desc' ? 'asc' : 'desc' }));
    };

    /* ─── filtered + sorted list ─── */
    const filteredAndSorted = useMemo(() => {
        let result = state.transactions.filter(t => {
            if (filter.type !== 'all' && t.type !== filter.type) return false;
            if (filter.category !== 'all' && t.category !== filter.category) return false;
            if (filter.search && !t.title.toLowerCase().includes(filter.search.toLowerCase())) return false;
            return true;
        });
        result.sort((a, b) => {
            let valA = a[sort.key];
            let valB = b[sort.key];
            if (sort.key === 'amount') { valA = parseFloat(valA); valB = parseFloat(valB); }
            if (sort.key === 'date') { valA = new Date(valA).getTime(); valB = new Date(valB).getTime(); }
            if (valA < valB) return sort.order === 'asc' ? -1 : 1;
            if (valA > valB) return sort.order === 'asc' ? 1 : -1;
            return 0;
        });
        return result;
    }, [state.transactions, filter, sort]);

    const itemsPerPage = 10;
    const totalPages = Math.ceil(filteredAndSorted.length / itemsPerPage);
    const paginatedItems = filteredAndSorted.slice((page - 1) * itemsPerPage, page * itemsPerPage);

    /* ─── open form for add or edit ─── */
    const openAddForm = () => {
        setFormData(defaultFormData);
        setEditingId(null);
        setError('');
        setShowForm(true);
    };

    const openEditForm = (t) => {
        setFormData({
            title: t.title,
            amount: t.amount,
            type: t.type,
            category: t.category,
            date: t.date,
            notes: t.notes || '',
        });
        setEditingId(t.id);
        setError('');
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setError('');
    };

    /* ─── submit ─── */
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.title.trim()) { setError('Title is required.'); return; }
        if (!formData.amount || parseFloat(formData.amount) <= 0) { setError('Amount must be greater than zero.'); return; }
        setError('');

        if (editingId) {
            dispatch({
                type: 'EDIT_TRANSACTION',
                payload: { ...formData, id: editingId, amount: parseFloat(formData.amount) },
            });
        } else {
            dispatch({
                type: 'ADD_TRANSACTION',
                payload: { ...formData, id: generateId(), amount: parseFloat(formData.amount) },
            });
        }
        closeForm();
    };

    /* ─── filter change resets page ─── */
    const updateFilter = (patch) => {
        setFilter(prev => ({ ...prev, ...patch }));
        setPage(1);
    };

    return (
        <div className="space-y-6 animate-[fadeIn_0.5s_ease-out]">
            {hasDemoData && (
                <div className="flex justify-center mb-4">
                    <button onClick={() => dispatch({ type: 'CLEAR_DEMO_DATA' })} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-medium transition-colors border border-slate-700 flex items-center gap-2">
                        <Icons.Trash /> Clear Demo Data
                    </button>
                </div>
            )}

            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">Transactions</h2>
                <button onClick={() => showForm ? closeForm() : openAddForm()} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 shadow-lg shadow-indigo-500/30">
                    <Icons.Plus /> {showForm ? 'Close' : 'Add Transaction'}
                </button>
            </div>

            {/* ─── Add / Edit Form ─── */}
            {showForm && (
                <Card className="animate-[slideDown_0.3s_ease-out]">
                    <h3 className="text-lg font-semibold text-white mb-4">{editingId ? 'Edit Transaction' : 'New Transaction'}</h3>
                    {error && <div className="mb-4 text-red-400 text-sm font-medium bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</div>}
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">Title</label>
                            <input type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 transition-colors" />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">Amount</label>
                            <input type="number" step="0.01" min="0.01" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 transition-colors" />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">Type</label>
                            <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 transition-colors">
                                <option value="expense">Expense</option>
                                <option value="income">Income</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">Category</label>
                            <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 transition-colors">
                                {formData.type === 'income'
                                    ? <option value="Income">Income</option>
                                    : state.budgets.map(b => <option key={b.id} value={b.category}>{b.category}</option>)
                                }
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1">Date</label>
                            <input type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 transition-colors" />
                        </div>
                        <div className="flex items-end gap-2">
                            <button type="submit" className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors">
                                {editingId ? 'Update' : 'Save'}
                            </button>
                            <button type="button" onClick={closeForm} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors">
                                Cancel
                            </button>
                        </div>
                    </form>
                </Card>
            )}

            {/* ─── Filters ─── */}
            <Card className="flex flex-col md:flex-row gap-4">
                <input type="text" placeholder="Search transactions..." value={filter.search} onChange={e => updateFilter({ search: e.target.value })} className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 transition-colors" />
                <select value={filter.type} onChange={e => updateFilter({ type: e.target.value })} className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 transition-colors">
                    <option value="all">All Types</option>
                    <option value="expense">Expenses</option>
                    <option value="income">Income</option>
                </select>
                <select value={filter.category} onChange={e => updateFilter({ category: e.target.value })} className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500 transition-colors">
                    <option value="all">All Categories</option>
                    {state.budgets.map(b => <option key={b.id} value={b.category}>{b.category}</option>)}
                    <option value="Income">Income</option>
                </select>
            </Card>

            {/* ─── Table ─── */}
            <Card className="overflow-hidden p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-800/50 text-slate-400 text-sm border-b border-slate-700 cursor-pointer">
                                <th className="p-4 font-medium hover:text-white transition-colors" onClick={() => handleSort('title')}>
                                    Title {sort.key === 'title' && (sort.order === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="p-4 font-medium hover:text-white transition-colors" onClick={() => handleSort('category')}>
                                    Category {sort.key === 'category' && (sort.order === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="p-4 font-medium hover:text-white transition-colors" onClick={() => handleSort('date')}>
                                    Date {sort.key === 'date' && (sort.order === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="p-4 font-medium text-right hover:text-white transition-colors" onClick={() => handleSort('amount')}>
                                    Amount {sort.key === 'amount' && (sort.order === 'asc' ? '↑' : '↓')}
                                </th>
                                <th className="p-4 font-medium text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedItems.length > 0 ? paginatedItems.map(t => (
                                <tr key={t.id} className="border-b border-slate-700/50 last:border-0 hover:bg-slate-700/20 transition-colors group relative">
                                    <td className="p-4 text-white font-medium flex items-center gap-2">
                                        {t.title}
                                        {t.isDemo && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-700 text-slate-400">DEMO</span>}
                                    </td>
                                    <td className="p-4"><span className="px-2 py-1 bg-slate-700/50 rounded-md text-xs text-slate-300">{t.category}</span></td>
                                    <td className="p-4 text-slate-400 text-sm">{formatDate(t.date)}</td>
                                    <td className={`p-4 text-right font-semibold ${t.type === 'income' ? 'text-green-500' : 'text-white'}`}>
                                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                                    </td>
                                    <td className="p-4 text-center">
                                        {deletingId === t.id ? (
                                            <div className="flex items-center justify-center gap-2">
                                                <button onClick={() => { dispatch({ type: 'DELETE_TRANSACTION', payload: t.id }); setDeletingId(null); }} className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-xs font-medium transition-colors">Delete</button>
                                                <button onClick={() => setDeletingId(null)} className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs font-medium transition-colors">Cancel</button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                                <button onClick={() => openEditForm(t)} className="text-slate-500 hover:text-indigo-400 transition-colors p-1" title="Edit">
                                                    <Icons.Edit />
                                                </button>
                                                <button onClick={() => setDeletingId(t.id)} className="text-slate-500 hover:text-red-500 transition-colors p-1" title="Delete">
                                                    <Icons.Trash />
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No transactions found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="p-4 border-t border-slate-700 flex justify-between items-center text-sm">
                        <span className="text-slate-400">Page {page} of {totalPages}</span>
                        <div className="flex gap-2">
                            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-white transition-colors">Prev</button>
                            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-white transition-colors">Next</button>
                        </div>
                    </div>
                )}
            </Card>

            {/* Empty State */}
            {state.transactions.length === 0 && !showForm && (
                <div className="py-20 flex flex-col items-center justify-center text-center animate-[fadeIn_0.5s_ease-out]">
                    <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mb-6 shadow-xl border border-slate-700">
                        <Icons.Transactions />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">No transactions yet</h3>
                    <p className="text-slate-400 max-w-md mx-auto mb-8">Your financial journey begins here! Add your first transaction to start unlocking intelligent insights, dynamic budgeting, and beautifully rendered charts seamlessly powered by your own data.</p>
                    <button onClick={openAddForm} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 shadow-lg shadow-indigo-500/30">
                        <Icons.Plus /> Add Your First Transaction
                    </button>
                </div>
            )}
        </div>
    );
}
