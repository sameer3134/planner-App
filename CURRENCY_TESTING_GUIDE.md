# Testing Multi-Currency Feature

## Quick Test Guide

### Test 1: Indian Destination (INR - ₹)
1. Open the app at `http://localhost:3000`
2. Enter destination: **"Bangalore"** or **"Mumbai"** or **"Delhi"**
3. Set duration: 3 days, 2 travelers
4. Click "Generate My Itinerary"
5. **Expected Results**:
   - Hotel prices: ₹1,500 - ₹5,000 per night
   - Activity costs: ₹200 - ₹1,000
   - Budget tracker shows ₹ symbol
   - All prices in INR throughout

### Test 2: US Destination (USD - $)
1. Clear and enter destination: **"New York"** or **"Los Angeles"**
2. Set duration: 3 days, 2 travelers
3. Click "Generate My Itinerary"
4. **Expected Results**:
   - Hotel prices: $50 - $200 per night
   - Activity costs: $10 - $50
   - Budget tracker shows $ symbol
   - All prices in USD throughout

### Test 3: Japanese Destination (JPY - ¥)
1. Clear and enter destination: **"Tokyo"** or **"Osaka"**
2. Set duration: 3 days, 2 travelers
3. Click "Generate My Itinerary"
4. **Expected Results**:
   - Hotel prices: ¥8,000 - ¥20,000 per night
   - Activity costs: ¥500 - ¥3,000
   - Budget tracker shows ¥ symbol
   - All prices in JPY throughout

### Test 4: UAE Destination (AED - د.إ)
1. Clear and enter destination: **"Dubai"** or **"Abu Dhabi"**
2. Set duration: 3 days, 2 travelers
3. Click "Generate My Itinerary"
4. **Expected Results**:
   - Hotel prices: د.إ300 - د.إ1,000 per night
   - Activity costs: د.إ50 - د.إ300
   - Budget tracker shows د.إ symbol
   - All prices in AED throughout

### Test 5: European Destination (EUR - €)
1. Clear and enter destination: **"Paris"** or **"Rome"** or **"Barcelona"**
2. Set duration: 3 days, 2 travelers
3. Click "Generate My Itinerary"
4. **Expected Results**:
   - Hotel prices: €80 - €200 per night
   - Activity costs: €10 - €50
   - Budget tracker shows € symbol
   - All prices in EUR throughout

## What to Check

### ✅ Budget Tracker Section
- [ ] Currency symbol appears correctly
- [ ] Total budget shows formatted currency
- [ ] Accommodation breakdown shows correct symbol
- [ ] Food breakdown shows correct symbol
- [ ] Entry charges show correct symbol

### ✅ Hotel Card Section
- [ ] Hotel dropdown shows prices with correct currency
- [ ] Selected hotel displays price with correct symbol
- [ ] "Price per night" label shows correct currency

### ✅ Itinerary Section
- [ ] Activity costs show correct currency symbol
- [ ] Food costs show correct currency symbol
- [ ] Transport costs show correct currency symbol

### ✅ Hotel Search Modal
- [ ] Budget range inputs show correct currency symbol
- [ ] Min/Max labels show correct currency
- [ ] Found hotels display prices in correct currency

### ✅ Map Component
- [ ] Info windows show costs in correct currency
- [ ] Hover tooltips display formatted prices

## Additional Test Scenarios

### Test 6: Unknown Destination (Fallback to USD)
1. Enter destination: **"Unknown City"**
2. **Expected**: Should default to USD ($)

### Test 7: Switching Destinations
1. Generate itinerary for "Tokyo" (¥)
2. Change destination to "Dubai" (د.إ)
3. Regenerate itinerary
4. **Expected**: All prices should update to AED

### Test 8: Hotel Search with Different Currencies
1. Generate itinerary for "Paris" (€)
2. Click "Find a better match" in hotel section
3. Set budget range (should show € symbols)
4. Search for hotels
5. **Expected**: All hotel results show prices in €

## Supported Destinations by Currency

### INR (₹)
- India, Delhi, Mumbai, Bangalore, Chennai, Hyderabad, Pune, Goa, Jaipur, Kerala, Kolkata

### USD ($)
- USA, United States, New York, Los Angeles, Chicago, San Francisco, Miami, Las Vegas, Seattle, Boston

### EUR (€)
- France, Paris, Germany, Berlin, Munich, Italy, Rome, Milan, Venice, Spain, Barcelona, Madrid, Amsterdam, Netherlands

### GBP (£)
- UK, United Kingdom, London, Manchester, Edinburgh, Liverpool

### JPY (¥)
- Japan, Tokyo, Osaka, Kyoto, Hiroshima, Fukuoka

### AED (د.إ)
- UAE, Dubai, Abu Dhabi, Sharjah

### AUD (A$)
- Australia, Sydney, Melbourne, Brisbane

### CAD (C$)
- Canada, Toronto, Vancouver, Montreal

### SGD (S$)
- Singapore

### THB (฿)
- Thailand, Bangkok, Phuket

### And many more...

## Troubleshooting

### Issue: Currency not changing
**Solution**: Make sure to regenerate the itinerary after changing the destination

### Issue: Showing wrong currency
**Solution**: Check if the destination name is spelled correctly and matches our currency mapping

### Issue: Prices seem unrealistic
**Solution**: The AI generates prices based on typical costs for that destination. Budget ranges are configured per currency.

---

**Happy Testing! 🎉**
