// Currency utilities for multi-currency support
// The AI will determine the appropriate currency for each destination

export interface CurrencyInfo {
    code: string;
    symbol: string;
    name: string;
    locale: string;
}

// Default fallback currency
const DEFAULT_CURRENCY: CurrencyInfo = {
    code: 'USD',
    symbol: '$',
    name: 'US Dollar',
    locale: 'en-US'
};

// Cache for AI-detected currencies to avoid repeated parsing
const currencyCache: Record<string, CurrencyInfo> = {};

/**
 * Detects currency from the destination string or uses provided currency code
 * @param destination - The destination name
 * @param currencyCode - Optional currency code from AI (e.g., 'INR', 'USD')
 */
export function detectCurrency(destination: string, currencyCode?: string): CurrencyInfo {
    // If currency code is provided, use it directly
    if (currencyCode) {
        return parseCurrencyFromCode(currencyCode);
    }

    if (!destination) return DEFAULT_CURRENCY;

    // Check cache first
    const cacheKey = destination.toLowerCase().trim();
    if (currencyCache[cacheKey]) {
        return currencyCache[cacheKey];
    }

    // Return default if no currency found
    return DEFAULT_CURRENCY;
}

/**
 * Parses currency info from AI response
 * The AI response should include currency code like "INR", "USD", etc.
 */
export function parseCurrencyFromCode(currencyCode: string): CurrencyInfo {
    const code = currencyCode.toUpperCase();

    // Map of common currency codes to their info
    const currencyMap: Record<string, CurrencyInfo> = {
        'INR': { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN' },
        'USD': { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
        'EUR': { code: 'EUR', symbol: '€', name: 'Euro', locale: 'en-EU' },
        'GBP': { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB' },
        'JPY': { code: 'JPY', symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP' },
        'AED': { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', locale: 'ar-AE' },
        'AUD': { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU' },
        'CAD': { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA' },
        'SGD': { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', locale: 'en-SG' },
        'THB': { code: 'THB', symbol: '฿', name: 'Thai Baht', locale: 'th-TH' },
        'MYR': { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit', locale: 'ms-MY' },
        'IDR': { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah', locale: 'id-ID' },
        'KRW': { code: 'KRW', symbol: '₩', name: 'South Korean Won', locale: 'ko-KR' },
        'CNY': { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', locale: 'zh-CN' },
        'CHF': { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', locale: 'de-CH' },
        'MXN': { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso', locale: 'es-MX' },
        'BRL': { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', locale: 'pt-BR' },
        'ZAR': { code: 'ZAR', symbol: 'R', name: 'South African Rand', locale: 'en-ZA' },
        'TRY': { code: 'TRY', symbol: '₺', name: 'Turkish Lira', locale: 'tr-TR' },
        'RUB': { code: 'RUB', symbol: '₽', name: 'Russian Ruble', locale: 'ru-RU' },
        'NZD': { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', locale: 'en-NZ' },
        'HKD': { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar', locale: 'zh-HK' },
        'SEK': { code: 'SEK', symbol: 'kr', name: 'Swedish Krona', locale: 'sv-SE' },
        'NOK': { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone', locale: 'nb-NO' },
        'DKK': { code: 'DKK', symbol: 'kr', name: 'Danish Krone', locale: 'da-DK' },
        'PLN': { code: 'PLN', symbol: 'zł', name: 'Polish Zloty', locale: 'pl-PL' },
        'CZK': { code: 'CZK', symbol: 'Kč', name: 'Czech Koruna', locale: 'cs-CZ' },
        'HUF': { code: 'HUF', symbol: 'Ft', name: 'Hungarian Forint', locale: 'hu-HU' },
        'ILS': { code: 'ILS', symbol: '₪', name: 'Israeli Shekel', locale: 'he-IL' },
        'PHP': { code: 'PHP', symbol: '₱', name: 'Philippine Peso', locale: 'fil-PH' },
        'VND': { code: 'VND', symbol: '₫', name: 'Vietnamese Dong', locale: 'vi-VN' },
        'EGP': { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound', locale: 'ar-EG' },
        'SAR': { code: 'SAR', symbol: 'SR', name: 'Saudi Riyal', locale: 'ar-SA' },
        'QAR': { code: 'QAR', symbol: 'QR', name: 'Qatari Riyal', locale: 'ar-QA' },
        'KWD': { code: 'KWD', symbol: 'KD', name: 'Kuwaiti Dinar', locale: 'ar-KW' },
    };

    return currencyMap[code] || DEFAULT_CURRENCY;
}

/**
 * Formats a monetary amount with the appropriate currency symbol and locale
 */
export function formatCurrency(amount: number, currencyInfo: CurrencyInfo, showCode: boolean = false): string {
    try {
        const formatted = new Intl.NumberFormat(currencyInfo.locale, {
            style: 'currency',
            currency: currencyInfo.code,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);

        if (showCode) {
            return `${formatted} ${currencyInfo.code}`;
        }
        return formatted;
    } catch (error) {
        // Fallback if Intl.NumberFormat fails
        return `${currencyInfo.symbol}${amount.toLocaleString()}`;
    }
}

/**
 * Gets just the currency symbol for a destination
 */
export function getCurrencySymbol(destination: string): string {
    return detectCurrency(destination).symbol;
}

/**
 * Gets just the currency code for a destination
 */
export function getCurrencyCode(destination: string): string {
    return detectCurrency(destination).code;
}

/**
 * Updates the currency cache with detected currency from AI
 * This should be called after the AI returns currency information
 */
export function updateCurrencyCache(destination: string, currencyCode: string): void {
    const cacheKey = destination.toLowerCase().trim();
    currencyCache[cacheKey] = parseCurrencyFromCode(currencyCode);
}
