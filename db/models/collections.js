// 收藏夹数据模型

const { pool } = require('../config');

class CollectionModel {
  // 获取所有收藏夹
  async getAllCollections() {
    try {
      const [rows] = await pool.query('SELECT * FROM collections ORDER BY id');
      return rows;
    } catch (error) {
      console.error('获取收藏夹失败:', error);
      throw error;
    }
  }

  // 获取单个收藏夹
  async getCollectionById(id) {
    try {
      const [rows] = await pool.query('SELECT * FROM collections WHERE id = ?', [id]);
      return rows[0];
    } catch (error) {
      console.error(`获取收藏夹ID=${id}失败:`, error);
      throw error;
    }
  }

  // 创建收藏夹
  async createCollection(collection) {
    try {
      const { name, icon, color } = collection;
      const [result] = await pool.query(
        'INSERT INTO collections (name, icon, color) VALUES (?, ?, ?)',
        [name, icon, color]
      );
      return {
        id: result.insertId,
        name,
        icon,
        color
      };
    } catch (error) {
      console.error('创建收藏夹失败:', error);
      throw error;
    }
  }

  // 更新收藏夹
  async updateCollection(id, data) {
    try {
      const { name, icon, color } = data;
      await pool.query(
        'UPDATE collections SET name = ?, icon = ?, color = ? WHERE id = ?',
        [name, icon, color, id]
      );
      return { id, ...data };
    } catch (error) {
      console.error(`更新收藏夹ID=${id}失败:`, error);
      throw error;
    }
  }

  // 删除收藏夹
  async deleteCollection(id) {
    try {
      // 首先将该收藏夹下的书签移动到默认收藏夹
      await pool.query(
        'UPDATE bookmarks SET collection_id = 1 WHERE collection_id = ?',
        [id]
      );
      
      // 然后删除收藏夹
      await pool.query('DELETE FROM collections WHERE id = ?', [id]);
      return true;
    } catch (error) {
      console.error(`删除收藏夹ID=${id}失败:`, error);
      throw error;
    }
  }
}

module.exports = new CollectionModel();