import { defineStore } from 'pinia'
import { ref } from 'vue'
import { bookmarksAPI, collectionsAPI, dataAPI } from '../api'

export const useBookmarkStore = defineStore('bookmarks', {
  state: () => ({
    bookmarks: [],
    collections: [],
    loading: {
      bookmarks: false,
      collections: false,
      operations: false
    },
    error: null
  }),
  getters: {
    getBookmarksByCollection: (state) => {
      return (collectionId) => state.bookmarks.filter(bookmark => bookmark.collection_id === collectionId)
    },
    getAllCollections: (state) => state.collections
  },
  actions: {
    // 初始化数据
    async initialize() {
      await Promise.all([
        this.fetchBookmarks(),
        this.fetchCollections()
      ])
    },

    // 获取所有书签
    async fetchBookmarks() {
      this.loading.bookmarks = true
      this.error = null
      try {
        this.bookmarks = await bookmarksAPI.getAll()
      } catch (error) {
        console.error('获取书签失败:', error)
        this.error = error.message
      } finally {
        this.loading.bookmarks = false
      }
    },

    // 获取所有收藏夹
    async fetchCollections() {
      this.loading.collections = true
      this.error = null
      try {
        this.collections = await collectionsAPI.getAll()
      } catch (error) {
        console.error('获取收藏夹失败:', error)
        this.error = error.message
      } finally {
        this.loading.collections = false
      }
    },

    // 添加书签
    async addBookmark(bookmark) {
      this.loading.operations = true
      this.error = null
      try {
        // 将collectionId转换为collection_id，适配后端API
        const apiBookmark = {
          ...bookmark,
          collection_id: bookmark.collectionId
        }
        delete apiBookmark.collectionId

        const newBookmark = await bookmarksAPI.create(apiBookmark)
        await this.fetchBookmarks() // 重新获取所有书签
        return newBookmark
      } catch (error) {
        console.error('添加书签失败:', error)
        this.error = error.message
        return null
      } finally {
        this.loading.operations = false
      }
    },

    // 更新书签
    async updateBookmark(id, data) {
      this.loading.operations = true
      this.error = null
      try {
        // 如果有collectionId，转换为collection_id
        const apiData = { ...data }
        if (apiData.collectionId) {
          apiData.collection_id = apiData.collectionId
          delete apiData.collectionId
        }

        await bookmarksAPI.update(id, apiData)
        await this.fetchBookmarks() // 重新获取所有书签
      } catch (error) {
        console.error(`更新书签ID=${id}失败:`, error)
        this.error = error.message
      } finally {
        this.loading.operations = false
      }
    },

    // 删除书签
    async removeBookmark(id) {
      this.loading.operations = true
      this.error = null
      try {
        await bookmarksAPI.delete(id)
        await this.fetchBookmarks() // 重新获取所有书签
      } catch (error) {
        console.error(`删除书签ID=${id}失败:`, error)
        this.error = error.message
      } finally {
        this.loading.operations = false
      }
    },

    // 添加收藏夹
    async addCollection(collection) {
      this.loading.operations = true
      this.error = null
      try {
        const newCollection = await collectionsAPI.create(collection)
        await this.fetchCollections() // 重新获取所有收藏夹
        return newCollection
      } catch (error) {
        console.error('添加收藏夹失败:', error)
        this.error = error.message
        return null
      } finally {
        this.loading.operations = false
      }
    },

    // 更新收藏夹
    async updateCollection(id, data) {
      this.loading.operations = true
      this.error = null
      try {
        await collectionsAPI.update(id, data)
        await this.fetchCollections() // 重新获取所有收藏夹
      } catch (error) {
        console.error(`更新收藏夹ID=${id}失败:`, error)
        this.error = error.message
      } finally {
        this.loading.operations = false
      }
    },

    // 删除收藏夹
    async removeCollection(id) {
      this.loading.operations = true
      this.error = null
      try {
        await collectionsAPI.delete(id)
        // 后端会自动将该收藏夹下的书签移动到默认收藏夹
        await Promise.all([
          this.fetchBookmarks(),
          this.fetchCollections()
        ])
      } catch (error) {
        console.error(`删除收藏夹ID=${id}失败:`, error)
        this.error = error.message
      } finally {
        this.loading.operations = false
      }
    },

    // 导入数据
    async importBookmarks(data) {
      this.loading.operations = true
      this.error = null
      try {
        const result = await dataAPI.import(JSON.parse(data))
        if (result && result.success) {
          await Promise.all([
            this.fetchBookmarks(),
            this.fetchCollections()
          ])
          return true
        }
        return false
      } catch (error) {
        console.error('导入数据失败:', error)
        this.error = error.message
        return false
      } finally {
        this.loading.operations = false
      }
    },

    // 导出数据
    async exportBookmarks() {
      this.loading.operations = true
      this.error = null
      try {
        const data = await dataAPI.export()
        return JSON.stringify(data)
      } catch (error) {
        console.error('导出数据失败:', error)
        this.error = error.message
        return null
      } finally {
        this.loading.operations = false
      }
    }
  }
})