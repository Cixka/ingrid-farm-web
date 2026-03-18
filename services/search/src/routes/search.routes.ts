import { Router } from 'express';
import { elasticsearchService } from '../services/elasticsearch.service';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

// Search products
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const {
      q,
      category,
      minPrice,
      maxPrice,
      inStock,
      language = 'en',
      page = '1',
      limit = '20',
    } = req.query;
    
    const result = await elasticsearchService.search({
      query: q as string,
      category: category as string,
      minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
      inStock: inStock === 'true',
      language: language as 'en' | 'sw' | 'zh',
      page: parseInt(page as string),
      limit: parseInt(limit as string),
    });
    
    res.json({
      success: true,
      data: result,
    });
  })
);

// Autocomplete
router.get(
  '/autocomplete',
  asyncHandler(async (req, res) => {
    const { q, language = 'en', limit = '10' } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        error: { message: 'Query parameter is required' },
      });
    }
    
    const suggestions = await elasticsearchService.autocomplete({
      query: q as string,
      language: language as 'en' | 'sw' | 'zh',
      limit: parseInt(limit as string),
    });
    
    res.json({
      success: true,
      data: suggestions,
    });
  })
);

// Get facets for filtering
router.get(
  '/facets',
  asyncHandler(async (req, res) => {
    const { q, language = 'en' } = req.query;
    
    const facets = await elasticsearchService.getFacets({
      query: q as string,
      language: language as 'en' | 'sw' | 'zh',
    });
    
    res.json({
      success: true,
      data: facets,
    });
  })
);

export default router;
