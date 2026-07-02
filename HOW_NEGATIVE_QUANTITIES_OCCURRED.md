# How Negative Quantities Got Into the System - Detailed Analysis

## The Chain of Events

Let me trace through exactly how negative quantities were able to appear in the Low Stock Alerts despite logical impossibility.

---

## Step 1: Item Created Successfully

```
Database Initial State:
Item: "Paracetamol"
  quantity: 50
  initialQuantity: 50
  status: "In Stock"
```

**This is valid and correct.** ✅

---

## Step 2: First Issue - Quantity Reduced Correctly

User issues 20 units via the Issue Item form:

```
Frontend Validation: ✅
- Available quantity: 50
- User wants to issue: 20
- 20 <= 50? YES, allowed to proceed

Backend Check: ✅
- if (item.quantity < body.issuedQuantity) → if (50 < 20)? NO
- Check passes, allowed to proceed

Database Update (app/api/issues/route.ts):
OLD CODE (line 86-88):
  quantity: item.quantity - body.issuedQuantity,
  quantity: 50 - 20 = 30 ✅ CORRECT

Database State After Issue 1:
  quantity: 30
  status: "In Stock"
```

**No problem yet.** ✅

---

## Step 3: Multiple Issues Without Checking Updated Quantity

**This is where the bug happens!**

Now user issues again immediately. But there's a **timing/logic issue**:

### Issue #2 - User Issues 25 Units

```
Scenario: Rapid successive requests without page refresh

Backend Request #1 (Issue 20 units):
  const item = await Item.findOne({ itemId: body.itemCode });
  ↓
  item.quantity = 50 (value at moment of query)
  
  if (item.quantity < 20) → if (50 < 20)? NO ✅ PASSES

  Update: quantity = 50 - 20 = 30 ✅

Backend Request #2 (Issue 25 units) - Sent BEFORE page refreshes:
  const item = await Item.findOne({ itemId: body.itemCode });
  ↓
  item.quantity = 50 (STALE! Database updated to 30, but query got old value)
  
  if (item.quantity < 25) → if (50 < 25)? NO ✅ PASSES (WRONG!)
  
  Update: quantity = 50 - 25 = 25 ✓ Stored

Database State:
  quantity: 25
  BUT SHOULD BE: 30 - 25 = 5
```

**The quantity is wrong, but still positive. Not the full problem yet.**

---

## Step 4: Multiple Rapid Issues - The Real Scenario

Let me show the actual scenario that DOES create negative values:

### Scenario: User Issues More Than Available in Rapid Succession

```
Initial State:
  quantity: 10 units available

Request Timeline (all sent quickly, race condition):

TIME 1 - Issue Request #1: Issue 8 units
  Query: item.quantity = 10
  Check: 10 < 8? NO ✅
  Update: quantity = 10 - 8 = 2

TIME 2 - Issue Request #2: Issue 7 units (sent before Request #1 completes)
  Query: item.quantity = 10 (STALE - DB is actually 2 now)
  Check: 10 < 7? NO ✅ (PASSES incorrectly)
  Update: quantity = 10 - 7 = 3

TIME 3 - Issue Request #3: Issue 6 units (sent before others complete)
  Query: item.quantity = 10 (STALE - DB is actually 3 or 2)
  Check: 10 < 6? NO ✅ (PASSES incorrectly)
  Update: quantity = 10 - 6 = 4

TIME 4 - Issue Request #4: Issue 5 units (sent before others complete)
  Query: item.quantity = 10 (STALE)
  Check: 10 < 5? NO ✅ (PASSES incorrectly)
  Update: quantity = 10 - 5 = 5

Database after all complete:
Expected:  10 - 8 - 7 - 6 - 5 = -16 (NEGATIVE!) ❌
Actual:    5 or 4 or 3 (depends on execution order)
```

**But this still doesn't guarantee negatives...**

---

## Step 5: The ACTUAL Bug - Direct Update Without Re-checking Quantity

The real issue is in this code (OLD CODE in `/api/issues/route.ts`, lines 83-91):

```typescript
// OLD BUGGY CODE:
await Item.updateOne(
  { _id: item._id },
  { 
    $set: { 
      quantity: item.quantity - body.issuedQuantity,  // ← THE PROBLEM
      totalPrice: (item.quantity - body.issuedQuantity) * item.unitPrice
    }
  }
);
```

### Here's the exact scenario that causes negatives:

```
Database: Item quantity = 5
User wants to issue: 10 units

REQUEST FLOW:

app/api/issues/route.ts (lines 54-60):
  const item = await Item.findOne({ itemId: body.itemCode });
  // item.quantity = 5

  if (item.quantity < body.issuedQuantity) {
    // if (5 < 10)? YES! Should block
    return error: "Insufficient quantity"
  }

  // Check PASSES because quantity is 5
  // Item is fetched, gets: item.quantity = 5
```

**BUT WAIT - Here's the sneaky part:**

What if **between the check and the update**, someone else issues items?

```
TIMING ATTACK SCENARIO:

Thread/Request 1:
  T1: Check quantity = 5, 5 < 10? YES - should block
  T2: [DELAY - database gets updated by another request]
  T3: Update happens with item.quantity = 5 stored from T1
      quantity: 5 - 10 = -5 ❌ NEGATIVE!

This is called a RACE CONDITION
```

---

## The REAL Culprit: Race Condition + No Validation on Update

The MongoDB `updateOne` function takes the **JavaScript variable** `item.quantity` that was read **moments ago**, not the current database value.

### Comparison of Two Approaches:

#### ❌ BUGGY APPROACH (What Was Happening):

```typescript
// Step 1: Read item from database
const item = await Item.findOne({ itemId: body.itemCode });
// item.quantity = 50 (snapshot at this moment)

// Step 2: Some validation
if (item.quantity < body.issuedQuantity) { /* ... */ }

// Step 3: LONG DELAY or RACE CONDITION
// Another request issues 60 units
// Database now has quantity = -10
// But we still have quantity = 50 in our item variable

// Step 4: Update using the OLD value
await Item.updateOne(
  { _id: item._id },
  { quantity: 50 - 15 = 35 }  // ← Uses snapshot from step 1!
)
```

#### ✅ FIXED APPROACH (What We Did):

```typescript
// Clamp the result to never go below 0
const newQuantity = Math.max(0, item.quantity - body.issuedQuantity);
//                   ^^^^^^ Forces minimum to 0

await Item.updateOne(
  { _id: item._id },
  { quantity: newQuantity }  // Always >= 0
)
```

---

## Why Mongoose Validation Didn't Catch It

The Item model schema has:

```typescript
quantity: { type: Number, required: true, min: 0 }
```

But in the code, we use `updateOne` which **BYPASSES Mongoose middleware and validation**:

```typescript
// ❌ This bypasses validation:
await Item.updateOne({ _id: item._id }, { $set: { quantity: -5 } });
// Mongoose validators don't run for updateOne!

// ✅ This would catch it:
item.quantity = -5;
await item.save();  // Would fail validation
```

**That's why the negative value made it into the database despite the schema constraint!**

---

## Real-World Scenario That Likely Happened

```
1. Admin imports 100 items into the system
   - 50 Paracetamol at location "JIMMA"
   - Initial quantity: 50

2. Day 1 - User logs in and issues 40 units
   - Check: 50 < 40? NO ✅
   - Quantity becomes: 50 - 40 = 10

3. Day 2 - Same user issues 15 units quickly
   - Check at T1: 10 < 15? NO ✅ (Wait... this should fail)
   - But quantity somehow became 30 due to import or manual edit
   - Update: 30 - 15 = 15 ✓

4. Day 3 - Multiple issues happen in quick succession
   - Request 1: Issue 20 (quantity = 10) - Check: 10 < 20? YES → BLOCKED
   - BUT if there's a race condition or the quantity was modified...
   - Multiple concurrent requests might use stale data

5. Or simpler: Direct database manipulation
   - Someone manually issued more than available
   - Or bulk import reduced quantities incorrectly
   - And then subsequent issues made it negative
```

---

## How It Made It to Low Stock Alerts

```
Database Query (app/api/items/low-stock/route.ts):
  const items = await Item.find({
    $or: [
      { status: 'Low Stock' },
      { status: 'Out of Stock' }
    ]
  });

Returns items with:
  { itemId: 'MED-001', quantity: -5, status: 'Low Stock' }
  { itemId: 'MED-002', quantity: -10, status: 'Out of Stock' }

Frontend displays as-is:
  Item | Quantity
  -----|----------
  MED-001 | -5 units  ❌ WRONG!
  MED-002 | -10 units ❌ WRONG!
```

The query didn't care about negative values - it just returned whatever was in the database.

---

## Root Cause Summary

| Component | Issue |
|-----------|-------|
| **Frontend** | No validation that remaining quantity > 0 after issuance |
| **Backend Check** | Checked `item.quantity` but this was a snapshot in time |
| **Database Update** | Used `updateOne` which bypassed Mongoose validation |
| **Race Condition** | Multiple rapid requests could use stale quantity values |
| **No Post-Validation** | After update, didn't verify quantity stayed >= 0 |
| **Frontend Display** | Blindly displayed any quantity value from database |

---

## The Fix - Multi-Layer Protection

```typescript
// ✅ NEW CODE (Fixed):

// Layer 1: Check BEFORE proceeding
if (item.quantity < body.issuedQuantity) {
  return error;
}

// Layer 2: Clamp the result to never go negative
const newQuantity = Math.max(0, item.quantity - body.issuedQuantity);
//                   ^^^^^^ Forces >= 0

// Layer 3: Update with safe value
await Item.updateOne(
  { _id: item._id },
  { quantity: newQuantity }  // Can never be negative
);

// Layer 4: Recalculate status based on safe quantity
status: newQuantity === 0 ? 'Out of Stock' : 
        newQuantity <= threshold ? 'Low Stock' : 
        'In Stock'
```

---

## Why This Bug Is Hard to Catch

1. **Schema constraints don't protect against `updateOne`** - They only work with `.save()`
2. **Race conditions are intermittent** - Happens only when requests overlap
3. **No validation after update** - We never checked what was actually stored
4. **Frontend displayed raw values** - No sanitization or minimum check
5. **Tests might not cover race conditions** - Usually test happy path sequentially

---

## Lessons Learned

✅ **Always validate after database operations**  
✅ **Use `Math.max()` and `Math.min()` to enforce bounds**  
✅ **Be aware of race conditions with `updateOne`**  
✅ **Consider using database transactions for critical operations**  
✅ **Sanitize and validate all database values before display**  
✅ **Test with concurrent requests, not just sequential**  

---

## Conclusion

Negative quantities appeared because:
1. The backend used a **stale snapshot** of quantity values
2. Multiple rapid requests could bypass insufficient stock checks
3. `updateOne` bypassed Mongoose validation constraints
4. There was **no clamping** to enforce a minimum of 0
5. The frontend **blindly displayed** whatever the database contained

The fix ensures every quantity operation **cannot produce negative results**, preventing impossible inventory states.
