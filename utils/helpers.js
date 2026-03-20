export const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

export const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const generateId = () =>
    typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 11);

export const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];

export const CURRENCIES = [
    { code: 'USD', symbol: '$', locale: 'en-US', name: 'US Dollar', flag: '🇺🇸' },
    { code: 'EUR', symbol: '€', locale: 'de-DE', name: 'Euro', flag: '🇪🇺' },
    { code: 'GBP', symbol: '£', locale: 'en-GB', name: 'British Pound', flag: '🇬🇧' },
    { code: 'INR', symbol: '₹', locale: 'en-IN', name: 'Indian Rupee', flag: '🇮🇳' },
    { code: 'JPY', symbol: '¥', locale: 'ja-JP', name: 'Japanese Yen', flag: '🇯🇵' },
    { code: 'CNY', symbol: '¥', locale: 'zh-CN', name: 'Chinese Yuan', flag: '🇨🇳' },
    { code: 'AUD', symbol: 'A$', locale: 'en-AU', name: 'Australian Dollar', flag: '🇦🇺' },
    { code: 'CAD', symbol: 'C$', locale: 'en-CA', name: 'Canadian Dollar', flag: '🇨🇦' },
    { code: 'BRL', symbol: 'R$', locale: 'pt-BR', name: 'Brazilian Real', flag: '🇧🇷' },
    { code: 'KRW', symbol: '₩', locale: 'ko-KR', name: 'South Korean Won', flag: '🇰🇷' },
    { code: 'CHF', symbol: 'CHF', locale: 'de-CH', name: 'Swiss Franc', flag: '🇨🇭' },
    { code: 'AED', symbol: 'د.إ', locale: 'ar-AE', name: 'UAE Dirham', flag: '🇦🇪' },
];
