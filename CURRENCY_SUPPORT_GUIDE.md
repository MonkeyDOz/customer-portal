# Payment Amount and Currency Extraction Guide

## Overview

The system now supports automatic extraction of **payment amounts** and **currency codes** from filenames when uploading payment proof files.

---

## ✅ Supported Filename Formats

### Format 1: Amount with Currency Code

**Examples:**
- `SI-5984609812-PHP2300.pdf` → Amount: ₱2,300.00 (PHP)
- `SI-5984609812-YEN2300.pdf` → Amount: ¥2,300.00 (JPY)
- `SI-5984609812-JPY2300.pdf` → Amount: ¥2,300.00 (JPY)
- `SI-5984609812-USD1500.pdf` → Amount: $1,500.00 (USD)
- `SI-5984609812-EUR1200.pdf` → Amount: €1,200.00 (EUR)
- `SI-5984609812-GBP800.pdf` → Amount: £800.00 (GBP)

**Pattern:** `SI-{SI_NUMBER}-{CURRENCY_CODE}{AMOUNT}.pdf`

### Format 2: Amount Only (Defaults to PHP)

**Examples:**
- `SI-5984609812-2300.pdf` → Amount: ₱2,300.00 (PHP) ✨
- `SI-5984609812-2300.00.pdf` → Amount: ₱2,300.00 (PHP) ✨
- `SI-5984609812-2300.50.pdf` → Amount: ₱2,300.50 (PHP) ✨

**Pattern:** `SI-{SI_NUMBER}-{AMOUNT}.pdf`

**Note:** When no currency code is specified, the system **automatically defaults to PHP** (Philippine Peso).

### Format 3: Amount with Currency Symbol

**Examples:**
- `SI-5984609812-₱2300.pdf` → Amount: ₱2,300.00 (PHP)
- `SI-5984609812-$1500.pdf` → Amount: $1,500.00 (USD)
- `SI-5984609812-¥2300.pdf` → Amount: ¥2,300.00 (JPY)
- `SI-5984609812-€1200.pdf` → Amount: €1,200.00 (EUR)
- `SI-5984609812-£800.pdf` → Amount: £800.00 (GBP)

**Pattern:** `SI-{SI_NUMBER}-{CURRENCY_SYMBOL}{AMOUNT}.pdf`

---

## 🌍 Supported Currencies

### Asian Currencies
- **PHP** - Philippine Peso (₱) - Default currency
- **JPY** - Japanese Yen (¥) - Use `YEN`, `JPY`, or `JP`
- **CNY** - Chinese Yuan - Use `CNY` or `RMB`
- **KRW** - South Korean Won - Use `KRW` or `KR`
- **THB** - Thai Baht - Use `THB` or `TH`
- **MYR** - Malaysian Ringgit - Use `MYR` or `MY`
- **IDR** - Indonesian Rupiah - Use `IDR` or `ID`
- **VND** - Vietnamese Dong - Use `VND` or `VN`
- **SGD** - Singapore Dollar - Use `SGD` or `SG`
- **HKD** - Hong Kong Dollar - Use `HKD` or `HK`

### Western Currencies
- **USD** - US Dollar ($) - Use `USD`, `US`, or `$`
- **EUR** - Euro (€) - Use `EUR`, `EU`, or `€`
- **GBP** - British Pound (£) - Use `GBP`, `UK`, or `£`
- **AUD** - Australian Dollar - Use `AUD` or `AU`
- **CAD** - Canadian Dollar - Use `CAD` or `CA`

---

## 📋 Usage Examples

### Example 1: PHP Payment (Default)
```
Filename: SI-5984609812-2300.pdf
Result: Amount: ₱2,300.00 (PHP) ✅
```

### Example 2: PHP Payment (Explicit)
```
Filename: SI-5984609812-PHP2300.pdf
Result: Amount: ₱2,300.00 (PHP) ✅
```

### Example 3: Japanese Yen Payment
```
Filename: SI-5984609812-YEN2300.pdf
Result: Amount: ¥2,300.00 (JPY) ✅
```

### Example 4: Japanese Yen Payment (Symbol)
```
Filename: SI-5984609812-¥2300.pdf
Result: Amount: ¥2,300.00 (JPY) ✅
```

### Example 5: US Dollar Payment
```
Filename: SI-5984609812-USD1500.pdf
Result: Amount: $1,500.00 (USD) ✅
```

### Example 6: US Dollar Payment (Symbol)
```
Filename: SI-5984609812-$1500.pdf
Result: Amount: $1,500.00 (USD) ✅
```

### Example 7: Euro Payment
```
Filename: SI-5984609812-EUR1200.pdf
Result: Amount: €1,200.00 (EUR) ✅
```

---

## 🔍 Important Notes

### 1. Currency Default Behavior
- **If no currency is specified** in the filename (e.g., `SI-5984609812-2300.pdf`), the system **always defaults to PHP**.
- This is the expected behavior as per your requirements.

### 2. Currency Code vs Symbol
- You can use either:
  - **Currency codes**: `PHP`, `YEN`, `JPY`, `USD`, `EUR`, etc.
  - **Currency symbols**: `₱`, `¥`, `$`, `€`, `£`

### 3. Amount Format
- Amounts can be:
  - Integers: `2300` → 2,300.00
  - Decimals: `2300.50` → 2,300.50
  - With commas: `2,300` → 2,300.00

### 4. Separators
- You can use:
  - Dashes: `SI-5984609812-2300.pdf`
  - Underscores: `SI_5984609812_2300.pdf`
  - Spaces: `SI 5984609812 2300.pdf`

### 5. Case Insensitive
- Currency codes are case-insensitive:
  - `PHP`, `php`, `Php` all work the same
  - `YEN`, `Yen`, `yen` all work the same

---

## 🎯 Quick Reference

| Filename Format | Currency | Amount | Result |
|----------------|----------|--------|--------|
| `SI-5984609812-2300.pdf` | PHP (default) | 2,300.00 | ✅ ₱2,300.00 |
| `SI-5984609812-2300.00.pdf` | PHP (default) | 2,300.00 | ✅ ₱2,300.00 |
| `SI-5984609812-PHP2300.pdf` | PHP | 2,300.00 | ✅ ₱2,300.00 |
| `SI-5984609812-YEN2300.pdf` | JPY | 2,300.00 | ✅ ¥2,300.00 |
| `SI-5984609812-JPY2300.pdf` | JPY | 2,300.00 | ✅ ¥2,300.00 |
| `SI-5984609812-USD1500.pdf` | USD | 1,500.00 | ✅ $1,500.00 |
| `SI-5984609812-EUR1200.pdf` | EUR | 1,200.00 | ✅ €1,200.00 |
| `SI-5984609812-₱2300.pdf` | PHP | 2,300.00 | ✅ ₱2,300.00 |
| `SI-5984609812-¥2300.pdf` | JPY | 2,300.00 | ✅ ¥2,300.00 |
| `SI-5984609812-$1500.pdf` | USD | 1,500.00 | ✅ $1,500.00 |

---

## ✅ Summary

- ✅ **Amount extraction from filename** - Works!
- ✅ **Currency code extraction** - Works! (PHP, YEN, JPY, USD, EUR, etc.)
- ✅ **Currency symbol extraction** - Works! (₱, ¥, $, €, £)
- ✅ **Default to PHP** - When no currency is specified, defaults to PHP
- ✅ **Multiple currency support** - Supports 15+ currencies
- ✅ **Database storage** - Currency code is stored in `payment_currency` field
- ✅ **UI display** - Currency code is displayed in the payment proof list

---

## 🚀 Next Steps

After uploading payment proof files with currency information:
1. The system will automatically extract the amount and currency
2. The currency code will be stored in the database
3. The currency will be displayed in the payment proof table
4. For PHP payments, you can use the simple format: `SI-{SI_NUMBER}-{AMOUNT}.pdf`
