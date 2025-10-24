# AI-Driven API Debugger

A modern, AI-powered alternative to Postman that not only tests APIs but also provides intelligent insights, explanations, and auto-generated SDKs. Built with Next.js, Node.js, and FastAPI, featuring multi-model AI support and vector database integration.

## 🚀 Features

### Core API Testing
- **Request Builder**: Intuitive interface for creating HTTP requests
- **Response Viewer**: Rich response visualization with syntax highlighting
- **Collections**: Organize and manage API requests
- **History**: Track all your API calls with detailed logs
- **Authentication**: Support for Bearer tokens, Basic auth, and API keys

### AI-Powered Insights
- **Response Explanation**: Get plain English explanations of API responses
- **Improvement Suggestions**: AI-driven recommendations for better API design
- **SDK Generation**: Auto-generate client SDKs in multiple languages
- **Test Case Generation**: Create comprehensive test suites automatically
- **Security Analysis**: Identify potential security issues
- **Performance Optimization**: Get suggestions for better API performance

### Multi-Model AI Support
- **OpenAI**: GPT-3.5, GPT-4, and other OpenAI models
- **Anthropic**: Claude models for advanced reasoning
- **Google**: Gemini models for diverse AI capabilities
- **Azure OpenAI**: Enterprise-grade AI services
- **Custom Models**: Support for any OpenAI-compatible API

### Advanced Features
- **Vector Database**: Qdrant integration for semantic search and context
- **Agentic Capabilities**: Intelligent API testing with autonomous decision-making
- **Real-time Collaboration**: Share collections and insights with your team
- **Self-hosted**: Complete control over your data and AI models
- **Docker Support**: Easy deployment with containerization

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   AI Service    │
│   (Next.js)     │◄──►│   (Node.js)     │◄──►│   (FastAPI)     │
│                 │    │                 │    │                 │
│ • React/Redux   │    │ • Express.js    │    │ • Multi-model   │
│ • Tailwind CSS  │    │ • MongoDB       │    │ • Qdrant        │
│ • TypeScript    │    │ • JWT Auth      │    │ • Vector DB     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **React 18** - UI library with hooks
- **Redux Toolkit** - State management
- **Tailwind CSS** - Utility-first CSS framework
- **TypeScript** - Type-safe JavaScript
- **Lucide React** - Beautiful icons

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### AI Service
- **FastAPI** - Modern Python web framework
- **OpenAI** - GPT models integration
- **Anthropic** - Claude models
- **Google AI** - Gemini models
- **Qdrant** - Vector database
- **Sentence Transformers** - Text embeddings

### Infrastructure
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **MongoDB** - Primary database
- **Qdrant** - Vector database for AI context

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Docker and Docker Compose
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/ai-api-debugger.git
   cd ai-api-debugger
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start with Docker (Recommended)**
   ```bash
   docker-compose up -d
   ```

4. **Or run locally**
   ```bash
   # Install dependencies
   npm install
   cd frontend && npm install
   cd ../backend && npm install
   cd ../ai-service && pip install -r requirements.txt

   # Start all services
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - AI Service: http://localhost:8001
   - MongoDB: localhost:27017
   - Qdrant: http://localhost:6333

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database
MONGODB_URI=mongodb://admin:password123@localhost:27017/api_debugger?authSource=admin

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Qdrant
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=

# AI Service
AI_SERVICE_URL=http://localhost:8001

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_AI_SERVICE_URL=http://localhost:8001

# Encryption (for AI provider keys)
ENCRYPTION_KEY=your-32-character-encryption-key-here

# Environment
NODE_ENV=development
ENVIRONMENT=development
```

### AI Provider Setup

1. **OpenAI**
   - Get API key from https://platform.openai.com/api-keys
   - Add provider in the app with type "OpenAI"

2. **Anthropic**
   - Get API key from https://console.anthropic.com/
   - Add provider with type "Anthropic"

3. **Google AI**
   - Get API key from https://makersuite.google.com/app/apikey
   - Add provider with type "Google"

4. **Custom Provider**
   - Use any OpenAI-compatible API
   - Set base URL and API key

## 📖 Usage

### Basic API Testing

1. **Create a Request**
   - Select HTTP method (GET, POST, PUT, DELETE, etc.)
   - Enter URL endpoint
   - Add headers, query parameters, and request body
   - Configure authentication if needed

2. **Execute Request**
   - Click "Send" to execute the request
   - View response status, headers, and body
   - Check performance metrics (duration, size)

3. **Save to Collection**
   - Organize requests into collections
   - Share collections with your team
   - Export/import collections

### AI-Powered Features

1. **Get AI Insights**
   - After executing a request, click "AI Insights"
   - Choose insight type: Explanation, Suggestions, SDK, or Tests
   - Get AI-generated analysis and recommendations

2. **Generate SDKs**
   - Select your preferred programming language
   - Choose framework (axios, requests, etc.)
   - Get ready-to-use client code

3. **Security Analysis**
   - Automatically detect security issues
   - Get recommendations for improvements
   - Monitor API security best practices

### Advanced Features

1. **Vector Search**
   - Search through past insights and responses
   - Find similar API patterns
   - Get contextual recommendations

2. **Agentic Testing**
   - Let AI autonomously test your APIs
   - Generate comprehensive test suites
   - Identify edge cases and potential issues

## 🐳 Docker Deployment

### Production Deployment

1. **Build and start services**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

2. **Configure reverse proxy (Nginx)**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
       }
       
       location /api {
           proxy_pass http://localhost:3001;
       }
       
       location /ai {
           proxy_pass http://localhost:8001;
       }
   }
   ```

3. **SSL with Let's Encrypt**
   ```bash
   certbot --nginx -d your-domain.com
   ```

## 🔒 Security

- **Encrypted API Keys**: All AI provider keys are encrypted at rest
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Protection against abuse
- **CORS Configuration**: Proper cross-origin resource sharing
- **Input Validation**: Comprehensive request validation
- **SQL Injection Protection**: Parameterized queries
- **XSS Protection**: Content Security Policy headers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Postman** - Inspiration for API testing features
- **OpenAI** - AI models and capabilities
- **Anthropic** - Claude models
- **Google** - Gemini models
- **Qdrant** - Vector database
- **Vercel** - Next.js framework
- **Tailwind CSS** - Beautiful UI components

## 📞 Support

- **Documentation**: [docs.ai-api-debugger.com](https://docs.ai-api-debugger.com)
- **Issues**: [GitHub Issues](https://github.com/your-username/ai-api-debugger/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/ai-api-debugger/discussions)
- **Email**: support@ai-api-debugger.com

## 🗺️ Roadmap

- [ ] **Real-time Collaboration** - Live editing and sharing
- [ ] **API Documentation** - Auto-generate API docs
- [ ] **Load Testing** - Performance testing capabilities
- [ ] **Mock Servers** - Create mock APIs for testing
- [ ] **CI/CD Integration** - GitHub Actions, GitLab CI
- [ ] **Team Management** - User roles and permissions
- [ ] **Analytics Dashboard** - Usage statistics and insights
- [ ] **Mobile App** - React Native mobile client
- [ ] **Plugin System** - Extensible architecture
- [ ] **Enterprise Features** - SSO, audit logs, compliance

---

**Built with ❤️ by the AI API Debugger team**
