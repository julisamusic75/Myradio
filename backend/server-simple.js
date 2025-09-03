const express = require('express');
const cors = require('cors');
const { pool, testConnection } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: [
    'http://localhost:19006', 
    'http://localhost:8081', 
    'http://localhost:8082',
    'http://192.168.0.218:8081',
    'http://192.168.0.218:8082'
  ],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Middleware de logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Ruta de salud del servidor
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Servidor funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: 'development'
  });
});

// ===== RUTAS DE LA API =====

// Obtener todas las estaciones de radio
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
    console.error('Error al obtener estaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

// Obtener estaciones por categoría
app.get('/api/stations/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const [rows] = await pool.execute(`
      SELECT rs.*, u.username as created_by_name 
      FROM radio_stations rs 
      LEFT JOIN users u ON rs.created_by = u.id 
      WHERE rs.category = ? 
      ORDER BY rs.created_at DESC
    `, [category]);
    
    res.json({
      success: true,
      data: rows,
      count: rows.length,
      category: category
    });
  } catch (error) {
    console.error('Error al obtener estaciones por categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

// Obtener categorías disponibles
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT DISTINCT category, COUNT(*) as count 
      FROM radio_stations 
      GROUP BY category 
      ORDER BY category
    `);
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

// Agregar nueva estación
app.post('/api/stations', async (req, res) => {
  try {
    const { name, url, location, category, created_by = 1 } = req.body;
    
    if (!name || !url || !location || !category) {
      return res.status(400).json({
        success: false,
        message: 'Faltan campos requeridos: name, url, location, category'
      });
    }
    
    const [result] = await pool.execute(`
      INSERT INTO radio_stations (name, url, location, category, created_by) 
      VALUES (?, ?, ?, ?, ?)
    `, [name, url, location, category, created_by]);
    
    // Obtener la estación creada
    const [newStation] = await pool.execute(`
      SELECT rs.*, u.username as created_by_name 
      FROM radio_stations rs 
      LEFT JOIN users u ON rs.created_by = u.id 
      WHERE rs.id = ?
    `, [result.insertId]);
    
    res.status(201).json({
      success: true,
      message: 'Estación creada exitosamente',
      data: newStation[0]
    });
  } catch (error) {
    console.error('Error al crear estación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

// Eliminar estación
app.delete('/api/stations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.execute('DELETE FROM radio_stations WHERE id = ?', [id]);
    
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
      error: error.message
    });
  }
});

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API de MIRadio - Backend funcionando',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      stations: '/api/stations',
      categories: '/api/categories',
      stationsByCategory: '/api/stations/category/:category'
    }
  });
});

// Middleware para rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

// Iniciar servidor
app.listen(PORT, async () => {
  console.log('🚀 Servidor iniciado exitosamente!');
  console.log(`📡 Puerto: ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`📋 API Docs: http://localhost:${PORT}/api/health`);
  
  // Probar conexión a la base de datos
  console.log('\n🔍 Probando conexión a la base de datos...');
  const dbConnected = await testConnection();
  
  if (dbConnected) {
    console.log('✅ Backend listo para recibir peticiones');
    console.log('📊 Base de datos MySQL conectada');
  } else {
    console.log('⚠️  Backend iniciado pero sin conexión a base de datos');
  }
});
