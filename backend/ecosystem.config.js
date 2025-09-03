module.exports = {
  apps: [{
    name: 'miradio-api',
    script: 'server-production.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'development',
      PORT: 3001
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3001,
      DB_HOST: 'localhost',
      DB_USER: 'miradio_user',
      DB_PASSWORD: 'your_secure_password',
      DB_NAME: 'miradio_db',
      DB_PORT: 3306,
      FRONTEND_URL: 'https://yourdomain.com'
    }
  }]
};


