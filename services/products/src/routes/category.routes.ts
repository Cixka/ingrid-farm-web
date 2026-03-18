import { Router } from 'express';
import { CategoryService } from '../services/category.service';
import { asyncHandler } from '../middleware/asyncHandler';
import { Language } from '@kenya-ecommerce/shared';

const router = Router();
const categoryService = new CategoryService();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const language = (req.query.lang as Language) || Language.English;
    const categories = await categoryService.getCategories(language);
    res.json(categories);
  })
);

router.get(
  '/tree',
  asyncHandler(async (req, res) => {
    const language = (req.query.lang as Language) || Language.English;
    const tree = await categoryService.getCategoryTree(language);
    res.json(tree);
  })
);

export default router;
