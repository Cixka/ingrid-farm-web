import { Router } from 'express';
import { ProductService } from '../services/product.service';
import { authenticate, authorize } from '../middleware/authenticate';
import { asyncHandler } from '../middleware/asyncHandler';
import { uploadImages } from '../middleware/upload';
import { Language } from '@kenya-ecommerce/shared';

const router = Router();
const productService = new ProductService();

// Public routes
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filters = {
      category: req.query.category as string,
      subcategory: req.query.subcategory as string,
      min_price: req.query.min_price ? parseFloat(req.query.min_price as string) : undefined,
      max_price: req.query.max_price ? parseFloat(req.query.max_price as string) : undefined,
      is_available: req.query.is_available === 'true',
      is_featured: req.query.is_featured === 'true',
      origin: req.query.origin as string,
      tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
    };

    const pagination = {
      page: parseInt(req.query.page as string) || 1,
      limit: Math.min(parseInt(req.query.limit as string) || 20, 100),
    };

    const language = (req.query.lang as Language) || Language.English;

    const result = await productService.getProducts(filters, pagination, language);
    res.json(result);
  })
);

router.get(
  '/featured',
  asyncHandler(async (req, res) => {
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
    const language = (req.query.lang as Language) || Language.English;
    
    const products = await productService.getFeaturedProducts(limit, language);
    res.json(products);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const language = (req.query.lang as Language) || Language.English;
    const product = await productService.getProduct(req.params.id, language);
    res.json(product);
  })
);

// Protected routes (Vendor/Admin only)
router.post(
  '/',
  authenticate,
  authorize('vendor', 'admin'),
  uploadImages,
  asyncHandler(async (req, res) => {
    const product = await productService.createProduct(req.body, req.user!.userId);
    res.status(201).json(product);
  })
);

router.put(
  '/:id',
  authenticate,
  authorize('vendor', 'admin'),
  asyncHandler(async (req, res) => {
    const product = await productService.updateProduct(req.params.id, req.body);
    res.json(product);
  })
);

router.delete(
  '/:id',
  authenticate,
  authorize('vendor', 'admin'),
  asyncHandler(async (req, res) => {
    await productService.deleteProduct(req.params.id);
    res.status(204).send();
  })
);

router.patch(
  '/:id/stock',
  authenticate,
  authorize('vendor', 'admin'),
  asyncHandler(async (req, res) => {
    const { quantity } = req.body;
    const product = await productService.updateStockQuantity(req.params.id, quantity);
    res.json(product);
  })
);

export default router;
