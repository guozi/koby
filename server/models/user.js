/**
 * user.js - 用户模型
 * 
 * 定义用户相关的数据库操作
 */

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

class User {
  constructor(pool) {
    this.pool = pool;
  }

  /**
   * 创建用户
   * @param {Object} userData - 用户数据
   * @returns {Promise<Object>} - 返回创建的用户（不含密码）
   */
  async create(userData) {
    const { username, email, password } = userData;
    
    // 检查用户名或邮箱是否已存在
    const [existingUsers] = await this.pool.query(
      'SELECT * FROM users WHERE username = ? OR email = ?',
      [username, email]
    );
    
    if (existingUsers.length > 0) {
      throw new Error('用户名或邮箱已被使用');
    }
    
    // 加密密码
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // 插入新用户
    const [result] = await this.pool.query(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword]
    );
    
    // 获取新创建的用户（不返回密码）
    const [newUser] = await this.pool.query(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [result.insertId]
    );
    
    return newUser[0];
  }

  /**
   * 用户登录
   * @param {string} email - 用户邮箱
   * @param {string} password - 用户密码
   * @returns {Promise<Object>} - 返回用户信息和JWT令牌
   */
  async login(email, password) {
    // 查找用户
    const [users] = await this.pool.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    if (users.length === 0) {
      throw new Error('用户不存在');
    }
    
    const user = users[0];
    
    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('密码错误');
    }
    
    // 生成JWT令牌
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    
    // 返回用户信息（不含密码）和令牌
    const { password: _, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      token
    };
  }

  /**
   * 根据ID获取用户
   * @param {number} id - 用户ID
   * @returns {Promise<Object>} - 返回用户信息（不含密码）
   */
  async getById(id) {
    const [users] = await this.pool.query(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [id]
    );
    
    if (users.length === 0) {
      return null;
    }
    
    return users[0];
  }

  /**
   * 更新用户信息
   * @param {number} id - 用户ID
   * @param {Object} userData - 要更新的用户数据
   * @returns {Promise<Object>} - 返回更新后的用户信息
   */
  async update(id, userData) {
    const { username, email } = userData;
    
    // 检查用户名或邮箱是否已被其他用户使用
    const [existingUsers] = await this.pool.query(
      'SELECT * FROM users WHERE (username = ? OR email = ?) AND id != ?',
      [username, email, id]
    );
    
    if (existingUsers.length > 0) {
      throw new Error('用户名或邮箱已被使用');
    }
    
    // 更新用户信息
    await this.pool.query(
      'UPDATE users SET username = ?, email = ? WHERE id = ?',
      [username, email, id]
    );
    
    // 获取更新后的用户信息
    return this.getById(id);
  }

  /**
   * 更改密码
   * @param {number} id - 用户ID
   * @param {string} currentPassword - 当前密码
   * @param {string} newPassword - 新密码
   * @returns {Promise<boolean>} - 返回是否成功
   */
  async changePassword(id, currentPassword, newPassword) {
    // 获取用户信息（包含密码）
    const [users] = await this.pool.query(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    
    if (users.length === 0) {
      throw new Error('用户不存在');
    }
    
    const user = users[0];
    
    // 验证当前密码
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      throw new Error('当前密码错误');
    }
    
    // 加密新密码
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    // 更新密码
    await this.pool.query(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id]
    );
    
    return true;
  }
}

module.exports = User;