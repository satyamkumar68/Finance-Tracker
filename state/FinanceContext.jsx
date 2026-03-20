import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { financeReducer, createInitialState } from './financeReducer';
import { CURRENCIES } from '../utils/helpers';

const FinanceContext = createContext(null);

const STORAGE_KEY = 'finance-tracker-data';

function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) return JSON.parse(saved);
    } catch (e) {
        console.error('Failed to load saved data:', e);
    }
    return null;
}

export function FinanceProvider({ children }) {
    const [state, dispatch] = useReducer(financeReducer, null, () => {
        const saved = loadState();
        if (saved) {
            // Backward compat: add missing keys (e.g. currency) from defaults
            return { ...createInitialState(), ...saved };
        }
        return createInitialState();
    });

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.error('Failed to save data:', e);
        }
    }, [state]);

    return (
        <FinanceContext.Provider value={{ state, dispatch }}>
            {children}
        </FinanceContext.Provider>
    );
}

export function useFinance() {
    const context = useContext(FinanceContext);
    if (!context) {
        throw new Error('useFinance must be used within a FinanceProvider');
    }
    return context;
}

export function useFormatCurrency() {
    const { state } = useFinance();
    const config = CURRENCIES.find(c => c.code === (state.currency || 'USD')) || CURRENCIES[0];

    const formatCurrency = useCallback(
        (amount) => new Intl.NumberFormat(config.locale, { style: 'currency', currency: config.code }).format(amount),
        [config.locale, config.code]
    );

    return { formatCurrency, currencySymbol: config.symbol, currencyConfig: config };
}
