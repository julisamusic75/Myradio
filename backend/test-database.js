const { testConnection, pool } = require('./config/database');

async function testDatabase() {
  console.log('🔍 Probando conexión a la base de datos...\n');
  
  // Probar conexión básica
  const connected = await testConnection();
  
  if (!connected) {
    console.log('❌ No se pudo conectar a la base de datos');
    process.exit(1);
  }
  
  try {
    // Probar consultas a las tablas
    console.log('\n📋 Verificando tablas...');
    
    // Verificar tabla users
    const [users] = await pool.execute('SELECT COUNT(*) as count FROM users');
    console.log(`👥 Usuarios en la base de datos: ${users[0].count}`);
    
    // Verificar tabla radio_stations
    const [stations] = await pool.execute('SELECT COUNT(*) as count FROM radio_stations');
    console.log(`📻 Estaciones de radio: ${stations[0].count}`);
    
    // Mostrar algunas estaciones
    const [sampleStations] = await pool.execute('SELECT name, location, category FROM radio_stations LIMIT 3');
    console.log('\n📻 Estaciones de ejemplo:');
    sampleStations.forEach(station => {
      console.log(`  - ${station.name} (${station.location}) - ${station.category}`);
    });
    
    console.log('\n✅ Base de datos funcionando correctamente!');
    
  } catch (error) {
    console.error('❌ Error al consultar la base de datos:', error.message);
  } finally {
    await pool.end();
    console.log('\n🔌 Conexión cerrada');
  }
}

// Ejecutar prueba
testDatabase().catch(console.error);


