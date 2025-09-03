# 🚀 Deploy en Railway - MIRadio

## 📋 Pasos para Deploy

### 1. **Preparar el Repositorio**
- ✅ Subir todo el código a GitHub
- ✅ Asegurarse de que el repositorio sea público o que Railway tenga acceso

### 2. **Configurar Railway**

#### A. Crear Proyecto
1. Ir a [Railway.app](https://railway.app)
2. Hacer clic en "New Project"
3. Seleccionar "Deploy from GitHub repo"
4. Elegir tu repositorio MIRadio

#### B. Configurar Base de Datos MySQL
1. En tu proyecto de Railway, hacer clic en "New"
2. Seleccionar "Database" → "MySQL"
3. Railway creará automáticamente una base de datos MySQL
4. Anotar las credenciales que aparecen

#### C. Configurar Variables de Entorno
En la sección "Variables" de tu proyecto, agregar:

```env
NODE_ENV=production
DB_HOST=tu-mysql-host-de-railway
DB_USER=tu-usuario-mysql
DB_PASSWORD=tu-password-mysql
DB_NAME=railway
DB_PORT=3306
JWT_SECRET=tu-jwt-secret-muy-seguro-aqui
```

#### D. Configurar CORS
Actualizar la variable `CORS_ORIGIN` con tu dominio de Railway:
```env
CORS_ORIGIN=https://tu-app.railway.app
```

### 3. **Inicializar la Base de Datos**

Una vez que el deploy esté funcionando:

1. **Conectar a la base de datos MySQL de Railway**
2. **Ejecutar el script de inicialización**:
   ```sql
   -- Crear tablas
   CREATE TABLE IF NOT EXISTS users (
       id INT AUTO_INCREMENT PRIMARY KEY,
       username VARCHAR(50) UNIQUE NOT NULL,
       password VARCHAR(255) NOT NULL,
       role ENUM('admin', 'user') DEFAULT 'user',
       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
   );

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
   );

   -- Insertar usuarios por defecto
   INSERT IGNORE INTO users (username, password, role) VALUES 
   ('Juliopiano', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
   ('Julisamusic', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user'),
   ('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
   ```

### 4. **Configurar el Frontend**

Actualizar la URL de la API en `app/index.tsx`:

```typescript
const API_BASE_URL = Platform.OS === 'web' 
  ? 'https://tu-backend.railway.app' 
  : 'https://tu-backend.railway.app';
```

### 5. **Deploy del Frontend**

Para el frontend, puedes usar **Vercel**:

1. Ir a [Vercel.com](https://vercel.com)
2. Conectar tu repositorio GitHub
3. Configurar el build:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

## 🔧 **Comandos Útiles**

### Verificar Deploy
```bash
# Verificar que el backend esté funcionando
curl https://tu-backend.railway.app/api/health

# Verificar usuarios
curl https://tu-backend.railway.app/api/users
```

### Logs de Railway
```bash
# Ver logs en tiempo real
railway logs
```

## 🎯 **URLs Finales**

- **Backend API**: `https://tu-backend.railway.app`
- **Frontend Web**: `https://tu-frontend.vercel.app`
- **Base de Datos**: MySQL gestionada por Railway

## 🔐 **Credenciales por Defecto**

- **Juliopiano** / j1975p0608 (admin)
- **Julisamusic** / j1975p0608 (user)  
- **admin** / admin123 (admin)

## 🆘 **Solución de Problemas**

### Error de CORS
- Verificar que `CORS_ORIGIN` esté configurado correctamente
- Asegurarse de que la URL del frontend esté en la lista de orígenes permitidos

### Error de Base de Datos
- Verificar que las variables de entorno estén configuradas
- Comprobar que la base de datos MySQL esté funcionando
- Revisar los logs de Railway para errores de conexión

### Error de Deploy
- Verificar que el comando de inicio sea correcto
- Comprobar que todas las dependencias estén en package.json
- Revisar los logs de build en Railway

## 📞 **Soporte**

Si tienes problemas:
1. Revisar los logs de Railway
2. Verificar las variables de entorno
3. Comprobar la conectividad de la base de datos
4. Contactar soporte de Railway si es necesario
