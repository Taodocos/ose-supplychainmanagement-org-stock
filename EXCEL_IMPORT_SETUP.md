# Excel Import Setup Instructions

## What Was Done

I've updated the CSV import function to support both CSV and Excel files (.xlsx, .xls). The system now:

1. **Accepts Excel files** - You can now upload .xlsx and .xls files directly
2. **Converts Excel to CSV** - Internally converts Excel sheets to CSV format for processing
3. **Uses fuzzy matching** - Accepts partial category names like `OR`, `ER`, `OR;PACU;Ward`
4. **Imports valid rows** - Even if some rows have errors, valid rows will be imported

## Installation Required

You need to install the `xlsx` library to handle Excel files:

```bash
npm install
```

This will install all dependencies including the new `xlsx` package.

## How It Works

### File Support
- ✅ CSV files (.csv)
- ✅ Excel files (.xlsx)
- ✅ Excel files (.xls)

### Category Matching
The system now accepts:
- Exact matches: `OR/Ward/PACU Supplies` → `OR/Ward/PACU Supplies`
- Substring matches: `OR` → `OR/Ward/PACU Supplies`
- Partial matches: `OR;PACU;Ward` → `OR/Ward/PACU Supplies`
- Word matches: `OR PACU` → `OR/Ward/PACU Supplies`

### Supported Categories
- `OR/Ward/PACU Supplies`
- `Emergency Items`
- `Medical Equipment`
- `MH Items`
- `DAB Items`
- `Team Kit`
- `Dental Supplies`
- `Nutrition Supplies`
- `PSP Supplies`
- `Speech Supplies`

## How to Use

1. **Prepare your file** - Create a CSV or Excel file with columns:
   - itemname (required)
   - category (required)
   - quantity (required)
   - unitprice (required)
   - unitmeasurement (optional)
   - description (optional)
   - suppliername (optional)
   - purchasedate (optional)
   - warehousename (optional)
   - expirydate (optional)
   - recordedby (optional)

2. **Go to Stock Items page** - Navigate to the "Stock Items" page

3. **Click Import CSV/Excel** - Click the import button

4. **Select your file** - Choose your CSV or Excel file

5. **Check results** - The system will:
   - Import all valid rows
   - Skip rows with missing required fields
   - Show you a summary of successful and failed imports

## Example Excel File

You can create an Excel file with these columns and data:

| itemname | category | quantity | unitprice | unitmeasurement | description | suppliername | purchasedate | warehousename | expirydate | recordedby |
|----------|----------|----------|-----------|-----------------|-------------|--------------|--------------|---------------|-----------|-----------|
| Normal Saline 0.9% 1000ml Bag | OR;PACU;Ward | 168 | 1.2 | Bag | | | 3/2/2026 | St. Paul | 4/1/2028 | Admin |
| Adrenaline 1mg/1ml | OR;PACU;Ward | 129 | 29 | VL | | | 3/2/2026 | St. Paul | #### | Admin |
| Atropine 1mg/ml IV injection | OR | 21 | 0.17 | VL | | | 3/2/2026 | St. Paul | 8/1/2026 | Admin |

## Debugging

If you have issues, open the browser console (F12) and look for:

```
CSV Headers found: itemname, category, quantity, unitprice, ...
Row 2 parsed: { itemname: 'Normal Saline...', category: 'OR;PACU;Ward', ... }
🔄 CATEGORY MATCHES: "OR;PACU;Ward" → "OR/Ward/PACU Supplies"
✅ SUCCESS: SUPP-001-20260316-ST. - Normal Saline 0.9% 1000ml Bag
```

This shows:
- Headers detected
- Row data parsed
- Category matched
- Item successfully imported

## Next Steps

1. Run `npm install` to install the xlsx library
2. Restart your development server
3. Try importing an Excel file

