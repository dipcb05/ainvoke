from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any, Union
from datetime import datetime
from enum import Enum

class ProviderType(str, Enum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GOOGLE = "google"
    AZURE = "azure"
    CUSTOM = "custom"

class InsightType(str, Enum):
    EXPLANATION = "explanation"
    SUGGESTION = "suggestion"
    SDK = "sdk"
    TEST = "test"
    OPTIMIZATION = "optimization"
    SECURITY = "security"

class ProviderCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    type: ProviderType
    api_key: str = Field(..., min_length=1)
    base_url: Optional[str] = None
    model: Optional[str] = None
    config: Optional[Dict[str, Any]] = None

class ProviderResponse(BaseModel):
    id: str
    name: str
    type: ProviderType
    isActive: bool
    createdAt: datetime

class TestResult(BaseModel):
    success: bool
    message: str
    latency: Optional[float] = None
    error: Optional[str] = None

class InsightRequest(BaseModel):
    type: InsightType
    request_data: Dict[str, Any]
    response_data: Dict[str, Any]
    context: Optional[str] = None
    language: Optional[str] = "javascript"
    framework: Optional[str] = None

class InsightResponse(BaseModel):
    id: str
    type: InsightType
    content: str
    confidence: float = Field(..., ge=0, le=1)
    provider: str
    metadata: Optional[Dict[str, Any]] = None
    createdAt: datetime

class SDKRequest(BaseModel):
    api_spec: Dict[str, Any]
    language: str = Field(..., min_length=1)
    framework: Optional[str] = None
    options: Optional[Dict[str, Any]] = None

class SDKResponse(BaseModel):
    id: str
    language: str
    framework: Optional[str]
    code: str
    dependencies: List[str]
    usage_example: str
    documentation: Optional[str] = None
    createdAt: datetime

class AgentRequest(BaseModel):
    api_data: Dict[str, Any]
    context: Optional[str] = None
    analysis_type: Optional[str] = "comprehensive"

class AgentResponse(BaseModel):
    analysis: Dict[str, Any]
    recommendations: List[str]
    confidence: float
    insights: List[InsightResponse]
    createdAt: datetime

class OptimizationRequest(BaseModel):
    api_data: Dict[str, Any]
    performance_metrics: Optional[Dict[str, Any]] = None
    optimization_goals: Optional[List[str]] = None

class OptimizationResponse(BaseModel):
    optimizations: List[Dict[str, Any]]
    expected_improvements: Dict[str, float]
    implementation_priority: List[str]
    createdAt: datetime

class VectorSearchRequest(BaseModel):
    query: str
    limit: int = Field(default=10, ge=1, le=100)
    filters: Optional[Dict[str, Any]] = None

class VectorSearchResponse(BaseModel):
    results: List[Dict[str, Any]]
    total: int
    query_time: float

class APIRequest(BaseModel):
    method: str
    url: str
    headers: Dict[str, str] = Field(default_factory=dict)
    body: Optional[str] = None
    params: Dict[str, str] = Field(default_factory=dict)
    auth: Optional[Dict[str, Any]] = None

class APIResponse(BaseModel):
    status: int
    status_text: str
    headers: Dict[str, str]
    data: Any
    duration: float
    size: int
    success: bool

class ComprehensiveAnalysis(BaseModel):
    request_analysis: Dict[str, Any]
    response_analysis: Dict[str, Any]
    performance_analysis: Dict[str, Any]
    security_analysis: Dict[str, Any]
    suggestions: List[str]
    confidence: float
    insights: List[InsightResponse]

class SecurityAnalysis(BaseModel):
    vulnerabilities: List[Dict[str, Any]]
    security_score: float
    recommendations: List[str]
    severity: str

class PerformanceAnalysis(BaseModel):
    response_time: float
    throughput: Optional[float] = None
    bottlenecks: List[str]
    optimization_suggestions: List[str]
    performance_score: float

class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None
    status_code: int
    timestamp: datetime = Field(default_factory=datetime.now)
