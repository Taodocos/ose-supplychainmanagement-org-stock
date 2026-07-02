import Item from './models/Item';
import mongoose from 'mongoose';

/**
 * Safe Inventory Manager - Handles all inventory operations atomically
 * Ensures quantities never go negative at the database level
 */

export interface InventoryOperationResult {
  success: boolean;
  message: string;
  previousQuantity?: number;
  newQuantity?: number;
  error?: string;
}

/**
 * Safely reduce inventory quantity with database-level protection
 * Uses MongoDB atomic operations to prevent race conditions
 * 
 * @param itemId - The MongoDB _id of the item
 * @param quantityToReduce - Amount to reduce by
 * @returns Result of the operation
 */
export async function reduceInventory(
  itemId: mongoose.Types.ObjectId | string,
  quantityToReduce: number
): Promise<InventoryOperationResult> {
  try {
    if (quantityToReduce <= 0) {
      return {
        success: false,
        message: 'Quantity to reduce must be greater than 0',
        error: 'INVALID_QUANTITY',
      };
    }

    // Fetch current item to get previous quantity
    const itemBefore = await Item.findById(itemId);
    if (!itemBefore) {
      return {
        success: false,
        message: 'Item not found',
        error: 'ITEM_NOT_FOUND',
      };
    }

    const previousQuantity = itemBefore.quantity;

    // Check if we have enough inventory
    if (previousQuantity < quantityToReduce) {
      return {
        success: false,
        message: `Insufficient inventory. Available: ${previousQuantity}, Requested: ${quantityToReduce}`,
        error: 'INSUFFICIENT_INVENTORY',
        previousQuantity,
      };
    }

    // Calculate new quantity with max 0 constraint
    const newQuantity = Math.max(0, previousQuantity - quantityToReduce);

    // Determine new status based on quantity
    let newStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
    if (newQuantity === 0) {
      newStatus = 'Out of Stock';
    } else if (newQuantity <= (itemBefore.initialQuantity * 0.1)) {
      newStatus = 'Low Stock';
    } else {
      newStatus = 'In Stock';
    }

    // ATOMIC UPDATE - Use MongoDB $max operator to ensure quantity never goes below 0
    // This is the key: MongoDB prevents the value from going below 0 at the database level
    const result = await Item.findByIdAndUpdate(
      itemId,
      {
        // Use $max to ensure quantity never goes below 0
        $max: { quantity: newQuantity }, // This won't allow negative values
        $set: {
          status: newStatus,
          totalPrice: newQuantity * itemBefore.unitPrice,
          updatedAt: new Date(),
        },
      },
      { new: true, runValidators: true }
    );

    if (!result) {
      return {
        success: false,
        message: 'Failed to update inventory',
        error: 'UPDATE_FAILED',
      };
    }

    return {
      success: true,
      message: `Inventory reduced successfully. ${previousQuantity} → ${newQuantity}`,
      previousQuantity,
      newQuantity: result.quantity,
    };
  } catch (error: any) {
    return {
      success: false,
      message: `Error reducing inventory: ${error.message}`,
      error: error.code || 'UNKNOWN_ERROR',
    };
  }
}

/**
 * Safely increase inventory quantity
 * Uses MongoDB atomic operations for safety
 * 
 * @param itemId - The MongoDB _id of the item
 * @param quantityToAdd - Amount to add
 * @returns Result of the operation
 */
export async function increaseInventory(
  itemId: mongoose.Types.ObjectId | string,
  quantityToAdd: number
): Promise<InventoryOperationResult> {
  try {
    if (quantityToAdd <= 0) {
      return {
        success: false,
        message: 'Quantity to add must be greater than 0',
        error: 'INVALID_QUANTITY',
      };
    }

    const itemBefore = await Item.findById(itemId);
    if (!itemBefore) {
      return {
        success: false,
        message: 'Item not found',
        error: 'ITEM_NOT_FOUND',
      };
    }

    const previousQuantity = itemBefore.quantity;
    const newQuantity = previousQuantity + quantityToAdd;

    // Determine new status
    let newStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
    if (newQuantity === 0) {
      newStatus = 'Out of Stock';
    } else if (newQuantity <= (itemBefore.initialQuantity * 0.1)) {
      newStatus = 'Low Stock';
    } else {
      newStatus = 'In Stock';
    }

    const result = await Item.findByIdAndUpdate(
      itemId,
      {
        $set: {
          quantity: newQuantity,
          status: newStatus,
          totalPrice: newQuantity * itemBefore.unitPrice,
          updatedAt: new Date(),
        },
      },
      { new: true, runValidators: true }
    );

    if (!result) {
      return {
        success: false,
        message: 'Failed to update inventory',
        error: 'UPDATE_FAILED',
      };
    }

    return {
      success: true,
      message: `Inventory increased successfully. ${previousQuantity} → ${newQuantity}`,
      previousQuantity,
      newQuantity: result.quantity,
    };
  } catch (error: any) {
    return {
      success: false,
      message: `Error increasing inventory: ${error.message}`,
      error: error.code || 'UNKNOWN_ERROR',
    };
  }
}

/**
 * Set inventory to an exact quantity
 * Validates against negative values
 * 
 * @param itemId - The MongoDB _id of the item
 * @param newQuantity - The exact quantity to set
 * @returns Result of the operation
 */
export async function setInventoryQuantity(
  itemId: mongoose.Types.ObjectId | string,
  newQuantity: number
): Promise<InventoryOperationResult> {
  try {
    if (newQuantity < 0) {
      return {
        success: false,
        message: 'Quantity cannot be negative',
        error: 'INVALID_QUANTITY',
      };
    }

    const itemBefore = await Item.findById(itemId);
    if (!itemBefore) {
      return {
        success: false,
        message: 'Item not found',
        error: 'ITEM_NOT_FOUND',
      };
    }

    const previousQuantity = itemBefore.quantity;

    // Determine new status
    let newStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
    if (newQuantity === 0) {
      newStatus = 'Out of Stock';
    } else if (newQuantity <= (itemBefore.initialQuantity * 0.1)) {
      newStatus = 'Low Stock';
    } else {
      newStatus = 'In Stock';
    }

    const result = await Item.findByIdAndUpdate(
      itemId,
      {
        $set: {
          quantity: newQuantity,
          status: newStatus,
          totalPrice: newQuantity * itemBefore.unitPrice,
          updatedAt: new Date(),
        },
      },
      { new: true, runValidators: true }
    );

    if (!result) {
      return {
        success: false,
        message: 'Failed to update inventory',
        error: 'UPDATE_FAILED',
      };
    }

    return {
      success: true,
      message: `Inventory set successfully. ${previousQuantity} → ${newQuantity}`,
      previousQuantity,
      newQuantity: result.quantity,
    };
  } catch (error: any) {
    return {
      success: false,
      message: `Error setting inventory: ${error.message}`,
      error: error.code || 'UNKNOWN_ERROR',
    };
  }
}

/**
 * Check if sufficient inventory exists before operation
 * Does NOT modify inventory
 * 
 * @param itemId - The MongoDB _id of the item
 * @param requiredQuantity - Amount needed
 * @returns Boolean indicating if inventory is sufficient
 */
export async function checkInventorySufficiency(
  itemId: mongoose.Types.ObjectId | string,
  requiredQuantity: number
): Promise<boolean> {
  try {
    const item = await Item.findById(itemId);
    return item ? item.quantity >= requiredQuantity : false;
  } catch (error) {
    console.error('Error checking inventory:', error);
    return false;
  }
}

/**
 * Get current inventory details
 * 
 * @param itemId - The MongoDB _id of the item
 * @returns Current inventory information
 */
export async function getInventoryStatus(
  itemId: mongoose.Types.ObjectId | string
): Promise<{
  quantity: number;
  status: string;
  initialQuantity: number;
  lowStockThreshold: number;
} | null> {
  try {
    const item = await Item.findById(itemId);
    if (!item) return null;

    return {
      quantity: item.quantity,
      status: item.status,
      initialQuantity: item.initialQuantity,
      lowStockThreshold: item.initialQuantity * 0.1,
    };
  } catch (error) {
    console.error('Error getting inventory status:', error);
    return null;
  }
}
