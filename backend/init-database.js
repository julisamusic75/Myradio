const bcrypt = require('bcrypt');
const { pool, testConnection } = require('./config/database');

async function initializeDatabase() {
  try {
    console.log('🚀 Inicializando base de datos MIRadio...');
    
    // Test database connection
    const connected = await testConnection();
    if (!connected) {
      console.error('❌ No se pudo conectar a la base de datos');
      return;
    }

    // Create tables
    console.log('📋 Creando tablas...');
    
    // Create users table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'user') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create radio_stations table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS radio_stations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        url TEXT NOT NULL,
        location VARCHAR(50) NOT NULL,
        category VARCHAR(50) NOT NULL,
        created_by INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    console.log('✅ Tablas creadas exitosamente');

    // Hash passwords
    console.log('🔐 Generando hashes de contraseñas...');
    const julioPassword = await bcrypt.hash('j1975p0608', 10);
    const adminPassword = await bcrypt.hash('admin123', 10);

    // Insert default users
    console.log('👥 Insertando usuarios por defecto...');
    
    const users = [
      { username: 'Juliopiano', password: julioPassword, role: 'admin' },
      { username: 'Julisamusic', password: julioPassword, role: 'user' },
      { username: 'admin', password: adminPassword, role: 'admin' }
    ];

    for (const user of users) {
      try {
        await pool.execute(
          'INSERT IGNORE INTO users (username, password, role) VALUES (?, ?, ?)',
          [user.username, user.password, user.role]
        );
        console.log(`✅ Usuario ${user.username} creado/verificado`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`ℹ️ Usuario ${user.username} ya existe`);
        } else {
          console.error(`❌ Error creando usuario ${user.username}:`, error.message);
        }
      }
    }

    // Insert sample radio stations
    console.log('📻 Insertando estaciones de radio de ejemplo...');
    
    const stations = [
      {
        name: 'Radio Nacional España',
        url: 'https://radio.rtveradio.cires21.com/radio/stream/rtve/1',
        location: 'Spain',
        category: 'News'
      },
      {
        name: 'BBC Radio 1',
        url: 'https://stream.live.vc.bbcmedia.co.uk/bbc_radio_one',
        location: 'UK',
        category: 'Pop'
      },
      {
        name: 'Radio France Inter',
        url: 'https://icecast.radiofrance.fr/franceinter-midfi.mp3',
        location: 'France',
        category: 'Talk'
      },
      {
        name: 'Radio Sawa',
        url: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
        location: 'Middle East',
        category: 'Arabic'
      },
      {
        name: 'Radio Disney',
        url: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
        location: 'USA',
        category: 'Kids'
      }
    ];

    for (const station of stations) {
      try {
        await pool.execute(
          'INSERT IGNORE INTO radio_stations (name, url, location, category, created_by) VALUES (?, ?, ?, ?, ?)',
          [station.name, station.url, station.location, station.category, 1]
        );
        console.log(`✅ Estación ${station.name} creada/verificada`);
      } catch (error) {
        console.error(`❌ Error creando estación ${station.name}:`, error.message);
      }
    }

    // Create indexes
    console.log('📊 Creando índices...');
    await pool.execute('CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)');
    await pool.execute('CREATE INDEX IF NOT EXISTS idx_radio_stations_location ON radio_stations(location)');
    await pool.execute('CREATE INDEX IF NOT EXISTS idx_radio_stations_category ON radio_stations(category)');
    await pool.execute('CREATE INDEX IF NOT EXISTS idx_radio_stations_created_by ON radio_stations(created_by)');

    console.log('✅ Base de datos inicializada exitosamente!');
    console.log('\n📋 Usuarios disponibles:');
    console.log('• Juliopiano / j1975p0608 (admin)');
    console.log('• Julisamusic / j1975p0608 (user)');
    console.log('• admin / admin123 (admin)');

  } catch (error) {
    console.error('❌ Error inicializando base de datos:', error);
  } finally {
    await pool.end();
  }
}

// Run initialization
initializeDatabase();

