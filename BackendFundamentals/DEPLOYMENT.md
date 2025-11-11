# Deployment Guide

How to deploy your backend to the world so others can use it.

---

## Deployment Platforms Comparison

| Platform | Cost | Complexity | Best For |
|----------|------|-----------|----------|
| Heroku | $7-25/mo | ⭐ Easy | Startups, small projects |
| DigitalOcean | $5-15/mo | ⭐⭐ Medium | Full control, learning |
| AWS | Pay as you go | ⭐⭐⭐ Hard | Enterprise, scalability |
| Google Cloud | Pay as you go | ⭐⭐⭐ Hard | Enterprise, big data |
| Render | Free-$25/mo | ⭐ Easy | Simple apps, free tier |
| Railway | $5/mo | ⭐ Easy | Modern developer experience |

---

## Heroku Deployment (Easiest)

### Prerequisites
- Backend code ready
- `package.json` with start script
- Git repository

### Steps

**1. Install Heroku CLI**
```powershell
# Download from https://devcenter.heroku.com/articles/heroku-cli
heroku --version  # Verify installation
```

**2. Log in**
```powershell
heroku login
```

**3. Create app**
```powershell
heroku create my-app-name
```

**4. Set environment variables**
```powershell
heroku config:set JWT_SECRET=your_secret_key
heroku config:set DATABASE_URL=your_db_url
```

**5. Deploy**
```powershell
git push heroku main
```

**6. Check logs**
```powershell
heroku logs --tail
```

**7. Access your API**
```
https://my-app-name.herokuapp.com/api/...
```

---

## DigitalOcean Deployment

### Prerequisites
- DigitalOcean account ($5 credit included)
- SSH knowledge
- Domain name (optional)

### Steps

**1. Create Droplet (virtual machine)**
- Choose: $5/mo, Ubuntu 20.04
- Add SSH key for security

**2. SSH into droplet**
```powershell
ssh root@your_droplet_ip
```

**3. Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs npm
```

**4. Clone your repository**
```bash
cd /home
git clone https://github.com/yourname/yourrepo.git
cd yourrepo
```

**5. Install dependencies**
```bash
npm install --production
```

**6. Install PM2 (process manager)**
```bash
sudo npm install -g pm2
```

**7. Start your app with PM2**
```bash
pm2 start index.js --name "shms-api"
pm2 startup
pm2 save
```

**8. Install and configure Nginx (reverse proxy)**
```bash
sudo apt-get install -y nginx
sudo nano /etc/nginx/sites-available/default
```

Add:
```nginx
server {
    listen 80;
    server_name your_domain.com;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Restart Nginx:
```bash
sudo systemctl restart nginx
```

**9. Enable HTTPS (SSL)**
```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your_domain.com
```

---

## Docker Deployment

### Create `Dockerfile`

```dockerfile
# Use official Node.js image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy application code
COPY . .

# Expose port
EXPOSE 5000

# Start app
CMD ["npm", "start"]
```

### Build and run locally

```powershell
# Build image
docker build -t my-app .

# Run container
docker run -p 5000:5000 my-app
```

### Push to Docker Hub and deploy to cloud

```powershell
# Log in to Docker Hub
docker login

# Tag image
docker tag my-app yourname/my-app:latest

# Push
docker push yourname/my-app:latest
```

Then deploy on any cloud that supports Docker.

---

## Monitoring & Maintenance

### Health checks

```javascript
// Add health endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});
```

Monitor with:
- Uptime Robot (free)
- DataDog
- New Relic

### Logging

```javascript
const fs = require('fs');

function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  console.log(logMessage);
  fs.appendFileSync('app.log', logMessage); // Write to file
}

log('Server started');
```

View logs with:
- Heroku: `heroku logs --tail`
- DigitalOcean: `pm2 logs`
- Docker: `docker logs container_id`

### Database backups

```bash
# PostgreSQL backup
pg_dump -U user dbname > backup.sql

# Restore
psql -U user dbname < backup.sql
```

Automate with cron jobs or use managed database services.

---

## Common Issues & Solutions

**502 Bad Gateway**
- Your backend is down or not responding
- Check logs: `heroku logs --tail`

**Connection refused**
- Environment variables not set
- Database not running
- Port mismatch

**Slow requests**
- Database queries not optimized
- Add caching
- Check logs for bottlenecks

**Out of memory**
- Too much data in memory
- Memory leak (restart app periodically)
- Scale up

---

## Security Checklist

- [ ] Use HTTPS (not HTTP)
- [ ] Environment variables set (secrets not in code)
- [ ] Database password protected
- [ ] CORS configured properly
- [ ] Rate limiting enabled
- [ ] Input validation on backend
- [ ] No debug info in responses
- [ ] Logs don't contain passwords
- [ ] Regular backups tested
- [ ] Monitoring/alerting active

---

## Cost Optimization

- Use free tier while developing (Heroku free tier discontinued, try Render or Railway)
- Use managed databases (cheaper than managing your own)
- Cache aggressively
- Use CDN for static files
- Auto-scale based on demand
- Monitor and alert on unusual usage

---

Ready to deploy? Pick a platform and follow the steps above! 🚀
