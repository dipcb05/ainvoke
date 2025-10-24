from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import os
from dotenv import load_dotenv
from contextlib import asynccontextmanager

from models import *
from services.ai_service import AIService
from services.vector_service import VectorService
from services.sdk_generator import SDKGenerator
from services.insight_generator import InsightGenerator

# Load environment variables
load_dotenv()

# Global services
ai_service = None
vector_service = None
sdk_generator = None
insight_generator = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    global ai_service, vector_service, sdk_generator, insight_generator
    
    # Initialize services
    ai_service = AIService()
    vector_service = VectorService()
    sdk_generator = SDKGenerator()
    insight_generator = InsightGenerator(ai_service, vector_service)
    
    yield
    
    # Shutdown
    if vector_service:
        await vector_service.close()

# Create FastAPI app
app = FastAPI(
    title="AI API Debugger Service",
    description="AI-powered API testing and analysis service",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check endpoint
@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ai-api-debugger"}

# AI Provider endpoints
@app.post("/providers", response_model=ProviderResponse)
async def create_provider(provider: ProviderCreate, background_tasks: BackgroundTasks):
    """Create a new AI provider"""
    try:
        # Test the provider connection
        test_result = await ai_service.test_provider(provider)
        if not test_result.success:
            raise HTTPException(status_code=400, detail=test_result.message)
        
        # Store provider (in production, this would be stored in database)
        provider_id = f"provider_{len(ai_service.providers) + 1}"
        provider_data = ProviderResponse(
            id=provider_id,
            name=provider.name,
            type=provider.type,
            isActive=True,
            createdAt=datetime.now()
        )
        
        ai_service.providers[provider_id] = provider_data
        
        # Initialize vector embeddings for this provider
        background_tasks.add_task(vector_service.initialize_provider, provider_id)
        
        return provider_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/providers/{provider_id}/test")
async def test_provider(provider_id: str):
    """Test a provider connection"""
    try:
        if provider_id not in ai_service.providers:
            raise HTTPException(status_code=404, detail="Provider not found")
        
        provider = ai_service.providers[provider_id]
        result = await ai_service.test_provider(provider)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# AI Insight endpoints
@app.post("/generate", response_model=InsightResponse)
async def generate_insight(request: InsightRequest, background_tasks: BackgroundTasks):
    """Generate AI insights for an API request/response"""
    try:
        # Get the best available provider
        provider = ai_service.get_best_provider()
        if not provider:
            raise HTTPException(status_code=400, detail="No active AI providers available")
        
        # Generate insight based on type
        if request.type == "explanation":
            insight = await insight_generator.explain_response(
                request.request_data, 
                request.response_data, 
                provider
            )
        elif request.type == "suggestion":
            insight = await insight_generator.suggest_improvements(
                request.request_data, 
                request.response_data, 
                provider
            )
        elif request.type == "sdk":
            insight = await sdk_generator.generate_sdk(
                request.request_data, 
                request.response_data, 
                request.language or "javascript",
                provider
            )
        elif request.type == "test":
            insight = await insight_generator.generate_tests(
                request.request_data, 
                request.response_data, 
                provider
            )
        else:
            raise HTTPException(status_code=400, detail="Invalid insight type")
        
        # Store insight in vector database
        background_tasks.add_task(
            vector_service.store_insight, 
            insight, 
            request.request_data, 
            request.response_data
        )
        
        return insight
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/insights/{request_id}")
async def get_insights(request_id: str, limit: int = 10):
    """Get insights for a specific request"""
    try:
        insights = await vector_service.get_insights_by_request(request_id, limit)
        return {"insights": insights}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/insights/search")
async def search_insights(query: str, limit: int = 10):
    """Search insights using semantic search"""
    try:
        insights = await vector_service.search_insights(query, limit)
        return {"insights": insights}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# SDK Generation endpoints
@app.post("/sdk/generate", response_model=SDKResponse)
async def generate_sdk(request: SDKRequest):
    """Generate SDK for an API"""
    try:
        provider = ai_service.get_best_provider()
        if not provider:
            raise HTTPException(status_code=400, detail="No active AI providers available")
        
        sdk = await sdk_generator.generate_sdk(
            request.api_spec,
            request.language,
            request.framework,
            provider
        )
        
        return sdk
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/sdk/languages")
async def get_supported_languages():
    """Get list of supported SDK languages"""
    return {
        "languages": [
            {"name": "JavaScript", "value": "javascript", "frameworks": ["axios", "fetch", "node-fetch"]},
            {"name": "Python", "value": "python", "frameworks": ["requests", "httpx", "aiohttp"]},
            {"name": "Java", "value": "java", "frameworks": ["okhttp", "apache-httpclient", "resttemplate"]},
            {"name": "Go", "value": "go", "frameworks": ["net/http", "resty", "gorequest"]},
            {"name": "C#", "value": "csharp", "frameworks": ["httpclient", "restsharp", "flurl"]},
            {"name": "PHP", "value": "php", "frameworks": ["guzzle", "curl", "httpful"]},
            {"name": "Ruby", "value": "ruby", "frameworks": ["net/http", "httparty", "faraday"]},
            {"name": "Swift", "value": "swift", "frameworks": ["urlsession", "alamofire"]},
            {"name": "Kotlin", "value": "kotlin", "frameworks": ["okhttp", "retrofit", "ktor"]},
        ]
    }

# Agentic capabilities
@app.post("/agent/analyze")
async def agent_analyze(request: AgentRequest):
    """Agentic analysis of API behavior"""
    try:
        provider = ai_service.get_best_provider()
        if not provider:
            raise HTTPException(status_code=400, detail="No active AI providers available")
        
        # Perform comprehensive analysis
        analysis = await insight_generator.comprehensive_analysis(
            request.api_data,
            request.context,
            provider
        )
        
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/agent/optimize")
async def agent_optimize(request: OptimizationRequest):
    """Agentic optimization suggestions"""
    try:
        provider = ai_service.get_best_provider()
        if not provider:
            raise HTTPException(status_code=400, detail="No active AI providers available")
        
        optimizations = await insight_generator.suggest_optimizations(
            request.api_data,
            request.performance_metrics,
            provider
        )
        
        return optimizations
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Error handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "status_code": exc.status_code}
    )

@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "status_code": 500}
    )

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8001,
        reload=True if os.getenv("ENVIRONMENT") == "development" else False
    )
