// 书签数据模型

const { pool } = require('../config');

class BookmarkModel {
  // 获取所有书签
  async getAllBookmarks() {
    try {
      const [rows] = await pool.query('SELECT * FROM bookmarks ORDER BY created_at DESC');
      return rows;
    } catch (error) {
      console.error('获取所有书签失败:', error);
      throw error;
    }
  }

  // 根据收藏夹ID获取书签
  async getBookmarksByCollection(collectionId) {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM bookmarks WHERE collection_id = ? ORDER BY created_at DESC',
        [collectionId]
      );
      return rows;
    } catch (error) {
      console.error(`获取收藏夹ID=${collectionId}的书签失败:`, error);
      throw error;
    }
  }

  // 获取单个书签
  async getBookmarkById(id) {
    try {
      const [rows] = await pool.query('SELECT * FROM bookmarks WHERE id = ?', [id]);
      return rows[0];
    } catch (error) {
      console.error(`获取书签ID=${id}失败:`, error);
      throw error;
    }
  }

  // 创建书签
  async createBookmark(bookmark) {
    try {
      const { title, url, description, collectionId } = bookmark;
      const [result] = await pool.query(
        'INSERT INTO bookmarks (title, url, description, collection_id) VALUES (?, ?, ?, ?)',
        [title, url, description || '', collectionId]
      );
      return {
        id: result.insertId,
        title,
        url,
        description: description || '',
        collectionId,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('创建书签失败:', error);
      throw error;
    }
  }

  // 更新书签
  async updateBookmark(id, data) {
    try {
      const { title, url, description, collectionId } = data;
      await pool.query(
        'UPDATE bookmarks SET title = ?, url = ?, description = ?, collection_id = ? WHERE id = ?',
        [title, url, description || '', collectionId, id]
      );
      return { id, ...data };
    } catch (error) {
      console.error(`更新书签ID=${id}失败:`, error);
      throw error;
    }
  }

  // 删除书签
  async deleteBookmark(id) {
    try {
      await pool.query('DELETE FROM bookmarks WHERE id = ?', [id]);
      return true;
    } catch (error) {
      console.error(`删除书签ID=${id}失败:`, error);
      throw error;
    }
  }

  // 导入书签和收藏夹数据
  async importData(data) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      // 导入收藏夹
      if (Array.isArray(data.collections)) {
        for (const collection of data.collections) {
          await connection.query(
            'INSERT INTO collections (id, name, icon, color) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), icon = VALUES(icon), color = VALUES(color)',
            [collection.id, collection.name, collection.icon, collection.color]
          );
        }
      }
      
      // 导入书签
      if (Array.isArray(data.bookmarks)) {
        for (const bookmark of data.bookmarks) {
          await connection.query(
            'INSERT INTO bookmarks (id, title, url, description, collection_id, created_at) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title = VALUES(title), url = VALUES(url), description = VALUES(description), collection_id = VALUES(collection_id)',
            [bookmark.id, bookmark.title, bookmark.url, bookmark.description || '', bookmark.collectionId, bookmark.createdAt || new Date().toISOString()]
          );
        }
      }
      
      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      console.error('导入数据失败:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  // 导出所有数据
  async exportData() {
    try {
      const [collections] = await pool.query('SELECT * FROM collections');
      const [bookmarks] = await pool.query('SELECT * FROM bookmarks');
      
      // 转换字段名以匹配前端期望的格式
      const formattedBookmarks = bookmarks.map(bookmark => ({
        id: bookmark.id,
        title: bookmark.title,
        url: bookmark.url,
        description: bookmark.description,
        collectionId: bookmark.collection_id,
        createdAt: bookmark.created_at
      }));
      
      return {
        collections,
        bookmarks: formattedBookmarks
      };
    } catch (error) {
      console.error('导出数据失败:', error);
      throw error;
    }
  }
}

module.exports = new BookmarkModel();