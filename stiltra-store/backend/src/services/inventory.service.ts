import type { ClientSession } from "mongoose";
import Product from "../models/Product";

interface InventoryItem {
    product: unknown;
    name: string;
    quantity: number;
}

interface InventoryRequirement {
    productId: string;
    name: string;
    quantity: number;
}

const MAX_STOCK = 1000000;

export class InventoryError extends Error {
    public status: number;

    constructor(message: string, status = 409) {
        super(message);
        this.name = "InventoryError";
        this.status = status;
    }
}

// Combine quantities belonging to the same product.

function aggregateItems(
    items: InventoryItem[]
): InventoryRequirement[] {
    const requirements = new Map<
        string,
        InventoryRequirement
    >();

    for (const item of items) {
        const productId = String(item.product);

        if (
            !/^[a-fA-F0-9]{24}$/.test(productId) ||
            !Number.isSafeInteger(item.quantity) ||
            item.quantity < 1
        ) {
            throw new InventoryError(
                "Invalid inventory item information",
                400
            );
        }

        const existing = requirements.get(productId);

        if (existing) {
            existing.quantity += item.quantity;
        } else {
            requirements.set(productId, {
                productId,
                name: item.name,
                quantity: item.quantity,
            });
        }
    }

    const result = Array.from(requirements.values());

    for (const item of result) {
        if (
            !Number.isSafeInteger(item.quantity) ||
            item.quantity > MAX_STOCK
        ) {
            throw new InventoryError(
                "Invalid requested stock quantity",
                400
            );
        }
    }

    return result.sort((a, b) =>
        a.productId.localeCompare(b.productId)
    );
}

// Deduct inventory during successful order creation.

export async function reserveInventory(
    items: InventoryItem[],
    session: ClientSession
): Promise<void> {

    const requirements = aggregateItems(items);

    for (const item of requirements) {

        const result = await Product.updateOne(
            {
                _id: item.productId,
                isActive: true,
                stockQuantity: {
                    $gte: item.quantity,
                },
            },
            {
                $inc: {
                    stockQuantity: -item.quantity,
                },
            },
            { session }
        );

        if (result.matchedCount !== 1) {
            throw new InventoryError(
                `Insufficient or unconfigured stock for ${item.name}`
            );
        }
    }
}

// Restore inventory after eligible order cancellation.

export async function restoreInventory(
    items: InventoryItem[],
    session: ClientSession
): Promise<void> {

    const requirements = aggregateItems(items);

    for (const item of requirements) {

        const result = await Product.updateOne(
            {
                _id: item.productId,
                stockQuantity: {
                    $type: "number",
                    $gte: 0,
                    $lte: MAX_STOCK - item.quantity,
                },
            },
            {
                $inc: {
                    stockQuantity: item.quantity,
                },
            },
            { session }
        );

        if (result.matchedCount !== 1) {
            throw new InventoryError(
                `Unable to restore stock for ${item.name}`
            );
        }
    }
}