# CSV Import Debug Guide

## How to Debug Your CSV Import

### Step 1: Open Browser Developer Tools
1. Press **F12** on your keyboard
2. Click on the **Console** tab
3. Keep this open while you import

### Step 2: Look for These Messages

When you import a CSV file, you should see messages like:

```
CSV Headers found: itemname, category, quantity, unitprice, unitmeasurement, description, suppliername, purchasedate, warehousename, expirydate, recordedby
Row 2 parsed: { itemname: 'Surgical Gloves', category: 'OR/Ward/PACU Supplies', quantity: '100', unitprice: '5.50', ... }
Row 2 values: ['Surgical Gloves', 'OR/Ward/PACU Supplies', '100', '5.50', ...]
```

### Step 3: Identify the Problem

#### Problem 1: Headers Not Found
If you see:
```
CSV Headers found: 
```
(empty list)

**Solution**: Your CSV file doesn't have headers in the first row. Add a header row with:
```
itemname,category,quantity,unitprice,unitmeasurement,description,suppliername,purchasedate,warehousename,expirydate,recordedby
```

#### Problem 2: Wrong Column Names
If you see:
```
CSV Headers found: item_name, item_category, qty, price, ...
```

**Solution**: Your column names don't match. They must be exactly:
- `itemname` (not `item_name` or `Item Name`)
- `category` (not `item_category` or `Category Name`)
- `quantity` (not `qty` or `Quantity`)
- `unitprice` (not `price` or `Unit Price`)

#### Problem 3: Missing Values
If you see:
```
Row 2 parsed: { itemname: 'Surgical Gloves', category: '', quantity: '100', unitprice: '5.50', ... }
⚠️ Row 2 skipped: Missing fields [category]
```

**Solution**: Row 2 has an empty category field. Fill in all required fields:
- itemname
- category
- quantity
- unitprice

#### Problem 4: Category Not Matching
If you see:
```
⚠️ Row 2 skipped: Category "OR Supplies" not found in system
```

**Solution**: The category name doesn't match. Use exactly:
- `OR/Ward/PACU Supplies` (not `OR Supplies`)
- `Emergency Items` (not `Emergency`)
- `Medical Equipment` (not `Equipment`)
- etc.

### Step 4: Create a Test CSV

Create a simple test file with just 2 rows:

```csv
itemname,category,quantity,unitprice
Test Item 1,OR/Ward/PACU Supplies,10,5.00
Test Item 2,Emergency Items,20,10.00
```

Try importing this. If it works, your system is fine and the issue is with your data.

### Step 5: Check Your CSV File Format

Open your CSV file in a text editor (Notepad, VS Code) and verify:

1. **First line is headers**:
   ```
   itemname,category,quantity,unitprice,unitmeasurement,description,suppliername,purchasedate,warehousename,expirydate,recordedby
   ```

2. **Each data line has values for required fields**:
   ```
   Surgical Gloves,OR/Ward/PACU Supplies,100,5.50,Box,Sterile latex gloves,Medical Supplies Inc,2026-01-15,Addis Ababa,2027-01-15,Admin
   ```

3. **No extra spaces around commas** (spaces are trimmed automatically, but avoid them)

4. **No empty lines** between rows

5. **All lines end properly** (no extra characters at the end)

### Step 6: Common CSV Issues

#### Issue: Extra Spaces in Column Names
❌ Wrong:
```
itemname , category , quantity , unitprice
```

✅ Correct:
```
itemname,category,quantity,unitprice
```

#### Issue: Missing Commas
❌ Wrong:
```
itemname category quantity unitprice
```

✅ Correct:
```
itemname,category,quantity,unitprice
```

#### Issue: Extra Commas
❌ Wrong:
```
itemname,category,quantity,unitprice,
```

✅ Correct:
```
itemname,category,quantity,unitprice
```

#### Issue: Quotes Around Values
❌ Wrong:
```
"Surgical Gloves","OR/Ward/PACU Supplies","100","5.50"
```

✅ Correct:
```
Surgical Gloves,OR/Ward/PACU Supplies,100,5.50
```

### Step 7: Export from Excel Correctly

If creating CSV from Excel:

1. Open your Excel file
2. Go to **File → Save As**
3. Choose **CSV (Comma delimited) (.csv)**
4. Click **Save**
5. Click **Yes** when asked about compatibility

### Step 8: Verify Categories in System

The exact categories in your system are:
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

Use these EXACTLY as they appear above.

### Step 9: Test Import Process

1. Create a simple CSV with 1-2 rows
2. Open browser console (F12)
3. Click "Import CSV/Excel"
4. Select your test file
5. Check console for messages
6. Look for "Row X parsed:" messages
7. See if rows are skipped and why

### Step 10: If Still Not Working

Share the console output showing:
1. `CSV Headers found: ...`
2. `Row 2 parsed: ...`
3. `Row 2 values: ...`
4. `⚠️ Row 2 skipped: ...`

This will show exactly what's wrong with your CSV file.

## Quick Checklist

- [ ] CSV file has headers in first row
- [ ] Headers are: itemname, category, quantity, unitprice, ...
- [ ] All required fields (itemname, category, quantity, unitprice) are filled
- [ ] Category names match exactly (e.g., `OR/Ward/PACU Supplies`)
- [ ] No empty rows between data
- [ ] No extra spaces or special characters
- [ ] File is saved as .csv or .xlsx format
- [ ] Browser console shows "Row X parsed:" messages

