import { generateTransactions, initialBudgets, initialAccounts } from '../data/seedData';

export const createInitialState = () => ({
    transactions: generateTransactions(),
    budgets: initialBudgets,
    accounts: initialAccounts,
    currency: 'USD',
});

export function financeReducer(state, action) {
    switch (action.type) {
        case 'ADD_TRANSACTION':
            return { ...state, transactions: [action.payload, ...state.transactions] };
        case 'EDIT_TRANSACTION':
            return {
                ...state,
                transactions: state.transactions.map(t =>
                    t.id === action.payload.id ? action.payload : t
                ),
            };
        case 'DELETE_TRANSACTION':
            return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) };
        case 'CLEAR_DEMO_DATA':
            return { ...state, transactions: state.transactions.filter(t => !t.isDemo) };
        case 'ADD_BUDGET':
            return { ...state, budgets: [...state.budgets, action.payload] };
        case 'DELETE_BUDGET':
            return { ...state, budgets: state.budgets.filter(b => b.id !== action.payload) };
        case 'EDIT_BUDGET':
            return {
                ...state,
                budgets: state.budgets.map(b =>
                    b.id === action.payload.id ? action.payload : b
                ),
            };
        case 'ADD_ACCOUNT':
            return { ...state, accounts: [...state.accounts, action.payload] };
        case 'DELETE_ACCOUNT':
            return { ...state, accounts: state.accounts.filter(a => a.id !== action.payload) };
        case 'TRANSFER':
            return {
                ...state,
                accounts: state.accounts.map(acc => {
                    if (acc.id === action.payload.from) return { ...acc, balance: acc.balance - action.payload.amount };
                    if (acc.id === action.payload.to) return { ...acc, balance: acc.balance + action.payload.amount };
                    return acc;
                }),
            };
        case 'SET_CURRENCY':
            return { ...state, currency: action.payload };
        default:
            return state;
    }
}
