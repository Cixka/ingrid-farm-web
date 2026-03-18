import { Client } from '@elastic/elasticsearch';
import { logger } from '@ecommerce/shared/utils/logger';

const client = new Client({
  node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
  auth: {
    username: process.env.ELASTICSEARCH_USERNAME || 'elastic',
    password: process.env.ELASTICSEARCH_PASSWORD || 'changeme',
  },
});

const PRODUCTS_INDEX = 'products';

export class ElasticsearchService {
  async initializeIndex() {
    try {
      const exists = await client.indices.exists({ index: PRODUCTS_INDEX });
      
      if (!exists) {
        await client.indices.create({
          index: PRODUCTS_INDEX,
          body: {
            settings: {
              analysis: {
                analyzer: {
                  multilingual: {
                    type: 'custom',
                    tokenizer: 'standard',
                    filter: ['lowercase', 'asciifolding'],
                  },
                },
              },
            },
            mappings: {
              properties: {
                id: { type: 'keyword' },
                sku: { type: 'keyword' },
                name_en: { type: 'text', analyzer: 'multilingual' },
                name_sw: { type: 'text', analyzer: 'multilingual' },
                name_zh: { type: 'text', analyzer: 'multilingual' },
                description_en: { type: 'text', analyzer: 'multilingual' },
                description_sw: { type: 'text', analyzer: 'multilingual' },
                description_zh: { type: 'text', analyzer: 'multilingual' },
                category: { type: 'keyword' },
                subcategory: { type: 'keyword' },
                price: { type: 'float' },
                stock_quantity: { type: 'integer' },
                origin: { type: 'keyword' },
                tags: { type: 'keyword' },
                is_featured: { type: 'boolean' },
                is_available: { type: 'boolean' },
                created_at: { type: 'date' },
              },
            },
          },
        });
        
        logger.info('Elasticsearch index created successfully');
      }
    } catch (error) {
      logger.error('Error initializing Elasticsearch index:', error);
      throw error;
    }
  }

  async indexProduct(product: any) {
    try {
      await client.index({
        index: PRODUCTS_INDEX,
        id: product.id,
        document: {
          ...product,
          is_available: product.stock_quantity > 0,
        },
      });
      
      logger.info(`Product ${product.id} indexed successfully`);
    } catch (error) {
      logger.error('Error indexing product:', error);
      throw error;
    }
  }

  async bulkIndexProducts(products: any[]) {
    try {
      const operations = products.flatMap((product) => [
        { index: { _index: PRODUCTS_INDEX, _id: product.id } },
        {
          ...product,
          is_available: product.stock_quantity > 0,
        },
      ]);
      
      const result = await client.bulk({ operations });
      
      if (result.errors) {
        logger.error('Bulk indexing had errors');
      } else {
        logger.info(`Bulk indexed ${products.length} products`);
      }
      
      return result;
    } catch (error) {
      logger.error('Error bulk indexing products:', error);
      throw error;
    }
  }

  async search(params: {
    query?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    language?: 'en' | 'sw' | 'zh';
    page?: number;
    limit?: number;
  }) {
    const {
      query,
      category,
      minPrice,
      maxPrice,
      inStock,
      language = 'en',
      page = 1,
      limit = 20,
    } = params;
    
    const must: any[] = [];
    const filter: any[] = [];
    
    // Text search across multiple fields
    if (query) {
      must.push({
        multi_match: {
          query,
          fields: [
            `name_${language}^3`,
            `description_${language}^2`,
            'sku',
            'tags',
          ],
          fuzziness: 'AUTO',
        },
      });
    }
    
    // Category filter
    if (category) {
      filter.push({ term: { category } });
    }
    
    // Price range filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      const range: any = {};
      if (minPrice !== undefined) range.gte = minPrice;
      if (maxPrice !== undefined) range.lte = maxPrice;
      filter.push({ range: { price: range } });
    }
    
    // Stock availability filter
    if (inStock) {
      filter.push({ term: { is_available: true } });
    }
    
    try {
      const result = await client.search({
        index: PRODUCTS_INDEX,
        from: (page - 1) * limit,
        size: limit,
        body: {
          query: {
            bool: {
              must: must.length > 0 ? must : [{ match_all: {} }],
              filter,
            },
          },
          sort: [
            { _score: { order: 'desc' } },
            { is_featured: { order: 'desc' } },
            { created_at: { order: 'desc' } },
          ],
        },
      });
      
      return {
        products: result.hits.hits.map((hit: any) => ({
          id: hit._id,
          score: hit._score,
          ...hit._source,
        })),
        total: result.hits.total,
        page,
        limit,
      };
    } catch (error) {
      logger.error('Error searching products:', error);
      throw error;
    }
  }

  async autocomplete(params: {
    query: string;
    language?: 'en' | 'sw' | 'zh';
    limit?: number;
  }) {
    const { query, language = 'en', limit = 10 } = params;
    
    try {
      const result = await client.search({
        index: PRODUCTS_INDEX,
        size: limit,
        body: {
          query: {
            bool: {
              should: [
                {
                  match_phrase_prefix: {
                    [`name_${language}`]: {
                      query,
                      boost: 3,
                    },
                  },
                },
                {
                  match: {
                    [`name_${language}`]: {
                      query,
                      fuzziness: 'AUTO',
                      boost: 2,
                    },
                  },
                },
              ],
            },
          },
          _source: ['id', `name_${language}`, 'sku', 'category', 'price'],
        },
      });
      
      return result.hits.hits.map((hit: any) => ({
        id: hit._id,
        name: hit._source[`name_${language}`],
        sku: hit._source.sku,
        category: hit._source.category,
        price: hit._source.price,
      }));
    } catch (error) {
      logger.error('Error in autocomplete:', error);
      throw error;
    }
  }

  async getFacets(params: { query?: string; language?: 'en' | 'sw' | 'zh' }) {
    const { query, language = 'en' } = params;
    
    const must: any[] = query
      ? [
          {
            multi_match: {
              query,
              fields: [`name_${language}`, `description_${language}`],
            },
          },
        ]
      : [{ match_all: {} }];
    
    try {
      const result = await client.search({
        index: PRODUCTS_INDEX,
        size: 0,
        body: {
          query: { bool: { must } },
          aggs: {
            categories: {
              terms: { field: 'category', size: 20 },
            },
            price_ranges: {
              range: {
                field: 'price',
                ranges: [
                  { to: 100 },
                  { from: 100, to: 500 },
                  { from: 500, to: 1000 },
                  { from: 1000 },
                ],
              },
            },
            origins: {
              terms: { field: 'origin', size: 20 },
            },
          },
        },
      });
      
      return {
        categories: result.aggregations?.categories,
        priceRanges: result.aggregations?.price_ranges,
        origins: result.aggregations?.origins,
      };
    } catch (error) {
      logger.error('Error getting facets:', error);
      throw error;
    }
  }

  async deleteProduct(productId: string) {
    try {
      await client.delete({
        index: PRODUCTS_INDEX,
        id: productId,
      });
      
      logger.info(`Product ${productId} deleted from index`);
    } catch (error) {
      logger.error('Error deleting product from index:', error);
      throw error;
    }
  }

  async updateProduct(productId: string, updates: any) {
    try {
      await client.update({
        index: PRODUCTS_INDEX,
        id: productId,
        doc: {
          ...updates,
          is_available: updates.stock_quantity > 0,
        },
      });
      
      logger.info(`Product ${productId} updated in index`);
    } catch (error) {
      logger.error('Error updating product in index:', error);
      throw error;
    }
  }
}

export const elasticsearchService = new ElasticsearchService();
