from typing import Dict, Any, Optional, List
from models import InsightResponse, ComprehensiveAnalysis, SecurityAnalysis, PerformanceAnalysis
from datetime import datetime
import uuid
import json

class InsightGenerator:
    def __init__(self, ai_service, vector_service):
        self.ai_service = ai_service
        self.vector_service = vector_service
    
    async def explain_response(
        self, 
        request_data: Dict[str, Any], 
        response_data: Dict[str, Any], 
        provider: Any
    ) -> InsightResponse:
        """Generate explanation for API response"""
        try:
            # Create prompt for explanation
            prompt = self._create_explanation_prompt(request_data, response_data)
            
            # Generate insight using AI service
            insight = await self.ai_service.generate_insight(provider, prompt, {
                "request": request_data,
                "response": response_data
            })
            
            return insight
            
        except Exception as e:
            raise Exception(f"Failed to generate explanation: {str(e)}")
    
    async def suggest_improvements(
        self, 
        request_data: Dict[str, Any], 
        response_data: Dict[str, Any], 
        provider: Any
    ) -> InsightResponse:
        """Generate improvement suggestions"""
        try:
            prompt = self._create_improvement_prompt(request_data, response_data)
            
            insight = await self.ai_service.generate_insight(provider, prompt, {
                "request": request_data,
                "response": response_data
            })
            
            return insight
            
        except Exception as e:
            raise Exception(f"Failed to generate suggestions: {str(e)}")
    
    async def generate_tests(
        self, 
        request_data: Dict[str, Any], 
        response_data: Dict[str, Any], 
        provider: Any
    ) -> InsightResponse:
        """Generate test cases"""
        try:
            prompt = self._create_test_prompt(request_data, response_data)
            
            insight = await self.ai_service.generate_insight(provider, prompt, {
                "request": request_data,
                "response": response_data
            })
            
            return insight
            
        except Exception as e:
            raise Exception(f"Failed to generate tests: {str(e)}")
    
    async def comprehensive_analysis(
        self, 
        api_data: Dict[str, Any], 
        context: Optional[str], 
        provider: Any
    ) -> ComprehensiveAnalysis:
        """Perform comprehensive analysis"""
        try:
            # Analyze different aspects
            request_analysis = await self._analyze_request(api_data.get("request", {}))
            response_analysis = await self._analyze_response(api_data.get("response", {}))
            performance_analysis = await self._analyze_performance(api_data)
            security_analysis = await self._analyze_security(api_data)
            
            # Generate suggestions
            suggestions = await self._generate_suggestions(
                request_analysis, 
                response_analysis, 
                performance_analysis, 
                security_analysis
            )
            
            # Create insights
            insights = []
            for analysis_type, analysis_data in [
                ("request", request_analysis),
                ("response", response_analysis),
                ("performance", performance_analysis),
                ("security", security_analysis)
            ]:
                insight = InsightResponse(
                    id=str(uuid.uuid4()),
                    type=analysis_type,
                    content=json.dumps(analysis_data),
                    confidence=0.8,
                    provider=provider.id,
                    createdAt=datetime.now()
                )
                insights.append(insight)
            
            return ComprehensiveAnalysis(
                request_analysis=request_analysis,
                response_analysis=response_analysis,
                performance_analysis=performance_analysis,
                security_analysis=security_analysis,
                suggestions=suggestions,
                confidence=0.8,
                insights=insights
            )
            
        except Exception as e:
            raise Exception(f"Failed to perform comprehensive analysis: {str(e)}")
    
    async def suggest_optimizations(
        self, 
        api_data: Dict[str, Any], 
        performance_metrics: Optional[Dict[str, Any]], 
        provider: Any
    ) -> Dict[str, Any]:
        """Suggest optimizations"""
        try:
            optimizations = []
            
            # Analyze performance metrics
            if performance_metrics:
                if performance_metrics.get("response_time", 0) > 1000:
                    optimizations.append({
                        "type": "performance",
                        "title": "Slow Response Time",
                        "description": "Response time is over 1 second. Consider caching or optimization.",
                        "priority": "high"
                    })
                
                if performance_metrics.get("payload_size", 0) > 1024 * 1024:  # 1MB
                    optimizations.append({
                        "type": "performance",
                        "title": "Large Payload",
                        "description": "Response payload is large. Consider pagination or compression.",
                        "priority": "medium"
                    })
            
            # Analyze request/response structure
            request = api_data.get("request", {})
            response = api_data.get("response", {})
            
            if request.get("method") == "GET" and not request.get("params"):
                optimizations.append({
                    "type": "design",
                    "title": "Missing Query Parameters",
                    "description": "GET request without query parameters. Consider adding filtering or pagination.",
                    "priority": "low"
                })
            
            if response.get("status") >= 400:
                optimizations.append({
                    "type": "error_handling",
                    "title": "Error Response",
                    "description": "API returned an error. Check error handling and user experience.",
                    "priority": "high"
                })
            
            return {
                "optimizations": optimizations,
                "expected_improvements": {
                    "performance": 0.2,
                    "reliability": 0.15,
                    "usability": 0.1
                },
                "implementation_priority": [opt["title"] for opt in optimizations if opt["priority"] == "high"]
            }
            
        except Exception as e:
            raise Exception(f"Failed to suggest optimizations: {str(e)}")
    
    def _create_explanation_prompt(self, request_data: Dict[str, Any], response_data: Dict[str, Any]) -> str:
        """Create prompt for response explanation"""
        return f"""
Explain this API response in simple terms:

Request:
- Method: {request_data.get('method', 'N/A')}
- URL: {request_data.get('url', 'N/A')}
- Headers: {json.dumps(request_data.get('headers', {}), indent=2)}

Response:
- Status: {response_data.get('status', 'N/A')}
- Headers: {json.dumps(response_data.get('headers', {}), indent=2)}
- Body: {json.dumps(response_data.get('data', {}), indent=2)}

Please explain:
1. What this API call does
2. What the response means
3. Any important details about the data returned
4. Potential issues or concerns
"""
    
    def _create_improvement_prompt(self, request_data: Dict[str, Any], response_data: Dict[str, Any]) -> str:
        """Create prompt for improvement suggestions"""
        return f"""
Analyze this API request/response and suggest improvements:

Request:
- Method: {request_data.get('method', 'N/A')}
- URL: {request_data.get('url', 'N/A')}
- Headers: {json.dumps(request_data.get('headers', {}), indent=2)}

Response:
- Status: {response_data.get('status', 'N/A')}
- Response time: {response_data.get('duration', 'N/A')}ms

Please suggest:
1. Performance improvements
2. Security enhancements
3. Better error handling
4. API design improvements
5. Documentation suggestions
"""
    
    def _create_test_prompt(self, request_data: Dict[str, Any], response_data: Dict[str, Any]) -> str:
        """Create prompt for test generation"""
        return f"""
Generate comprehensive test cases for this API:

Request:
- Method: {request_data.get('method', 'N/A')}
- URL: {request_data.get('url', 'N/A')}
- Headers: {json.dumps(request_data.get('headers', {}), indent=2)}

Response:
- Status: {response_data.get('status', 'N/A')}
- Body: {json.dumps(response_data.get('data', {}), indent=2)}

Please generate:
1. Happy path tests
2. Error scenario tests
3. Edge case tests
4. Performance tests
5. Security tests

Include test data and expected results.
"""
    
    async def _analyze_request(self, request_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze request data"""
        return {
            "method": request_data.get("method"),
            "url": request_data.get("url"),
            "headers_count": len(request_data.get("headers", {})),
            "has_auth": "Authorization" in request_data.get("headers", {}),
            "content_type": request_data.get("headers", {}).get("Content-Type"),
            "analysis": "Request analysis completed"
        }
    
    async def _analyze_response(self, response_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze response data"""
        return {
            "status": response_data.get("status"),
            "success": 200 <= response_data.get("status", 0) < 300,
            "response_time": response_data.get("duration"),
            "size": response_data.get("size"),
            "content_type": response_data.get("headers", {}).get("Content-Type"),
            "analysis": "Response analysis completed"
        }
    
    async def _analyze_performance(self, api_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze performance"""
        response = api_data.get("response", {})
        return {
            "response_time": response.get("duration", 0),
            "size": response.get("size", 0),
            "performance_score": min(100, max(0, 100 - (response.get("duration", 0) / 10))),
            "analysis": "Performance analysis completed"
        }
    
    async def _analyze_security(self, api_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze security"""
        request = api_data.get("request", {})
        response = api_data.get("response", {})
        
        security_issues = []
        
        # Check for HTTPS
        if not request.get("url", "").startswith("https://"):
            security_issues.append("Not using HTTPS")
        
        # Check for sensitive headers
        headers = request.get("headers", {})
        if "Authorization" in headers and not headers["Authorization"].startswith("Bearer "):
            security_issues.append("Authorization header format")
        
        return {
            "issues": security_issues,
            "security_score": max(0, 100 - len(security_issues) * 20),
            "analysis": "Security analysis completed"
        }
    
    async def _generate_suggestions(
        self, 
        request_analysis: Dict[str, Any], 
        response_analysis: Dict[str, Any], 
        performance_analysis: Dict[str, Any], 
        security_analysis: Dict[str, Any]
    ) -> List[str]:
        """Generate suggestions based on analysis"""
        suggestions = []
        
        if not response_analysis.get("success"):
            suggestions.append("Check error handling and user experience")
        
        if performance_analysis.get("response_time", 0) > 1000:
            suggestions.append("Consider performance optimization")
        
        if security_analysis.get("security_score", 100) < 80:
            suggestions.append("Review security practices")
        
        if not request_analysis.get("has_auth"):
            suggestions.append("Consider adding authentication")
        
        return suggestions
