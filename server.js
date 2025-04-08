// Express服务器 - 提供API接口

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { testConnection } = require('./db/config');
const collectionsModel = require('./db/models/collections');
const bookmarksModel = require('./db/models/bookmarks');

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(bodyParser.json());

// 测试数据库连接
app.get('/api/health', async (req, res) => {
  const isConnected = await testConnection();
  res.json({ status: isConnected ? 'ok' : 'error', database: isConnected ? 'connected' : 'disconnected' });
});

// 收藏夹API
app.get('/api/collections', async (req, res) => {
  try {
    const collections = await collectionsModel.getAllCollections();
    res.json(collections);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/collections/:id', async (req, res) => {
  try {
    const collection = await collectionsModel.getCollectionById(parseInt(req.params.id));
    if (!collection) {
      return res.status(404).json({ error: '收藏夹不存在' });
    }
    res.json(collection);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/collections', async (req, res) => {
  try {
    const newCollection = await collectionsModel.createCollection(req.body);
    res.status(201).json(newCollection);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/collections/:id', async (req, res) => {
  try {
    const updatedCollection = await collectionsModel.updateCollection(parseInt(req.params.id), req.body);
    res.json(updatedCollection);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/collections/:id', async (req, res) => {
  try {
    await collectionsModel.deleteCollection(parseInt(req.params.id));
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 书签API
app.get('/api/bookmarks', async (req, res) => {
  try {
    const bookmarks = await bookmarksModel.getAllBookmarks();
    res.json(bookmarks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/bookmarks/collection/:collectionId', async (req, res) => {
  try {
    const bookmarks = await bookmarksModel.getBookmarksByCollection(parseInt(req.params.collectionId));
    res.json(bookmarks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/bookmarks/:id', async (req, res) => {
  try {
    const bookmark = await bookmarksModel.getBookmarkById(parseInt(req.params.id));
    if (!bookmark) {
      return res.status(404).json({ error: '书签不存在' });
    }
    res.json(bookmark);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/bookmarks', async (req, res) => {
  try {
    const newBookmark = await bookmarksModel.createBookmark(req.body);
    res.status(201).json(newBookmark);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/bookmarks/:id', async (req, res) => {
  try {
    const updatedBookmark = await bookmarksModel.updateBookmark(parseInt(req.params.id), req.body);
    res.json(updatedBookmark);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/bookmarks/:id', async (req, res) => {
  try {
    await bookmarksModel.deleteBookmark(parseInt(req.params.id));
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 数据导入导出API
app.post('/api/import', async (req, res) => {
  try {
    const result = await bookmarksModel.importData(req.body);
    res.json({ success: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/export', async (req, res) => {
  try {
    const data = await bookmarksModel.exportData();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});