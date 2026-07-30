# Guía de Despliegue - Plataforma Pinolero

## Para Iniciar Ahora (Desarrollo Local)

### Paso 1: Verificar que el servidor esté corriendo
```bash
# El servidor ya está ejecutándose en puerto 8000
# Verifica con:
curl http://localhost:8000
```

### Paso 2: Abrir en navegador
```
http://localhost:8000
```

### Paso 3: Probar cada rol
Use las credenciales demo incluidas en SETUP.md

---

## Despliegue a Producción

### Opción 1: Vercel (Recomendado)

```bash
# 1. Conectar repo a GitHub
git init
git add .
git commit -m "Initial Pinolero Platform"
git push

# 2. Conectar a Vercel
# - Ve a vercel.com
# - Click "New Project"
# - Selecciona tu repo
# - Deploy

# Vercel manejará automáticamente:
# - SSL/HTTPS
# - CDN global
# - Caché automático
# - Monitoreo
```

### Opción 2: Netlify

```bash
# 1. Instalar Netlify CLI
npm install -g netlify-cli

# 2. Deploy
netlify deploy --prod

# 3. Conectar dominio personalizado
# En dashboard de Netlify
```

### Opción 3: Servidor Tradicional (AWS, DigitalOcean, etc.)

```bash
# 1. Subir archivos por FTP/SSH
scp -r ./* user@server.com:/var/www/pinolero/

# 2. Configurar servidor web (Nginx/Apache)
# Ver ejemplos abajo

# 3. Configurar SSL con Let's Encrypt
sudo certbot certonly --webroot -w /var/www/pinolero ...
```

### Opción 4: Docker (Contenedor)

```dockerfile
# Dockerfile
FROM nginx:alpine

# Copiar archivos
COPY . /usr/share/nginx/html/

# Configurar nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponer puerto
EXPOSE 80

# Comando
CMD ["nginx", "-g", "daemon off;"]
```

```bash
# Build y push
docker build -t pinolero:latest .
docker push registry.example.com/pinolero:latest
```

---

## Configuración de Servidor Web

### Nginx
```nginx
server {
  listen 80;
  server_name pinolero.com www.pinolero.com;

  root /var/www/pinolero;
  index index.html;

  # Redirigir HTTP a HTTPS
  return 301 https://$server_name$request_uri;
}

server {
  listen 443 ssl http2;
  server_name pinolero.com www.pinolero.com;

  ssl_certificate /etc/letsencrypt/live/pinolero.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/pinolero.com/privkey.pem;

  root /var/www/pinolero;
  index index.html;

  # Cache estática
  location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
    expires 365d;
    add_header Cache-Control "public, immutable";
  }

  # SPA routing
  location / {
    try_files $uri $uri/ /index.html;
  }

  # Gzip compression
  gzip on;
  gzip_types text/plain text/css text/javascript application/json;
}
```

### Apache
```apache
<VirtualHost *:443>
  ServerName pinolero.com
  DocumentRoot /var/www/pinolero

  SSLEngine on
  SSLCertificateFile /etc/letsencrypt/live/pinolero.com/fullchain.pem
  SSLCertificateKeyFile /etc/letsencrypt/live/pinolero.com/privkey.pem

  <Directory /var/www/pinolero>
    Options -Indexes +FollowSymLinks
    AllowOverride All
    Require all granted

    # SPA routing
    <IfModule mod_rewrite.c>
      RewriteEngine On
      RewriteBase /
      RewriteRule ^index\.html$ - [L]
      RewriteCond %{REQUEST_FILENAME} !-f
      RewriteCond %{REQUEST_FILENAME} !-d
      RewriteRule . /index.html [L]
    </IfModule>
  </Directory>

  # Compresión
  <IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
  </IfModule>

  # Cache
  <IfModule mod_headers.c>
    Header set Cache-Control "public, max-age=31536000, immutable"
  </IfModule>
</VirtualHost>
```

---

## Configuración de Backend (Cuando esté Listo)

### Node.js + Express
```javascript
// server.js
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Rutas API
app.get('/api/destinos', (req, res) => { /* ... */ });
app.post('/api/reservas', (req, res) => { /* ... */ });
// ... más rutas

app.listen(3000, () => console.log('API en puerto 3000'));
```

### Python + Django
```python
# settings.py
INSTALLED_APPS = [
    'rest_framework',
    'corsheaders',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
]

CORS_ALLOWED_ORIGINS = [
    "http://localhost:8000",
    "https://pinolero.com",
]

# urls.py
urlpatterns = [
    path('api/destinos/', views.DestinationList.as_view()),
    path('api/reservas/', views.ReservationList.as_view()),
]
```

---

## Migración de LocalStorage a Backend

### Antes (Demo)
```javascript
// Guardar en localStorage
localStorage.setItem('reservations', JSON.stringify(data));
```

### Después (Producción)
```javascript
// Guardar en backend
await ApiClient.createReservation(data);
```

### Cambios Necesarios
1. Eliminar líneas con `localStorage.setItem`
2. Reemplazar con `await ApiClient.miMetodo(data)`
3. Manejar promesas con `.then()` o `async/await`

---

## Variables de Entorno para Producción

Crear `.env` en raíz del proyecto:

```env
# Servidor API
VITE_API_URL=https://api.pinolero.com

# Claves de pago
STRIPE_PUBLIC_KEY=pk_live_...
PAYPAL_CLIENT_ID=...

# Email
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@pinolero.com
SMTP_PASS=...

# Analytics
GOOGLE_ANALYTICS_ID=UA-...

# Sentry (Error tracking)
SENTRY_DSN=...
```

---

## Checklist Pre-Lanzamiento

### Funcionalidad
- [ ] Todos los roles funcionan
- [ ] Reservas se crean correctamente
- [ ] Pagos procesan
- [ ] Emails se envían
- [ ] Notificaciones llegan

### Performance
- [ ] Tiempo de carga < 3 segundos
- [ ] Lighthouse score > 90
- [ ] Responsivo en mobiles

### Seguridad
- [ ] HTTPS en todos los endpoints
- [ ] CORS configurado
- [ ] Validación server-side
- [ ] Rate limiting activo
- [ ] Tokens JWT válidos

### SEO
- [ ] Meta tags completos
- [ ] Sitemap.xml
- [ ] robots.txt
- [ ] Canonical URLs
- [ ] Structured data

### Escalabilidad
- [ ] CDN configurado
- [ ] Caché estratégico
- [ ] Database indexed
- [ ] Load balancing ready
- [ ] Monitoring activo

---

## Monitoreo en Producción

### Health Check
```bash
# Verificar servidor
curl -I https://pinolero.com

# Verificar API
curl https://pinolero.com/api/status

# Ver logs
tail -f /var/log/nginx/access.log
```

### Alertas Importantes
- Tiempo de respuesta > 2s
- Tasa de error > 1%
- CPU > 80%
- Memoria > 90%
- Espacio disco < 10%

### Herramientas Recomendadas
- **Monitoreo:** New Relic, DataDog, Sentry
- **Logging:** ELK Stack, Sumo Logic
- **Uptime:** UptimeRobot, StatusPage
- **Analytics:** Google Analytics, Mixpanel

---

## Backup y Disaster Recovery

### Backup Automático
```bash
# Diariamente a las 2am
0 2 * * * /scripts/backup-db.sh
0 2 * * * /scripts/backup-files.sh

# Mantener 30 días de backups
find /backups -name "*.tar.gz" -mtime +30 -delete
```

### Plan de Recuperación
1. Restaurar desde backup más reciente
2. Verificar integridad de datos
3. Notificar a usuarios si hay downtime
4. Post-mortem y mejoras

---

## Escalamiento Futuro

### Cuando tengas 10,000 usuarios
- Migrar a multi-región
- Separar frontend/backend
- Implementar caching distribuido (Redis)
- Database replication

### Cuando tengas 100,000 usuarios
- Microservicios
- Message queues (RabbitMQ)
- Elasticsearch para búsqueda
- GraphQL API

### Cuando tengas 1,000,000+ usuarios
- Kubernetes orchestration
- Event sourcing
- CQRS architecture
- Serverless functions

---

## Cost Estimation (Primer Año)

### Opción Vercel
- Hosting: $0-50/mes (según uso)
- Domain: $12/año
- SSL: Incluido
- **Total: ~$600-700/año**

### Opción AWS
- EC2 (t3.medium): ~$30/mes
- RDS (db.t3.small): ~$30/mes
- CDN: ~$5-20/mes
- Domain: $12/año
- **Total: ~$800-1000/año**

### Opción DigitalOcean
- Droplet (2GB): $18/mes
- Database: $15/mes
- CDN: ~$5/mes
- Domain: $12/año
- **Total: ~$480-600/año**

---

## Support y Mantenimiento

### Weekly
- Revisar logs de error
- Monitorear performance

### Monthly
- Actualizar dependencias
- Revisar seguridad
- Optimizar queries

### Quarterly
- User feedback review
- Planning de features
- Security audit
- Capacity planning

---

## Contacto y Soporte

Para problemas:
1. Revisar SETUP.md
2. Consultar documentación
3. Revisar console (F12)
4. Contactar equipo de desarrollo

---

**Plataforma Lista para Producción - v0.1.0 Beta**
**Fecha: 28 de Julio de 2024**
