const { pool } = require('../config/database');

class RadioStation {
  // Crear una nueva estación
  static async create(stationData) {
    const { name, url, location, category, created_by } = stationData;
    
    try {
      const [result] = await pool.execute(
        'INSERT INTO radio_stations (name, url, location, category, created_by) VALUES (?, ?, ?, ?, ?)',
        [name, url, location, category, created_by]
      );
      
      return await this.findById(result.insertId);
    } catch (error) {
      throw error;
    }
  }
  
  // Buscar estación por ID
  static async findById(id) {
    try {
      const [stations] = await pool.execute(`
        SELECT 
          rs.*,
          u.username as created_by_username
        FROM radio_stations rs
        LEFT JOIN users u ON rs.created_by = u.id
        WHERE rs.id = ?
      `, [id]);
      
      return stations[0] || null;
    } catch (error) {
      throw error;
    }
  }
  
  // Obtener todas las estaciones
  static async getAll() {
    try {
      const [stations] = await pool.execute(`
        SELECT 
          rs.*,
          u.username as created_by_username
        FROM radio_stations rs
        LEFT JOIN users u ON rs.created_by = u.id
        ORDER BY rs.created_at DESC
      `);
      
      return stations;
    } catch (error) {
      throw error;
    }
  }
  
  // Obtener estaciones por filtros
  static async getByFilters(filters = {}) {
    try {
      let query = `
        SELECT 
          rs.*,
          u.username as created_by_username
        FROM radio_stations rs
        LEFT JOIN users u ON rs.created_by = u.id
        WHERE 1=1
      `;
      
      const values = [];
      
      if (filters.location && filters.location !== 'all') {
        query += ' AND rs.location = ?';
        values.push(filters.location);
      }
      
      if (filters.category && filters.category !== 'all') {
        query += ' AND rs.category = ?';
        values.push(filters.category);
      }
      
      if (filters.search) {
        query += ' AND (rs.name LIKE ? OR rs.location LIKE ? OR rs.category LIKE ?)';
        const searchTerm = `%${filters.search}%`;
        values.push(searchTerm, searchTerm, searchTerm);
      }
      
      query += ' ORDER BY rs.created_at DESC';
      
      const [stations] = await pool.execute(query, values);
      return stations;
    } catch (error) {
      throw error;
    }
  }
  
  // Actualizar estación
  static async update(id, updateData) {
    try {
      const { name, url, location, category } = updateData;
      const fields = [];
      const values = [];
      
      if (name) {
        fields.push('name = ?');
        values.push(name);
      }
      
      if (url) {
        fields.push('url = ?');
        values.push(url);
      }
      
      if (location) {
        fields.push('location = ?');
        values.push(location);
      }
      
      if (category) {
        fields.push('category = ?');
        values.push(category);
      }
      
      if (fields.length === 0) {
        throw new Error('No hay campos para actualizar');
      }
      
      values.push(id);
      
      await pool.execute(
        `UPDATE radio_stations SET ${fields.join(', ')} WHERE id = ?`,
        values
      );
      
      return await this.findById(id);
    } catch (error) {
      throw error;
    }
  }
  
  // Eliminar estación
  static async delete(id) {
    try {
      const [result] = await pool.execute(
        'DELETE FROM radio_stations WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }
  
  // Obtener ubicaciones únicas
  static async getLocations() {
    try {
      const [locations] = await pool.execute(
        'SELECT DISTINCT location FROM radio_stations ORDER BY location'
      );
      
      return locations.map(row => row.location);
    } catch (error) {
      throw error;
    }
  }
  
  // Obtener categorías únicas
  static async getCategories() {
    try {
      const [categories] = await pool.execute(
        'SELECT DISTINCT category FROM radio_stations ORDER BY category'
      );
      
      return categories.map(row => row.category);
    } catch (error) {
      throw error;
    }
  }
  
  // Obtener estadísticas
  static async getStats() {
    try {
      const [stats] = await pool.execute(`
        SELECT 
          COUNT(*) as total_stations,
          COUNT(DISTINCT location) as total_locations,
          COUNT(DISTINCT category) as total_categories
        FROM radio_stations
      `);
      
      return stats[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = RadioStation;

