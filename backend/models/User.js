const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  // Crear un nuevo usuario
  static async create(userData) {
    const { username, password, role = 'user' } = userData;
    
    try {
      // Verificar si el usuario ya existe
      const [existingUsers] = await pool.execute(
        'SELECT id FROM users WHERE username = ?',
        [username]
      );
      
      if (existingUsers.length > 0) {
        throw new Error('El nombre de usuario ya existe');
      }
      
      // Encriptar la contraseña
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      
      // Insertar el nuevo usuario
      const [result] = await pool.execute(
        'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
        [username, hashedPassword, role]
      );
      
      return {
        id: result.insertId,
        username,
        role,
        created_at: new Date()
      };
    } catch (error) {
      throw error;
    }
  }
  
  // Buscar usuario por nombre de usuario
  static async findByUsername(username) {
    try {
      const [users] = await pool.execute(
        'SELECT * FROM users WHERE username = ?',
        [username]
      );
      
      return users[0] || null;
    } catch (error) {
      throw error;
    }
  }
  
  // Buscar usuario por ID
  static async findById(id) {
    try {
      const [users] = await pool.execute(
        'SELECT id, username, role, created_at FROM users WHERE id = ?',
        [id]
      );
      
      return users[0] || null;
    } catch (error) {
      throw error;
    }
  }
  
  // Verificar contraseña
  static async verifyPassword(plainPassword, hashedPassword) {
    try {
      return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (error) {
      throw error;
    }
  }
  
  // Obtener todos los usuarios (solo para admin)
  static async getAll() {
    try {
      const [users] = await pool.execute(
        'SELECT id, username, role, created_at FROM users ORDER BY created_at DESC'
      );
      
      return users;
    } catch (error) {
      throw error;
    }
  }
  
  // Actualizar usuario
  static async update(id, updateData) {
    try {
      const { username, role } = updateData;
      const fields = [];
      const values = [];
      
      if (username) {
        fields.push('username = ?');
        values.push(username);
      }
      
      if (role) {
        fields.push('role = ?');
        values.push(role);
      }
      
      if (fields.length === 0) {
        throw new Error('No hay campos para actualizar');
      }
      
      values.push(id);
      
      await pool.execute(
        `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
        values
      );
      
      return await this.findById(id);
    } catch (error) {
      throw error;
    }
  }
  
  // Eliminar usuario
  static async delete(id) {
    try {
      const [result] = await pool.execute(
        'DELETE FROM users WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = User;

