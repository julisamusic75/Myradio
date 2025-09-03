# MIRadio Backend

Backend API para la aplicación MIRadio construido con Node.js, Express y MySQL.

## 🚀 Características

- **Autenticación JWT** - Sistema de login/registro seguro
- **Gestión de usuarios** - Roles de admin y usuario
- **CRUD de estaciones** - Crear, leer, actualizar y eliminar estaciones de radio
- **Filtros avanzados** - Por ubicación, categoría y búsqueda
- **Base de datos MySQL** - Almacenamiento persistente
- **API REST** - Endpoints bien documentados
- **CORS configurado** - Para integración con frontend

## 📋 Requisitos

- Node.js (v14 o superior)
- MySQL (v5.7 o superior)
- npm o yarn

## 🛠️ Instalación

1. **Clonar e instalar dependencias:**
```bash
cd backend
npm install
```

2. **Configurar variables de entorno:**
```bash
# Copiar el archivo de ejemplo
cp config.env .env

# Editar las variables según tu configuración
```

3. **Configurar MySQL:**
- Crear una base de datos MySQL
- Actualizar las variables de entorno en `.env`

4. **Iniciar el servidor:**
```bash
# Desarrollo (con nodemon)
npm run dev

# Producción
npm start
```

## 🔧 Configuración

### Variables de entorno (.env)

```env
# Base de datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=miradio_db
DB_PORT=3306

# Servidor
PORT=3001
NODE_ENV=development

# JWT
JWT_SECRET=tu_jwt_secret_muy_seguro

# CORS
CORS_ORIGIN=http://localhost:19006
```

## 📡 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Obtener usuario actual
- `POST /api/auth/refresh` - Renovar token

### Estaciones
- `GET /api/stations` - Obtener todas las estaciones
- `GET /api/stations/:id` - Obtener estación específica
- `POST /api/stations` - Crear estación (admin)
- `PUT /api/stations/:id` - Actualizar estación (admin)
- `DELETE /api/stations/:id` - Eliminar estación (admin)
- `GET /api/stations/filters/locations` - Obtener ubicaciones
- `GET /api/stations/filters/categories` - Obtener categorías
- `GET /api/stations/stats` - Obtener estadísticas (admin)

### Sistema
- `GET /api/health` - Estado del servidor
- `GET /` - Información de la API

## 🗄️ Base de datos

### Tablas

#### users
- `id` - ID único
- `username` - Nombre de usuario (único)
- `password` - Contraseña encriptada
- `role` - admin o user
- `created_at` - Fecha de creación
- `updated_at` - Fecha de actualización

#### radio_stations
- `id` - ID único
- `name` - Nombre de la estación
- `url` - URL del stream
- `location` - Ubicación
- `category` - Categoría
- `created_by` - ID del usuario que la creó
- `created_at` - Fecha de creación
- `updated_at` - Fecha de actualización

## 🔐 Autenticación

El sistema usa JWT (JSON Web Tokens) para la autenticación:

1. **Registro/Login** - El usuario se autentica
2. **Token JWT** - Se genera un token válido por 7 días
3. **Headers** - Incluir `Authorization: Bearer <token>` en las peticiones
4. **Middleware** - Verificación automática en rutas protegidas

## 🚦 Ejemplos de uso

### Registrar usuario
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "123456"}'
```

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "123456"}'
```

### Crear estación (con token)
```bash
curl -X POST http://localhost:3001/api/stations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <tu_token>" \
  -d '{
    "name": "Radio Test",
    "url": "https://example.com/stream.mp3",
    "location": "España",
    "category": "Pop"
  }'
```

## 🐛 Debugging

- Los logs se muestran en la consola
- Usar `NODE_ENV=development` para logs detallados
- Verificar conexión a MySQL en el inicio del servidor

## 📝 Notas

- El primer usuario registrado será automáticamente admin
- Las contraseñas se encriptan con bcrypt
- Los tokens JWT expiran en 7 días
- CORS está configurado para el frontend de Expo

