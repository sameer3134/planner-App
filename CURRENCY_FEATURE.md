# AI-Powered Currency Detection Feature

## Overview
The WanderPlan application automatically detects and displays prices in the local currency of your destination using AI.

## How It Works

### 1. **AI Detection**
When you search for a destination (e.g., "Mumbai", "Tokyo", "Paris"), the AI:
- Analyzes the location
- Determines the appropriate local currency
- Returns all prices in that currency

### 2. **Automatic Display**
All monetary values throughout the app are displayed in the detected currency:
- **Budget Tracker**: Total budget and breakdowns
- **Hotel Prices**: Per night costs
- **Activity Costs**: Entry fees, food, transport
- **Map Tooltips**: Place costs on the map

### 3. **Supported Currencies** (35+)

| Region | Currency | Symbol | Code |
|--------|----------|--------|------|
| India | Indian Rupee | ₹ | INR |
| USA | US Dollar | $ | USD |
| Japan | Japanese Yen | ¥ | JPY |
| UAE | UAE Dirham | د.إ | AED |
| UK | British Pound | £ | GBP |
| Europe | Euro | € | EUR |
| Australia | Australian Dollar | A$ | AUD |
| Canada | Canadian Dollar | C$ | CAD |
| Singapore | Singapore Dollar | S$ | SGD |
| Thailand | Thai Baht | ฿ | THB |
| Malaysia | Malaysian Ringgit | RM | MYR |
| Indonesia | Indonesian Rupiah | Rp | IDR |
| South Korea | South Korean Won | ₩ | KRW |
| China | Chinese Yuan | ¥ | CNY |
| Switzerland | Swiss Franc | CHF | CHF |
| Mexico | Mexican Peso | MX$ | MXN |
| Brazil | Brazilian Real | R$ | BRL |
| South Africa | South African Rand | R | ZAR |
| Turkey | Turkish Lira | ₺ | TRY |
| Russia | Russian Ruble | ₽ | RUB |
| New Zealand | New Zealand Dollar | NZ$ | NZD |
| Hong Kong | Hong Kong Dollar | HK$ | HKD |
| Sweden | Swedish Krona | kr | SEK |
| Norway | Norwegian Krone | kr | NOK |
| Denmark | Danish Krone | kr | DKK |
| Poland | Polish Zloty | zł | PLN |
| Czech Republic | Czech Koruna | Kč | CZK |
| Hungary | Hungarian Forint | Ft | HUF |
| Israel | Israeli Shekel | ₪ | ILS |
| Philippines | Philippine Peso | ₱ | PHP |
| Vietnam | Vietnamese Dong | ₫ | VND |
| Egypt | Egyptian Pound | E£ | EGP |
| Saudi Arabia | Saudi Riyal | SR | SAR |
| Qatar | Qatari Riyal | QR | QAR |
| Kuwait | Kuwaiti Dinar | KD | KWD |

## Testing Examples

### Test 1: Indian Destination
1. Search for "Mumbai, India" or "Bangalore, India"
2. Expected: All prices shown in ₹ (INR)
3. Example: ₹5,000 for hotel, ₹500 for food

### Test 2: US Destination
1. Search for "New York, USA" or "Los Angeles, USA"
2. Expected: All prices shown in $ (USD)
3. Example: $150 for hotel, $30 for food

### Test 3: Japanese Destination
1. Search for "Tokyo, Japan" or "Kyoto, Japan"
2. Expected: All prices shown in ¥ (JPY)
3. Example: ¥15,000 for hotel, ¥2,000 for food

### Test 4: UAE Destination
1. Search for "Dubai, UAE" or "Abu Dhabi, UAE"
2. Expected: All prices shown in د.إ (AED)
3. Example: د.إ500 for hotel, د.إ100 for food

## Technical Implementation

### Files Involved
1. **`src/lib/currency.ts`**: Core currency utilities
   - `detectCurrency()`: Detects currency from destination
   - `parseCurrencyFromCode()`: Maps currency codes to info
   - `formatCurrency()`: Formats amounts with proper symbols
   - `updateCurrencyCache()`: Caches AI-detected currencies

2. **`src/app/actions/generateItinerary.ts`**: AI integration
   - Instructs AI to detect local currency
   - Parses currency code from AI response
   - Updates currency cache

3. **Components using currency**:
   - `BudgetTracker.tsx`: Budget display
   - `HotelCard.tsx`: Hotel prices
   - `ItinerarySection.tsx`: Activity costs
   - `MapComponent.tsx`: Map tooltips
   - `HotelSearchModal.tsx`: Hotel search

### Currency Cache
The app caches detected currencies to avoid repeated AI calls:
- First search for "Mumbai" → AI detects INR → Cached
- Subsequent searches for "Mumbai" → Uses cached INR

## Fallback Behavior
If the AI cannot determine the currency or an error occurs:
- **Default**: USD ($) is used
- **Reason**: Most widely recognized currency

## Future Enhancements
Potential improvements:
1. Manual currency override option
2. Currency conversion between user's home currency and destination currency
3. Historical price trends
4. Budget recommendations based on currency strength
