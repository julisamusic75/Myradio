# MIRadio - Aplicación de Radio Streaming para Expo

Una aplicación móvil completa de radio streaming construida con React Native y Expo, que permite a los usuarios escuchar estaciones de radio en línea con un sistema de autenticación y gestión de estaciones.

## 🚀 Características

- **Sistema de Autenticación**: Registro e inicio de sesión de usuarios
- **Roles de Usuario**: Administradores y usuarios con permisos diferenciados
- **Gestión de Estaciones**: Los administradores pueden agregar, editar y eliminar estaciones
- **Reproductor de Audio**: Controles de reproducción/pausa y control de volumen
- **Filtros Inteligentes**: Búsqueda por ubicación geográfica y categoría musical
- **Base de Datos Local**: SQLite para almacenamiento persistente
- **Almacenamiento Seguro**: SecureStore para credenciales de usuario
- **Interfaz Moderna**: Diseño oscuro inspirado en Spotify con tema responsive

## 🛠️ Tecnologías Utilizadas

- **React Native** 0.76.3
- **Expo** 52.0.0
- **TypeScript** 5.3.0
- **Expo AV** para reproducción de audio
- **Expo SQLite** para base de datos local
- **Expo SecureStore** para almacenamiento seguro
- **Expo Router** para navegación
- **Expo Vector Icons** para iconografía

## 📱 Plataformas Soportadas

- ✅ iOS
- ✅ Android
- ✅ Web (con Expo)

## 🚀 Instalación y Configuración

### Prerrequisitos

- Node.js (versión 18 o superior)
- npm o yarn
- Expo CLI (`npm install -g @expo/cli`)
- Expo Go app en tu dispositivo móvil (para desarrollo)

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <tu-repositorio>
   cd MIRadio
   ```

2. **Instalar dependencias**
   ```bash
   ynpm install
   ```

3. **Iniciar la aplicación**
   ```bash
   npm start
   ```

4. **Ejecutar en dispositivo**
   - Escanea el código QR con Expo Go (iOS/Android)
   - Presiona `i` para iOS Simulator
   - Presiona `a` para Android Emulator

## 🎵 Uso de la Aplicación

### Primer Usuario
- Al registrar el primer usuario, automáticamente se convierte en administrador
- Los usuarios posteriores tendrán rol de usuario normal

### Funciones de Administrador
- ✅ Agregar nuevas estaciones de radio
- ✅ Editar estaciones existentes
- ✅ Eliminar estaciones
- ✅ Resetear todos los datos
- ✅ Acceso completo a todas las funcionalidades

### Funciones de Usuario
- ✅ Reproducir estaciones de radio
- ✅ Filtrar por ubicación y categoría
- ✅ Control de volumen y reproducción

## 🗄️ Estructura de la Base de Datos

### Tabla: users
- `username` (TEXT, PRIMARY KEY)
- `password` (TEXT)
- `role` (TEXT: 'admin' | 'user')

### Tabla: stations
- `id` (TEXT, PRIMARY KEY)
- `name` (TEXT)
- `url` (TEXT)
- `location` (TEXT)
- `category` (TEXT)

## 🎨 Características de Diseño

- **Tema Oscuro**: Paleta de colores inspirada en Spotify
- **Responsive**: Adaptable a diferentes tamaños de pantalla
- **Accesible**: Navegación por gestos y controles táctiles
- **Iconografía**: Iconos intuitivos de Ionicons
- **Animaciones**: Transiciones suaves entre estados

## 🔧 Scripts Disponibles

```json
{
  "start": "expo start",
  "android": "expo start --android",
  "ios": "expo start --ios",
  "web": "expo start --web",
  "build": "expo build",
  "preview": "expo preview"
}
```

## 📁 Estructura del Proyecto

```
MIRadio/
├── app/
│   ├── _layout.tsx          # Layout principal con navegación
│   ├── index.tsx            # Pantalla principal de la aplicación
│   └── styles.ts            # Estilos de React Native
├── assets/                  # Iconos, splash screens y recursos
├── app.json                 # Configuración de Expo
├── babel.config.js          # Configuración de Babel
├── metro.config.js          # Configuración de Metro bundler
├── package.json             # Dependencias y scripts
├── tsconfig.json            # Configuración de TypeScript
└── README.md               # Este archivo
```

## 🔒 Seguridad

- **Almacenamiento Seguro**: Las credenciales se almacenan en SecureStore
- **Base de Datos Local**: SQLite para datos de usuario y estaciones
- **Validación de Roles**: Acceso controlado basado en permisos de usuario

## 🚧 Limitaciones Actuales

- Las contraseñas se almacenan en texto plano (mejora futura: hashing)
- No hay validación robusta de URLs de streaming
- No hay sistema de recuperación de contraseñas
- No hay sincronización en la nube

## 🚀 Próximas Mejoras

- [ ] Implementar hashing de contraseñas
- [ ] Agregar validación de URLs de streaming
- [ ] Sistema de recuperación de contraseñas
- [ ] Sincronización en la nube
- [ ] Notificaciones push
- [ ] Modo offline con cache
- [ ] Temas personalizables
- [ ] Historial de reproducción

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia Apache 2.0 - ver el archivo [LICENSE](LICENSE) para más detalles.

## 📞 Soporte

Si tienes alguna pregunta o problema:

- Abre un issue en GitHub
- Contacta al equipo de desarrollo
- Consulta la documentación de Expo

---

**Desarrollado con ❤️ usando React Native y Expo**
# Myradio
# Myradio
# Miradio2
