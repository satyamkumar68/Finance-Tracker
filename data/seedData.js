import { generateId } from '../utils/helpers';

export const initialAccounts = [
    { id: '1', name: 'Checking', type: 'Bank', balance: 4250.00, mask: '•••• 4291', gradient: 'from-blue-600 to-indigo-700' },
    { id: '2', name: 'Savings', type: 'Bank', balance: 12500.00, mask: '•••• 8821', gradient: 'from-emerald-500 to-teal-700' },
    { id: '3', name: 'Credit Card', type: 'Credit', balance: -850.25, mask: '•••• 1234', gradient: 'from-rose-500 to-red-700' },
];

export const initialBudgets = [
    { id: '1', category: 'Food', limit: 800, color: '#10b981', icon: '🍔' },
    { id: '2', category: 'Transport', limit: 300, color: '#6366f1', icon: '🚗' },
    { id: '3', category: 'Rent/Utilities', limit: 2000, color: '#8b5cf6', icon: '🏠' },
    { id: '4', category: 'Entertainment', limit: 400, color: '#f59e0b', icon: '🎮' },
    { id: '5', category: 'Shopping', limit: 300, color: '#ec4899', icon: '🛒' },
    { id: '6', category: 'Health', limit: 200, color: '#14b8a6', icon: '💊' },
];

export const generateTransactions = () => {
    const tx = [];
    const now = new Date();
    for (let i = 0; i < 60; i++) {
        const d = new Date(now);
        d.setDate(d.getDate() - Math.floor(Math.random() * 180));
        const isIncome = Math.random() > 0.8;
        tx.push({
            id: generateId(),
            title: isIncome
                ? 'Salary / Freelance'
                : ['Groceries', 'Gas', 'Movie Tickets', 'Restaurant', 'Amazon', 'Pharmacy', 'Electricity Bill'][Math.floor(Math.random() * 7)],
            amount: isIncome ? (2000 + Math.random() * 1000) : (10 + Math.random() * 150),
            type: isIncome ? 'income' : 'expense',
            category: isIncome ? 'Income' : initialBudgets[Math.floor(Math.random() * 6)].category,
            date: d.toISOString().split('T')[0],
            notes: '',
            isDemo: true,
        });
    }
    return tx.sort((a, b) => new Date(b.date) - new Date(a.date));
};
