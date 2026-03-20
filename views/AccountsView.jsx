import React, { useState } from 'react';
import { useFinance, useFormatCurrency } from '../state/FinanceContext';
import Card from '../components/ui/Card';
import Icons from '../components/Icons';
import { generateId } from '../utils/helpers';

export default function AccountsView() {
    const { state, dispatch } = useFinance();
    const { formatCurrency } = useFormatCurrency();

    const totalAssets = state.accounts.filter(a => a.balance > 0).reduce((a, b) => a + b.balance, 0);
    const totalLiabilities = Math.abs(state.accounts.filter(a => a.balance < 0).reduce((a, b) => a + b.balance, 0));
    const netWorth = totalAssets - totalLiabilities;

    const [transfer, setTransfer] = useState({ from: '', to: '', amount: '' });
    const [showAddModal, setShowAddModal] = useState(false);
    const ACCOUNT_GRADIENTS = [
        'from-blue-600 to-indigo-700',
        'from-emerald-500 to-teal-700',
        'from-rose-500 to-red-700',
        'from-amber-500 to-orange-700',
        'from-purple-500 to-fuchsia-700',
        'from-cyan-500 to-blue-700',
    ];
    const [newAccount, setNewAccount] = useState({ name: '', type: 'Checking', balance: '', gradient: ACCOUNT_GRADIENTS[0], mask: '' });
    const [error, setError] = useState('');

    const handleTransfer = (e) => {
        e.preventDefault();
        if (!transfer.from || !transfer.to || transfer.from === transfer.to || !transfer.amount) {
            setError('Please select two different accounts and enter a valid amount.');
            return;
        }
        setError('');
        dispatch({ type: 'TRANSFER', payload: { from: transfer.from, to: transfer.to, amount: parseFloat(transfer.amount) } });
        setTransfer({ from: '', to: '', amount: '' });
    };

    const handleAddAccount = (e) => {
        e.preventDefault();
        const { name, type, balance, gradient, mask } = newAccount;
        if (!name.trim()) return setError('Account name is required.');
        if (balance === '') return setError('Balance is required.');
        if (!mask || !/^\d{4}$/.test(mask)) return setError('Last 4 digits must be exactly 4 numbers.');

        dispatch({
            type: 'ADD_ACCOUNT',
            payload: {
                id: generateId(),
                name,
                type,
                balance: parseFloat(balance),
                gradient,
                mask: `•••• ${mask}`,
            },
        });
        setShowAddModal(false);
        setNewAccount({ name: '', type: 'Checking', balance: '', gradient: ACCOUNT_GRADIENTS[0], mask: '' });
        setError('');
    };

    const handleDeleteAccount = (e, id) => {
        e.preventDefault();
        e.stopPropagation();
        if (state.accounts.length <= 1) return;
        dispatch({ type: 'DELETE_ACCOUNT', payload: id });
        if (transfer.from === id || transfer.to === id) {
            setTransfer({ from: '', to: '', amount: '' });
        }
    };

    return (
        <div className="space-y-6 animate-[fadeIn_0.5s_ease-out]">
            <div className="flex justify-between items-center relative">
                <h2 className="text-2xl font-bold text-white">Accounts & Net Worth</h2>
                <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 shadow-lg shadow-indigo-500/30">
                    <Icons.Plus /> New Account
                </button>
            </div>

            {/* Net Worth Meter */}
            <Card className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex-1">
                    <h3 className="text-lg text-slate-400 mb-1">Total Net Worth</h3>
                    <div className="text-4xl font-bold text-white">{formatCurrency(netWorth)}</div>
                    <div className="flex gap-4 mt-4 text-sm">
                        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-emerald-500"></div><span className="text-slate-300">Assets: {formatCurrency(totalAssets)}</span></div>
                        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-rose-500"></div><span className="text-slate-300">Liabilities: {formatCurrency(totalLiabilities)}</span></div>
                    </div>
                </div>
                <div className="w-full md:w-1/2 h-4 bg-slate-700 rounded-full overflow-hidden flex">
                    <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${(totalAssets / (totalAssets + totalLiabilities || 1)) * 100}%` }}></div>
                    <div className="h-full bg-rose-500 transition-all duration-1000" style={{ width: `${(totalLiabilities / (totalAssets + totalLiabilities || 1)) * 100}%` }}></div>
                </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {state.accounts.map(acc => (
                    <div key={acc.id} className={`rounded-xl p-6 text-white shadow-xl bg-gradient-to-br ${acc.gradient} relative overflow-hidden transition-transform hover:-translate-y-1 duration-200 group`}>
                        <div className="absolute top-0 right-0 p-4 opacity-50 transition-opacity duration-200 group-hover:opacity-0"><Icons.Accounts /></div>

                        <button
                            onClick={(e) => handleDeleteAccount(e, acc.id)}
                            className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center text-white/70 hover:text-white bg-black/20 hover:bg-red-500/80 rounded-lg transition-all duration-200 z-10 ${state.accounts.length <= 1 ? 'opacity-100 cursor-not-allowed hover:bg-black/20 text-white/50' : 'opacity-0 group-hover:opacity-100 cursor-pointer'}`}
                            title={state.accounts.length <= 1 ? 'Must keep at least one account' : 'Delete Account'}
                        >
                            <span className="text-2xl leading-none mb-1">&times;</span>
                        </button>

                        <div className="text-sm font-medium opacity-80 mb-2">{acc.type} Account</div>
                        <div className="text-2xl font-bold mb-6">{formatCurrency(acc.balance)}</div>
                        <div className="flex justify-between items-end mt-4">
                            <div>
                                <div className="text-xs opacity-70 mb-1">Account Number</div>
                                <div className="font-mono tracking-widest">{acc.mask}</div>
                            </div>
                            <div className="text-lg font-semibold">{acc.name}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Add Account Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
                    <Card className="relative z-10 w-full max-w-md bg-slate-800 border-slate-700 shadow-2xl animate-[slideDown_0.3s_ease-out]">
                        <h3 className="text-xl font-bold text-white mb-6">Add New Account</h3>
                        {error && <div className="mb-4 text-red-400 text-sm font-medium bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</div>}
                        <form onSubmit={handleAddAccount} className="space-y-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1">Account Name</label>
                                <input type="text" value={newAccount.name} onChange={e => setNewAccount({ ...newAccount, name: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500" placeholder="e.g. Chase Sapphire" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Account Type</label>
                                    <select value={newAccount.type} onChange={e => setNewAccount({ ...newAccount, type: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 appearance-none">
                                        <option value="Checking">Checking</option>
                                        <option value="Savings">Savings</option>
                                        <option value="Credit Card">Credit Card</option>
                                        <option value="Investment">Investment</option>
                                        <option value="Cash">Cash</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Current Balance</label>
                                    <input type="number" step="0.01" value={newAccount.balance} onChange={e => setNewAccount({ ...newAccount, balance: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500" placeholder="0.00" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1">Last 4 Digits</label>
                                <input type="text" maxLength="4" value={newAccount.mask} onChange={e => setNewAccount({ ...newAccount, mask: e.target.value.replace(/\D/g, '') })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 font-mono tracking-widest" placeholder="1234" />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Card Color Theme</label>
                                <div className="flex flex-wrap gap-2">
                                    {ACCOUNT_GRADIENTS.map(grad => (
                                        <button type="button" key={grad} onClick={() => setNewAccount({ ...newAccount, gradient: grad })} className={`w-8 h-8 rounded-full bg-gradient-to-br ${grad} transition-transform ${newAccount.gradient === grad ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-110' : 'hover:scale-105 opacity-80 hover:opacity-100'}`} />
                                    ))}
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-slate-700">
                                <button type="button" onClick={() => setShowAddModal(false)} className="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors">Cancel</button>
                                <button type="submit" className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors shadow-lg shadow-emerald-500/20">Add Account</button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* Transfer Form */}
            <Card>
                <h3 className="text-lg font-semibold text-white mb-4">Transfer Money</h3>
                {error && !showAddModal && <div className="mb-4 text-red-400 text-sm font-medium bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</div>}
                <form onSubmit={handleTransfer} className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 w-full">
                        <label className="block text-sm text-slate-400 mb-1">From Account</label>
                        <select value={transfer.from} onChange={e => {
                            const newFrom = e.target.value;
                            if (transfer.to === newFrom) {
                                setTransfer({ ...transfer, from: newFrom, to: '' });
                            } else {
                                setTransfer({ ...transfer, from: newFrom });
                            }
                        }} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500">
                            <option value="">Select Account</option>
                            {state.accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({formatCurrency(a.balance)})</option>)}
                        </select>
                    </div>
                    <div className="flex items-center justify-center p-2 text-slate-500 hidden md:block mb-2">→</div>
                    <div className="flex-1 w-full">
                        <label className="block text-sm text-slate-400 mb-1">To Account</label>
                        <select value={transfer.to} onChange={e => setTransfer({ ...transfer, to: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500">
                            <option value="">Select Account</option>
                            {state.accounts.map(a => (
                                <option key={a.id} value={a.id} disabled={a.id === transfer.from} className={a.id === transfer.from ? 'text-slate-500' : ''}>
                                    {a.name} {a.id === transfer.from ? '(Cannot transfer to same account)' : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex-1 w-full">
                        <label className="block text-sm text-slate-400 mb-1">Amount</label>
                        <input type="number" step="0.01" min="0.01" required value={transfer.amount} onChange={e => setTransfer({ ...transfer, amount: e.target.value })} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500" />
                    </div>
                    <button type="submit" className="w-full md:w-auto px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors mb-0.5 shadow-lg shadow-indigo-500/20">Transfer &rarr;</button>
                </form>
            </Card>
        </div>
    );
}
