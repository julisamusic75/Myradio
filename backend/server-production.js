const express = require('express');
const cors = require('cors');
const { pool, testConnection } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';

// CORS Configuration based on environment
const corsOrigins = NODE_ENV === 'production' 
  ? [
      process.env.FRONTEND_URL || 'https://yourdomain.com',
      'https://www.yourdomain.com'
    ]
  : [
      'http://localhost:19006', 
      'http://localhost:8081', 
      'http://localhost:8082',
      'http://192.168.0.218:8081',
      'http://192.168.0.218:8082'
    ];

// Middleware
app.use(cors({
  origin: corsOrigins,
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'MIRadio API is running',
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Root endpoint with API documentation
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'MIRadio API - Backend funcionando',
    version: '1.0.0',
    environment: NODE_ENV,
    endpoints: {
      health: '/api/health',
      stations: '/api/stations',
      categories: '/api/categories'
    },
    documentation: {
      'GET /api/stations': 'Obtener todas las estaciones',
      'POST /api/stations': 'Crear nueva estación',
      'PUT /api/stations/:id': 'Actualizar estación',
      'DELETE /api/stations/:id': 'Eliminar estación'
    }
  });
});

// API Routes
app.get('/api/stations', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT rs.*, u.username as created_by_name 
      FROM radio_stations rs 
      LEFT JOIN users u ON rs.created_by = u.id 
      ORDER BY rs.created_at DESC
    `);
    
    res.json({
      success: true,
      data: rows,
      count: rows.length
    });
  } catch (error) {
    console.error('Error fetching stations:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: NODE_ENV === 'development' ? error.message : 'Error interno'
    });
  }
});

app.post('/api/stations', async (req, res) => {
  try {
    const { name, url, location, category, created_by } = req.body;
    
    if (!name || !url || !location || !category) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos requeridos: name, url, location, category'
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO radio_stations (name, url, location, category, created_by) VALUES (?, ?, ?, ?, ?)`,
      [name, url, location, category, created_by || 1]
    );

    res.json({
      success: true,
      message: 'Estación creada exitosamente',
      data: {
        id: result.insertId,
        name,
        url,
        location,
        category
      }
    });
  } catch (error) {
    console.error('Error al crear estación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: NODE_ENV === 'development' ? error.message : 'Error interno'
    });
  }
});

app.put('/api/stations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, url, location, category } = req.body;
    
    if (!name || !url || !location || !category) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos requeridos: name, url, location, category'
      });
    }

    const [result] = await pool.execute(
      `UPDATE radio_stations SET name = ?, url = ?, location = ?, category = ?, updated_at = NOW() WHERE id = ?`,
      [name, url, location, category, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Estación no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Estación actualizada exitosamente'
    });
  } catch (error) {
    console.error('Error al actualizar estación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: NODE_ENV === 'development' ? error.message : 'Error interno'
    });
  }
});

app.delete('/api/stations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.execute(
      `DELETE FROM radio_stations WHERE id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Estación no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Estación eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar estación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: NODE_ENV === 'development' ? error.message : 'Error interno'
    });
  }
});

// Get categories endpoint
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT DISTINCT category 
      FROM radio_stations 
      WHERE category IS NOT NULL 
      ORDER BY category
    `);
    
    const categories = rows.map(row => row.category);
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: NODE_ENV === 'development' ? error.message : 'Error interno'
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: NODE_ENV === 'development' ? err.message : 'Error interno'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint no encontrado',
    path: req.originalUrl
  });
});

// Start server
const startServer = async () => {
  try {
    console.log('🚀 Iniciando servidor MIRadio...');
    console.log(`📡 Puerto: ${PORT}`);
    console.log(`🌐 Entorno: ${NODE_ENV}`);
    console.log(`🔗 URL: http://localhost:${PORT}`);
    console.log(`📋 API Docs: http://localhost:${PORT}/api/health`);
    
    if (NODE_ENV === 'production') {
      console.log('🔒 Modo producción activado');
      console.log(`🌍 CORS Origins: ${corsOrigins.join(', ')}`);
    }
    
    console.log('🔍 Probando conexión a la base de datos...');
    const dbConnected = await testConnection();
    
    if (dbConnected) {
      console.log('✅ Backend listo para recibir peticiones');
      console.log('📊 Base de datos MySQL conectada');
    } else {
      console.log('⚠️ Backend iniciado pero sin conexión a base de datos');
    }
    
    app.listen(PORT, () => {
      console.log(`🎵 MIRadio API ejecutándose en puerto ${PORT}`);
    });
    
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
};

startServer();


