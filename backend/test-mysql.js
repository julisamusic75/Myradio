const mysql = require('mysql2/promise');

async function testMySQL() {
  try {
    console.log('🔍 Intentando conectar a MySQL...');
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      port: 3306
    });
    
    console.log('✅ Conexión a MySQL exitosa!');
    
    // Verificar si la base de datos existe
    const [databases] = await connection.execute('SHOW DATABASES');
    console.log('📊 Bases de datos disponibles:');
    databases.forEach(db => console.log(`  - ${db.Database}`));
    
    // Verificar si miradio_db existe
    const miradioExists = databases.some(db => db.Database === 'miradio_db');
    if (miradioExists) {
      console.log('✅ Base de datos miradio_db encontrada');
      
      // Conectar a miradio_db
      await connection.execute('USE miradio_db');
      const [tables] = await connection.execute('SHOW TABLES');
      console.log('📋 Tablas en miradio_db:');
      tables.forEach(table => console.log(`  - ${Object.values(table)[0]}`));
    } else {
      console.log('❌ Base de datos miradio_db no encontrada');
    }
    
    await connection.end();
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
    console.error('🔧 Código de error:', error.code);
  }
}

testMySQL();


