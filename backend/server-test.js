const express = require('express');
const cors = require('cors');
const { pool, testConnection } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: 'http://localhost:19006',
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

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API de MIRadio - Backend funcionando',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      stations: '/api/stations',
      categories: '/api/categories'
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


