import { Router } from 'express';
import { InventoryService } from '../services/inventory.service';
import { authenticate, authorize } from '../middleware/authenticate';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const inventoryService = new InventoryService();

// Check availability (public)
router.get(
  '/availability/:productId',
  asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const quantity = parseInt(req.query.quantity as string) || 1;
    const warehouseId = req.query.warehouse_id as string;

    const result = await inventoryService.checkAvailability(productId, quantity, warehouseId);
    res.json(result);
  })
);

// Get stock levels
router.get(
  '/:productId',
  authenticate,
  asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const warehouseId = req.query.warehouse_id as string;

    const stock = await inventoryService.getStockLevel(productId, warehouseId);
    res.json(stock);
  })
);

// Update stock (Vendor/Admin only)
router.put(
  '/:productId',
  authenticate,
  authorize('vendor', 'admin'),
  asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const { warehouse_id, quantity, operation } = req.body;

    const result = await inventoryService.updateStock(
      productId,
      warehouse_id,
      quantity,
      operation || 'set'
    );
    res.json(result);
  })
);

// Get low stock products (Vendor/Admin only)
router.get(
  '/alerts/low-stock',
  authenticate,
  authorize('vendor', 'admin'),
  asyncHandler(async (req, res) => {
    const threshold = req.query.threshold ? parseInt(req.query.threshold as string) : undefined;
    const products = await inventoryService.getLowStockProducts(threshold);
    res.json(products);
  })
);

// Transfer stock (Admin only)
router.post(
  '/transfer',
  authenticate,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const { product_id, from_warehouse, to_warehouse, quantity } = req.body;

    await inventoryService.transferStock(product_id, from_warehouse, to_warehouse, quantity);
    res.json({ message: 'Stock transferred successfully' });
  })
);

// Reserve stock (Internal use - called by Order Service)
router.post(
  '/reserve',
  authenticate,
  asyncHandler(async (req, res) => {
    const { product_id, quantity, order_id, warehouse_id } = req.body;

    const reservation = await inventoryService.reserveStock(
      product_id,
      quantity,
      order_id,
      warehouse_id
    );
    res.json(reservation);
  })
);

// Release stock (Internal use - called by Order Service)
router.post(
  '/release',
  authenticate,
  asyncHandler(async (req, res) => {
    const { product_id, quantity, order_id } = req.body;

    await inventoryService.releaseStock(product_id, quantity, order_id);
    res.json({ message: 'Stock released successfully' });
  })
);

// Fulfill stock (Internal use - called by Order Service)
router.post(
  '/fulfill',
  authenticate,
  asyncHandler(async (req, res) => {
    const { product_id, order_id } = req.body;

    await inventoryService.fulfillStock(product_id, order_id);
    res.json({ message: 'Stock fulfilled successfully' });
  })
);

export default router;
