import axios from 'axios';

// API基础URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// 创建axios实例
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 可以在这里添加认证token
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// 曲谱相关API
export const scoreAPI = {
  // 上传曲谱
  upload: async (formData) => {
    return api.post('/scores/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // 获取曲谱列表
  getList: async (params = {}) => {
    return api.get('/scores', { params });
  },

  // 获取曲谱详情
  getDetail: async (id) => {
    return api.get(`/scores/${id}`);
  },

  // 下载曲谱元数据
  download: async (id, format = 'json') => {
    return api.get(`/scores/${id}/download`, {
      params: { format },
    });
  },

  // 删除曲谱
  delete: async (id) => {
    return api.delete(`/scores/${id}`);
  },
};

// 分类相关API
export const categoryAPI = {
  // 获取分类列表
  getList: async () => {
    return api.get('/categories');
  },
};

export default api;