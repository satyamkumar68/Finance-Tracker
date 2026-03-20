import React, { useState } from 'react';
import { useFinance } from './state/FinanceContext';
import { CURRENCIES } from './utils/helpers';
import Icons from './components/Icons';
import DashboardView from './views/DashboardView';
import TransactionsView from './views/TransactionsView';
import BudgetsView from './views/BudgetsView';
import AnalyticsView from './views/AnalyticsView';
import AccountsView from './views/AccountsView';

const navItems = ['Dashboard', 'Transactions', 'Budgets', 'Analytics', 'Accounts'];

export default function FinanceTracker() {
    const [activeTab, setActiveTab] = useState('Dashboard');
    const { state, dispatch } = useFinance();
    const selectedCurrency = state.currency || 'USD';

    return (
        <div className="flex h-screen bg-slate-900 text-slate-200 font-sans overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col hidden md:flex">
                <div className="h-16 flex items-center px-6 border-b border-slate-700">
                    <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center mr-3 shadow-lg shadow-indigo-500/50">
                        <span className="text-white font-bold text-xl leading-none">F</span>
                    </div>
                    <h1 className="text-lg font-bold text-white tracking-wide">FinanceTracker</h1>
                </div>
                <nav className="flex-1 px-4 py-6 space-y-2">
                    {navItems.map(item => {
                        const Icon = Icons[item] || Icons.Dashboard;
                        const isActive = activeTab === item;
                        return (
                            <button
                                key={item}
                                onClick={() => setActiveTab(item)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-indigo-500/10 text-indigo-400' : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'}`}
                            >
                                <Icon />
                                <span className="font-medium">{item}</span>
                                {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500" />}
                            </button>
                        );
                    })}
                </nav>
                <div className="px-4 py-3 border-t border-slate-700">
                    <label className="block text-xs text-slate-500 mb-1.5 font-medium px-4">Currency</label>
                    <select
                        value={selectedCurrency}
                        onChange={(e) => dispatch({ type: 'SET_CURRENCY', payload: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                    >
                        {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name}</option>)}
                    </select>
                </div>
                <div className="p-4 border-t border-slate-700">
                    <div className="flex items-center gap-3 px-4 py-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500"></div>
                        <div className="text-sm">
                            <div className="text-white font-medium">Jane Doe</div>
                            <div className="text-slate-500 text-xs">Pro Member</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#0f172a]">
                {/* Mobile Header */}
                <div className="md:hidden h-16 border-b border-slate-700 flex items-center justify-between px-4 bg-slate-800">
                    <div className="flex items-center">
                        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center mr-3"><span className="text-white font-bold">F</span></div>
                        <span className="font-bold text-white">FinanceTracker</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <select value={selectedCurrency} onChange={(e) => dispatch({ type: 'SET_CURRENCY', payload: e.target.value })} className="bg-slate-900 border border-slate-700 rounded text-sm px-2 py-1 text-white w-24">
                            {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.code}</option>)}
                        </select>
                        <select value={activeTab} onChange={(e) => setActiveTab(e.target.value)} className="bg-slate-900 border border-slate-700 rounded text-sm px-2 py-1 text-white">
                            {navItems.map(item => <option key={item} value={item}>{item}</option>)}
                        </select>
                    </div>
                </div>

                {/* Scrollable Content Area */}
                <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
                    <div className="max-w-7xl mx-auto pb-20">
                        {activeTab === 'Dashboard' && <DashboardView onNavigate={setActiveTab} />}
                        {activeTab === 'Transactions' && <TransactionsView />}
                        {activeTab === 'Budgets' && <BudgetsView />}
                        {activeTab === 'Analytics' && <AnalyticsView />}
                        {activeTab === 'Accounts' && <AccountsView />}
                    </div>
                </main>
            </div>
        </div>
    );
}
