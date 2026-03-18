import { pool } from './init';

export async function initCommentsTable() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS blog_comments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        post_slug VARCHAR(255) NOT NULL,
        name VARCHAR(100) NOT NULL,
        message TEXT NOT NULL,
        likes INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_blog_comments_slug ON blog_comments(post_slug);
      CREATE INDEX IF NOT EXISTS idx_blog_comments_created ON blog_comments(created_at DESC);
    `);
  } finally {
    client.release();
  }
}

export async function getCommentsBySlug(slug: string) {
  const result = await pool.query(
    `SELECT id, post_slug, name, message, likes,
      TO_CHAR(created_at, 'Month DD, YYYY') AS date
     FROM blog_comments WHERE post_slug = $1 ORDER BY created_at ASC`,
    [slug]
  );
  return result.rows;
}

export async function createComment(slug: string, name: string, message: string) {
  const result = await pool.query(
    `INSERT INTO blog_comments (post_slug, name, message)
     VALUES ($1, $2, $3)
     RETURNING id, post_slug, name, message, likes,
       TO_CHAR(created_at, 'Month DD, YYYY') AS date`,
    [slug, name, message]
  );
  return result.rows[0];
}

export async function likeComment(id: string) {
  const result = await pool.query(
    `UPDATE blog_comments SET likes = likes + 1 WHERE id = $1
     RETURNING id, likes`,
    [id]
  );
  return result.rows[0];
}
