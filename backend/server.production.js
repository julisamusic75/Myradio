const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const path = require('path');

// Usar configuración de producción
const { pool, testConnection } = require('./config/database.production');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: [
    'https://tu-app.railway.app', // Tu dominio de Railway
    'http://localhost:19006', 
    'http://localhost:8081',
    'http://localhost:8082'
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
    environment: 'production'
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

// Crear nueva estación de radio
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
      `INSERT INTO radio_stations (name, url, location, category, created_by) 
       VALUES (?, ?, ?, ?, ?)`,
      [name, url, location, category, created_by || 1]
    );
    
    res.json({
      success: true,
      message: 'Estación creada exitosamente',
      data: { id: result.insertId, name, url, location, category }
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

// Actualizar estación de radio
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
      `UPDATE radio_stations 
       SET name = ?, url = ?, location = ?, category = ?, updated_at = NOW()
       WHERE id = ?`,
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
      error: error.message
    });
  }
});

// Eliminar estación de radio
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

// --- AUTHENTICATION ENDPOINTS ---

// Registro de usuario
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password, role = 'user' } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username y password son requeridos'
      });
    }
    
    if (username.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Username debe tener al menos 3 caracteres'
      });
    }
    
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password debe tener al menos 6 caracteres'
      });
    }
    
    // Verificar si el usuario ya existe
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );
    
    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'El usuario ya existe'
      });
    }
    
    // Encriptar contraseña
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Crear usuario
    const [result] = await pool.execute(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, hashedPassword, role]
    );
    
    res.json({
      success: true,
      message: 'Usuario creado exitosamente',
      data: {
        id: result.insertId,
        username,
        role
      }
    });
    
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

// Login de usuario
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username y password son requeridos'
      });
    }
    
    // Buscar usuario
    const [users] = await pool.execute(
      'SELECT id, username, password, role FROM users WHERE username = ?',
      [username]
    );
    
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }
    
    const user = users[0];
    
    // Verificar contraseña
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }
    
    // Retornar datos del usuario (sin contraseña)
    res.json({
      success: true,
      message: 'Login exitoso',
      data: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
    
  } catch (error) {
    console.error('Error al hacer login:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

// Obtener todos los usuarios (solo para admin)
app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT id, username, role, created_at 
      FROM users 
      ORDER BY created_at DESC
    `);
    
    res.json({
      success: true,
      data: rows,
      count: rows.length
    });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

// Actualizar usuario (solo para admin)
app.put('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { username, role } = req.body;
    
    if (!username || !role) {
      return res.status(400).json({
        success: false,
        message: 'Username y role son requeridos'
      });
    }
    
    if (!['admin', 'user'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role debe ser admin o user'
      });
    }
    
    // Verificar si el username ya existe en otro usuario
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE username = ? AND id != ?',
      [username, id]
    );
    
    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'El username ya existe'
      });
    }
    
    const [result] = await pool.execute(
      'UPDATE users SET username = ?, role = ?, updated_at = NOW() WHERE id = ?',
      [username, role, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
    
    res.json({
      success: true,
      message: 'Usuario actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

// Eliminar usuario (solo para admin)
app.delete('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar si el usuario existe
    const [users] = await pool.execute(
      'SELECT id, username FROM users WHERE id = ?',
      [id]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
    
    const user = users[0];
    
    // Verificar si es el último admin
    const [adminCount] = await pool.execute(
      'SELECT COUNT(*) as count FROM users WHERE role = "admin"'
    );
    
    if (user.role === 'admin' && adminCount[0].count <= 1) {
      return res.status(400).json({
        success: false,
        message: 'No se puede eliminar el último administrador'
      });
    }
    
    // Eliminar el usuario
    const [result] = await pool.execute(
      'DELETE FROM users WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
    
    res.json({
      success: true,
      message: `Usuario ${user.username} eliminado exitosamente`
    });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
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
    message: 'API de MIRadio - Backend funcionando (Producción)',
    version: '1.0.0',
    environment: 'production',
    endpoints: {
      health: '/api/health',
      stations: {
        get: 'GET /api/stations',
        create: 'POST /api/stations',
        update: 'PUT /api/stations/:id',
        delete: 'DELETE /api/stations/:id'
      },
      categories: '/api/categories',
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login'
      },
      users: {
        get: 'GET /api/users',
        update: 'PUT /api/users/:id',
        delete: 'DELETE /api/users/:id'
      }
    }
  });
});

// Middleware para rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

// Iniciar servidor
app.listen(PORT, async () => {
  console.log('🚀 Servidor de producción iniciado exitosamente!');
  console.log(`📡 Puerto: ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`📋 API Docs: http://localhost:${PORT}/api/health`);
  
  // Probar conexión a la base de datos
  console.log('\n🔍 Probando conexión a la base de datos...');
  const dbConnected = await testConnection();
  
  if (dbConnected) {
    console.log('✅ Backend de producción listo para recibir peticiones');
    console.log('📊 Base de datos MySQL conectada');
  } else {
    console.log('⚠️  Backend iniciado pero sin conexión a base de datos');
  }
});
