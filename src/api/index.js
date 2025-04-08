// API服务 - 与后端交互的方法

// 基础API URL，从环境变量获取或使用默认值
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// 在开发环境下输出API URL，便于调试
if (import.meta.env.DEV) {
  console.log('API URL:', API_URL);
}

// 通用请求方法
async function request(endpoint, options = {}) {
  try {
    const url = `${API_URL}${endpoint}`;
    console.log(`发送请求到: ${url}`);
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
      ...options,
    });

    // 检查响应状态
    if (!response.ok) {
      // 检查响应的Content-Type
      const contentType = response.headers.get('Content-Type') || '';
      if (contentType.includes('application/json')) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `请求失败: ${response.status}`);
      } else {
        // 非JSON响应，可能是HTML错误页面
        const text = await response.text();
        console.error('收到非JSON响应:', text.substring(0, 150) + '...');
        throw new Error(`请求失败: 服务器返回了非JSON响应 (${response.status})`);
      }
    }

    // 204状态码（无内容）直接返回null
    if (response.status === 204) {
      return null;
    }

    // 检查响应的Content-Type
    const contentType = response.headers.get('Content-Type') || '';
    if (!contentType.includes('application/json')) {
      const text = await response.text();
      console.error('收到非JSON响应:', text.substring(0, 150) + '...');
      throw new Error('API返回了非JSON格式的数据');
    }

    return await response.json();
  } catch (error) {
    console.error('API请求错误:', error);
    // 提供更友好的错误信息
    if (error.message.includes('Failed to fetch') || error.message.includes('Network Error')) {
      throw new Error(`无法连接到API服务器 (${API_URL})，请检查服务器是否运行`);
    }
    throw error;
  }
}

// 收藏夹相关API
export const collectionsAPI = {
  // 获取所有收藏夹
  getAll: () => request('/collections'),

  // 获取单个收藏夹
  getById: (id) => request(`/collections/${id}`),

  // 创建收藏夹
  create: (data) => request('/collections', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // 更新收藏夹
  update: (id, data) => request(`/collections/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // 删除收藏夹
  delete: (id) => request(`/collections/${id}`, {
    method: 'DELETE',
  }),
};

// 书签相关API
export const bookmarksAPI = {
  // 获取所有书签
  getAll: () => request('/bookmarks'),

  // 获取单个书签
  getById: (id) => request(`/bookmarks/${id}`),

  // 获取指定收藏夹的书签
  getByCollection: (collectionId) => request(`/bookmarks/collection/${collectionId}`),

  // 创建书签
  create: (data) => request('/bookmarks', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // 更新书签
  update: (id, data) => request(`/bookmarks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  // 删除书签
  delete: (id) => request(`/bookmarks/${id}`, {
    method: 'DELETE',
  }),
};

// 数据导入导出API
export const dataAPI = {
  // 导入数据
  import: (data) => request('/import', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // 导出数据
  export: () => request('/export'),
};

// 健康检查API
export const healthAPI = {
  check: () => request('/health'),
};

export default {
  collections: collectionsAPI,
  bookmarks: bookmarksAPI,
  data: dataAPI,
  health: healthAPI,
};