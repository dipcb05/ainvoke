# AI API Debugger - Setup Guide

This guide will help you set up and run the AI API Debugger application locally or in production.

## 🚀 Quick Start (Docker - Recommended)

The easiest way to get started is using Docker Compose:

### 1. Clone and Setup
```bash
git clone <repository-url>
cd ai-api-debugger
cp env.example .env
```

### 2. Configure Environment
Edit the `.env` file with your settings:
```env
# Database
MONGODB_URI=mongodb://admin:password123@mongodb:27017/api_debugger?authSource=admin

# JWT Secret (change this!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Qdrant
QDRANT_URL=http://qdrant:6333

# AI Service
AI_SERVICE_URL=http://ai-service:8001

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_AI_SERVICE_URL=http://localhost:8001

# Encryption (generate a 32-character key)
ENCRYPTION_KEY=your-32-character-encryption-key-here
```

### 3. Start Services
```bash
docker-compose up -d
```

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **AI Service**: http://localhost:8001
- **MongoDB**: localhost:27017
- **Qdrant**: http://localhost:6333

## 🛠️ Local Development Setup

If you prefer to run the services locally:

### Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB
- Git

### 1. Install Dependencies

**Root Dependencies:**
```bash
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

**Backend:**
```bash
cd backend
npm install
```

**AI Service:**
```bash
cd ai-service
pip install -r requirements.txt
```

### 2. Start MongoDB and Qdrant

**Using Docker (Recommended):**
```bash
docker run -d --name mongodb -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=password123 mongo:7.0

docker run -d --name qdrant -p 6333:6333 -p 6334:6334 qdrant/qdrant:latest
```

**Or install locally:**
- MongoDB: https://docs.mongodb.com/manual/installation/
- Qdrant: https://qdrant.tech/documentation/quick-start/

### 3. Configure Environment
```bash
cp env.example .env
# Edit .env with your local settings
```

### 4. Start Services

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - AI Service:**
```bash
cd ai-service
python main.py
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/api_debugger` |
| `JWT_SECRET` | Secret for JWT tokens | `your-secret-key` |
| `QDRANT_URL` | Qdrant vector database URL | `http://localhost:6333` |
| `AI_SERVICE_URL` | AI service URL | `http://localhost:8001` |
| `ENCRYPTION_KEY` | Key for encrypting AI provider keys | `32-character-key` |
| `NODE_ENV` | Environment | `development` |

### AI Provider Setup

1. **Get API Keys:**
   - OpenAI: https://platform.openai.com/api-keys
   - Anthropic: https://console.anthropic.com/
   - Google AI: https://makersuite.google.com/app/apikey

2. **Add Provider in App:**
   - Go to Settings → AI Settings
   - Click "Add AI Provider"
   - Enter your API key and configure

## 🐳 Production Deployment

### 1. Docker Production Setup

Create `docker-compose.prod.yml`:
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:7.0
    restart: unless-stopped
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_USER}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD}
    volumes:
      - mongodb_data:/data/db
    networks:
      - app-network

  qdrant:
    image: qdrant/qdrant:latest
    restart: unless-stopped
    volumes:
      - qdrant_data:/qdrant/storage
    networks:
      - app-network

  backend:
    build: ./backend
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://${MONGO_USER}:${MONGO_PASSWORD}@mongodb:27017/api_debugger?authSource=admin
      - JWT_SECRET=${JWT_SECRET}
      - QDRANT_URL=http://qdrant:6333
    depends_on:
      - mongodb
      - qdrant
    networks:
      - app-network

  frontend:
    build: ./frontend
    restart: unless-stopped
    depends_on:
      - backend
    networks:
      - app-network

  ai-service:
    build: ./ai-service
    restart: unless-stopped
    environment:
      - QDRANT_URL=http://qdrant:6333
    depends_on:
      - qdrant
    networks:
      - app-network

volumes:
  mongodb_data:
  qdrant_data:

networks:
  app-network:
    driver: bridge
```

### 2. Production Environment
```env
# Production Environment Variables
MONGO_USER=admin
MONGO_PASSWORD=secure-password
JWT_SECRET=your-production-jwt-secret
ENCRYPTION_KEY=your-production-encryption-key
NODE_ENV=production
```

### 3. Deploy
```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 🔒 Security Considerations

### 1. Environment Variables
- Never commit `.env` files to version control
- Use strong, unique secrets for production
- Rotate API keys regularly

### 2. Database Security
- Use strong passwords for MongoDB
- Enable authentication
- Use SSL/TLS connections in production

### 3. API Security
- Implement rate limiting
- Use HTTPS in production
- Validate all inputs
- Sanitize user data

### 4. AI Provider Keys
- Store keys encrypted
- Use environment variables
- Implement key rotation
- Monitor usage

## 🧪 Testing

### Run Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# AI service tests
cd ai-service
python -m pytest
```

### Test API Endpoints
```bash
# Health check
curl http://localhost:3001/health

# AI service health
curl http://localhost:8001/health
```

## 📊 Monitoring

### Health Checks
- Backend: `http://localhost:3001/health`
- AI Service: `http://localhost:8001/health`
- Frontend: `http://localhost:3000`

### Logs
```bash
# Docker logs
docker-compose logs -f

# Individual service logs
docker-compose logs -f backend
docker-compose logs -f ai-service
docker-compose logs -f frontend
```

## 🐛 Troubleshooting

### Common Issues

**1. MongoDB Connection Failed**
```bash
# Check if MongoDB is running
docker ps | grep mongo

# Check logs
docker logs mongodb
```

**2. Qdrant Connection Failed**
```bash
# Check if Qdrant is running
curl http://localhost:6333/health

# Check logs
docker logs qdrant
```

**3. AI Service Not Responding**
```bash
# Check Python dependencies
cd ai-service
pip install -r requirements.txt

# Check logs
docker logs ai-service
```

**4. Frontend Build Issues**
```bash
# Clear cache and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Debug Mode

**Backend Debug:**
```bash
cd backend
DEBUG=* npm run dev
```

**AI Service Debug:**
```bash
cd ai-service
python -m uvicorn main:app --reload --log-level debug
```

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Express.js Documentation](https://expressjs.com/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Qdrant Documentation](https://qdrant.tech/documentation/)
- [Docker Documentation](https://docs.docker.com/)

## 🤝 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the logs for error messages
3. Ensure all services are running
4. Verify environment variables
5. Create an issue on GitHub

---

**Happy coding! 🚀**
