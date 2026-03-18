import { pool } from '../db/init';
import { createLogger, Language } from '@kenya-ecommerce/shared';

const logger = createLogger('category-service');

export class CategoryService {
  async getCategories(language: Language = Language.English) {
    const result = await pool.query(
      'SELECT * FROM categories WHERE is_active = true ORDER BY sort_order, name'
    );

    return result.rows.map((row) => this.formatCategory(row, language));
  }

  async getCategoryTree(language: Language = Language.English) {
    const result = await pool.query(
      'SELECT * FROM categories WHERE is_active = true ORDER BY sort_order, name'
    );

    const categories = result.rows.map((row) => this.formatCategory(row, language));

    // Build tree structure
    const tree: any[] = [];
    const categoryMap = new Map();

    categories.forEach((cat) => {
      categoryMap.set(cat.name, { ...cat, children: [] });
    });

    categories.forEach((cat) => {
      if (cat.parent_category) {
        const parent = categoryMap.get(cat.parent_category);
        if (parent) {
          parent.children.push(categoryMap.get(cat.name));
        }
      } else {
        tree.push(categoryMap.get(cat.name));
      }
    });

    return tree;
  }

  private formatCategory(row: any, language: Language) {
    const displayNameField = `display_name_${language}`;
    const descriptionField = `description_${language}`;

    return {
      id: row.id,
      name: row.name,
      display_name: row[displayNameField] || row.display_name_en,
      description: row[descriptionField] || row.description_en,
      parent_category: row.parent_category,
      image_url: row.image_url,
      sort_order: row.sort_order,
      created_at: row.created_at,
    };
  }
}
