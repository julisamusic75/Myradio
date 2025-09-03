# 🚀 MIRadio - Guía de Despliegue

## 📋 Requisitos del Servidor

### **Servidor VPS/Cloud (Recomendado)**
- **RAM:** Mínimo 1GB, recomendado 2GB+
- **CPU:** 1 vCPU mínimo
- **Almacenamiento:** 20GB mínimo
- **Sistema Operativo:** Ubuntu 20.04+ o CentOS 8+

### **Servicios Necesarios**
- **Node.js:** Versión 16+ 
- **MySQL/MariaDB:** Versión 8.0+
- **Nginx:** Para proxy reverso (opcional pero recomendado)
- **PM2:** Para gestión de procesos Node.js

## 🔧 Configuración del Servidor

### **1. Instalar Node.js**
```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# CentOS/RHEL
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs
```

### **2. Instalar MySQL**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install mysql-server

# CentOS/RHEL
sudo yum install mysql-server
sudo systemctl start mysqld
sudo systemctl enable mysqld
```

### **3. Instalar PM2 (Gestión de procesos)**
```bash
sudo npm install -g pm2
```

## 📁 Estructura de Archivos en el Servidor

```
/var/www/miradio/
├── backend/
│   ├── server-basic.js
│   ├── config/
│   │   └── database.js
│   ├── package.json
│   └── production.env
├── frontend/
│   ├── app/
│   ├── assets/
│   └── package.json
└── nginx/
    └── miradio.conf
```

## 🗄️ Configuración de Base de Datos

### **1. Crear base de datos**
```sql
CREATE DATABASE miradio_db;
CREATE USER 'miradio_user'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON miradio_db.* TO 'miradio_user'@'localhost';
FLUSH PRIVILEGES;
```

### **2. Importar datos iniciales**
```bash
mysql -u miradio_user -p miradio_db < backend/database/init.sql
```

## ⚙️ Configuración de la Aplicación

### **1. Variables de Entorno**
Editar `backend/production.env`:
```env
NODE_ENV=production
PORT=3001
DB_HOST=localhost
DB_USER=miradio_user
DB_PASSWORD=secure_password
DB_NAME=miradio_db
DB_PORT=3306
```

### **2. CORS Configuration**
Actualizar `backend/server-basic.js` para producción:
```javascript
app.use(cors({
  origin: [
    'https://yourdomain.com',
    'https://www.yourdomain.com'
  ],
  credentials: true
}));
```

## 🌐 Configuración de Nginx (Proxy Reverso)

### **1. Crear configuración Nginx**
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    
    # SSL Configuration
    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;
    
    # Frontend (React Native Web)
    location / {
        root /var/www/miradio/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
    
    # Backend API
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🚀 Proceso de Despliegue

### **1. Subir archivos al servidor**
```bash
# Usando SCP
scp -r ./MIRadio user@your-server:/var/www/

# O usando Git
git clone https://github.com/yourusername/miradio.git /var/www/miradio
```

### **2. Instalar dependencias**
```bash
cd /var/www/miradio/backend
npm install --production

cd /var/www/miradio/frontend
npm install
npm run build
```

### **3. Configurar PM2**
```bash
cd /var/www/miradio/backend
pm2 start server-basic.js --name "miradio-api"
pm2 startup
pm2 save
```

### **4. Configurar Nginx**
```bash
sudo cp nginx/miradio.conf /etc/nginx/sites-available/
sudo ln -s /etc/nginx/sites-available/miradio.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 🔒 Configuración de Seguridad

### **1. Firewall**
```bash
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS
sudo ufw enable
```

### **2. SSL Certificate (Let's Encrypt)**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

## 📱 Configuración del Frontend

### **1. Actualizar URLs de API**
En `app/index.tsx`, cambiar:
```javascript
const API_BASE_URL = Platform.OS === 'web' 
  ? 'https://yourdomain.com' 
  : 'https://yourdomain.com';
```

### **2. Build para producción**
```bash
cd frontend
npm run build
```

## 🔄 Actualizaciones

### **1. Actualizar backend**
```bash
cd /var/www/miradio/backend
git pull
npm install
pm2 restart miradio-api
```

### **2. Actualizar frontend**
```bash
cd /var/www/miradio/frontend
git pull
npm install
npm run build
sudo systemctl reload nginx
```

## 📊 Monitoreo

### **1. Logs de PM2**
```bash
pm2 logs miradio-api
pm2 monit
```

### **2. Logs de Nginx**
```bash
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

## 🆘 Solución de Problemas

### **Problemas Comunes:**
1. **CORS Errors:** Verificar configuración de CORS en backend
2. **Database Connection:** Verificar credenciales y firewall
3. **SSL Issues:** Verificar certificados y configuración Nginx
4. **Port Conflicts:** Verificar que el puerto 3001 esté libre

### **Comandos de Diagnóstico:**
```bash
# Verificar estado de servicios
sudo systemctl status nginx
sudo systemctl status mysql
pm2 status

# Verificar puertos
sudo netstat -tlnp | grep :3001
sudo netstat -tlnp | grep :80
sudo netstat -tlnp | grep :443
```

## 💰 Opciones de Hosting

### **Gratuitas:**
- **Vercel** (Frontend)
- **Railway** (Backend)
- **PlanetScale** (Base de datos)

### **Pagas (Recomendadas):**
- **DigitalOcean** ($5/mes)
- **Linode** ($5/mes)
- **AWS EC2** ($3-10/mes)
- **Google Cloud** ($5-15/mes)

## 📞 Soporte

Si tienes problemas con el despliegue, verifica:
1. ✅ Todos los servicios están ejecutándose
2. ✅ Las variables de entorno están configuradas
3. ✅ Los puertos están abiertos
4. ✅ SSL está configurado correctamente
5. ✅ CORS está configurado para tu dominio


