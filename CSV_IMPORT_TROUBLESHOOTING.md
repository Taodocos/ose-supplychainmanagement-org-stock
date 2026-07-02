# CSV Import Troubleshooting Guide

## Error: "Import failed: No valid items found in CSV. 133 rows were skipped"

This error means all rows in your CSV file were rejected. Here's how to fix it:

## Step 1: Check Your CSV Headers

Your CSV file **MUST** have these exact column headers (case-insensitive):
- `itemname` - Name of the item (REQUIRED)
- `category` - Category name (REQUIRED)
- `quantity` - Quantity (REQUIRED)
- `unitprice` - Price per unit (REQUIRED)
- `unitmeasurement` - Unit type (optional, default: Piece)
- `description` - Item description (optional)
- `suppliername` - Supplier name (optional)
- `purchasedate` - Purchase date YYYY-MM-DD (optional)
- `warehousename` - Warehouse/Store name (optional)
- `expirydate` - Expiry date YYYY-MM-DD (optional)
- `recordedby` - Person recording (optional)

### Example Header Row:
```
itemname,category,quantity,unitprice,unitmeasurement,description,suppliername,purchasedate,warehousename,expirydate,recordedby
```

## Step 2: Verify Required Fields Are Filled

Every row MUST have values for:
1. **itemname** - Cannot be empty
2. **category** - Cannot be empty
3. **quantity** - Cannot be empty, must be a number
4. **unitprice** - Cannot be empty, must be a number

### Example Valid Row:
```
Surgical Gloves,OR/Ward/PACU Supplies,100,5.50,Box,Sterile latex gloves,Medical Supplies Inc,2026-01-15,Addis Ababa,2027-01-15,Admin
```

### Example Invalid Row (will be skipped):
```
Surgical Gloves,,100,5.50,Box,Sterile latex gloves,Medical Supplies Inc,2026-01-15,Addis Ababa,2027-01-15,Admin
```
❌ Missing category - will be skipped

## Step 3: Check Category Names

The category in your CSV must match EXACTLY with one of these categories in the system:
- `OR/Ward/PACU Supplies` (code: SUPP)
- `Emergency Items` (code: ER)
- `Medical Equipment` (code: Equip)
- `MH Items` (code: MH)
- `DAB Items` (code: DAB)
- `Team Kit` (code: TK)
- `Dental Supplies` (code: DEN)
- `Nutrition Supplies` (code: NUT)
- `PSP Supplies` (code: PSP)
- `Speech Supplies` (code: SPE)

**Important**: The system uses fuzzy matching, so it will try to find the closest match. However, it's best to use the exact names above.

Examples:
- ✅ `OR/Ward/PACU Supplies` - CORRECT
- ✅ `Emergency Items` - CORRECT
- ✅ `Medical Equipment` - CORRECT
- ❌ `or/ward/pacu supplies` - Wrong case
- ❌ `OR Supplies` - Incomplete name

## Step 4: Check Warehouse Names

If you include `warehousename`, it must match exactly with a location in the system. Common locations:
- Addis Ababa
- Cairo
- Dubai
- etc.

## Step 5: Debug Using Browser Console

1. Open your browser's Developer Tools (F12 or Right-click → Inspect)
2. Go to the "Console" tab
3. Try importing your CSV file
4. Look for messages like:
   - `CSV Headers found: itemname, category, quantity, unitprice, ...`
   - `Row 2 parsed: { itemname: 'Gloves', category: 'OR/Ward/PACU Supplies', ... }`
   - `⚠️ Row 2 skipped: Missing fields [category]`

This will show you exactly which fields are missing or incorrect.

## Step 6: Common Issues and Solutions

### Issue: "Missing required fields"
**Solution**: Check that all rows have values in: itemname, category, quantity, unitprice

### Issue: "Category not found in system"
**Solution**: Verify the category name matches exactly with the list above

### Issue: "Failed to generate item ID"
**Solution**: This usually means the category wasn't found. Check spelling and capitalization.

### Issue: Some rows import but others don't
**Solution**: Check the console for which specific rows are failing and why

## Step 7: Create a Valid CSV File

Use this template and fill in your data:

```csv
itemname,category,quantity,unitprice,unitmeasurement,description,suppliername,purchasedate,warehousename,expirydate,recordedby
Surgical Gloves,OR/Ward/PACU Supplies,100,5.50,Box,Sterile latex gloves,Medical Supplies Inc,2026-01-15,Addis Ababa,2027-01-15,Admin
Oxygen Tank,Emergency Items,50,150.00,Piece,Medical oxygen tank,Gas Supplies Ltd,2026-01-10,Cairo,2028-01-10,Admin
Stethoscope,Medical Equipment,25,45.00,Piece,Digital stethoscope,Health Devices,2026-01-12,Dubai,2029-01-12,Admin
Dental Mirror,Dental Supplies,200,2.50,Piece,Dental examination mirror,Dental Supplies Co,2026-01-20,Addis Ababa,2027-01-20,Admin
Nutrition Powder,Nutrition Supplies,150,8.00,Box,Nutritional supplement powder,Nutrition Inc,2026-01-18,Cairo,2027-01-18,Admin
```

## Step 8: Test with Sample File

A sample file is available at: `/public/sample-import.csv`

Download it and try importing to verify your system is working correctly.

## Step 9: Verify Your CSV File Format

- **File format**: Must be CSV (.csv) or Excel (.xlsx, .xls)
- **Encoding**: UTF-8 (most common)
- **Delimiter**: Comma (,)
- **First row**: Must contain headers
- **No empty rows**: Remove any blank rows between data
- **No extra spaces**: Trim spaces from column names and values

## Step 10: Check for Hidden Characters

Sometimes CSV files have hidden characters or incorrect encoding. Try:
1. Opening the file in a text editor (Notepad, VS Code)
2. Checking that each line ends properly
3. Ensuring there are no extra spaces or tabs
4. Re-saving the file as UTF-8 CSV

## Still Having Issues?

1. **Check the browser console** (F12) for detailed error messages showing which fields are missing
2. **Verify each required field** is filled in every row (itemname, category, quantity, unitprice)
3. **Make sure category names match exactly** - use the list above
4. **Try with just 1-2 rows first** to test and debug
5. **Check that your CSV file is not corrupted** - try opening in Excel or a text editor
6. **Look for the "CSV Headers found" message** in the console to see what headers were detected

## Example: Debugging a Failed Import

If you see this in the console:
```
CSV Headers found: itemname, category, quantity, unitprice, unitmeasurement, description
Row 2 parsed: { itemname: 'Gloves', category: '', quantity: '100', unitprice: '5.50', ... }
⚠️ Row 2 skipped: Missing fields [category]
```

This tells you:
- Row 2 has an empty category field
- You need to fill in the category for that row

