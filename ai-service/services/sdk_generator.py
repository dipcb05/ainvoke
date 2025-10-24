from typing import Dict, Any, Optional
from models import SDKResponse, SDKRequest
from datetime import datetime
import uuid
import json

class SDKGenerator:
    def __init__(self):
        self.templates = {
            "javascript": {
                "axios": self._generate_axios_sdk,
                "fetch": self._generate_fetch_sdk,
                "node-fetch": self._generate_node_fetch_sdk,
            },
            "python": {
                "requests": self._generate_requests_sdk,
                "httpx": self._generate_httpx_sdk,
                "aiohttp": self._generate_aiohttp_sdk,
            },
            "java": {
                "okhttp": self._generate_okhttp_sdk,
                "apache-httpclient": self._generate_apache_httpclient_sdk,
                "resttemplate": self._generate_resttemplate_sdk,
            },
            "go": {
                "net/http": self._generate_net_http_sdk,
                "resty": self._generate_resty_sdk,
                "gorequest": self._generate_gorequest_sdk,
            },
            "csharp": {
                "httpclient": self._generate_httpclient_sdk,
                "restsharp": self._generate_restsharp_sdk,
                "flurl": self._generate_flurl_sdk,
            }
        }
    
    async def generate_sdk(
        self, 
        api_spec: Dict[str, Any], 
        language: str, 
        framework: Optional[str] = None,
        provider: Optional[Any] = None
    ) -> SDKResponse:
        """Generate SDK for an API"""
        try:
            # Determine framework if not specified
            if not framework:
                framework = self._get_default_framework(language)
            
            # Generate SDK code
            if language in self.templates and framework in self.templates[language]:
                generator = self.templates[language][framework]
                code, dependencies, usage_example = generator(api_spec)
            else:
                # Fallback to generic generation
                code, dependencies, usage_example = self._generate_generic_sdk(api_spec, language, framework)
            
            # Generate documentation
            documentation = self._generate_documentation(api_spec, language, framework)
            
            return SDKResponse(
                id=str(uuid.uuid4()),
                language=language,
                framework=framework,
                code=code,
                dependencies=dependencies,
                usage_example=usage_example,
                documentation=documentation,
                createdAt=datetime.now()
            )
            
        except Exception as e:
            raise Exception(f"Failed to generate SDK: {str(e)}")
    
    def _get_default_framework(self, language: str) -> str:
        """Get default framework for a language"""
        defaults = {
            "javascript": "axios",
            "python": "requests",
            "java": "okhttp",
            "go": "net/http",
            "csharp": "httpclient",
            "php": "guzzle",
            "ruby": "net/http",
            "swift": "urlsession",
            "kotlin": "okhttp"
        }
        return defaults.get(language, "generic")
    
    def _generate_axios_sdk(self, api_spec: Dict[str, Any]) -> tuple:
        """Generate Axios SDK"""
        code = f"""
import axios from 'axios';

class APIClient {{
    constructor(baseURL, apiKey = null) {{
        this.client = axios.create({{
            baseURL,
            headers: {{
                'Content-Type': 'application/json',
                ...(apiKey && {{ 'Authorization': `Bearer ${{apiKey}}` }})
            }}
        }});
    }}

    async request(method, endpoint, data = null, config = {{}}) {{
        try {{
            const response = await this.client.request({{
                method,
                url: endpoint,
                data,
                ...config
            }});
            return response.data;
        }} catch (error) {{
            throw new Error(`API request failed: ${{error.message}}`);
        }}
    }}

    // Generated methods based on API spec
    {self._generate_methods(api_spec, 'axios')}
}}

export default APIClient;
"""
        dependencies = ["axios"]
        usage_example = """
const client = new APIClient('https://api.example.com', 'your-api-key');
const data = await client.get('/users');
"""
        return code, dependencies, usage_example
    
    def _generate_fetch_sdk(self, api_spec: Dict[str, Any]) -> tuple:
        """Generate Fetch SDK"""
        code = f"""
class APIClient {{
    constructor(baseURL, apiKey = null) {{
        this.baseURL = baseURL;
        this.apiKey = apiKey;
    }}

    async request(method, endpoint, data = null, options = {{}}) {{
        const url = `${{this.baseURL}}${{endpoint}}`;
        const config = {{
            method,
            headers: {{
                'Content-Type': 'application/json',
                ...(this.apiKey && {{ 'Authorization': `Bearer ${{this.apiKey}}` }}),
                ...options.headers
            }},
            ...(data && {{ body: JSON.stringify(data) }}),
            ...options
        }};

        try {{
            const response = await fetch(url, config);
            if (!response.ok) {{
                throw new Error(`HTTP error! status: ${{response.status}}`);
            }}
            return await response.json();
        }} catch (error) {{
            throw new Error(`API request failed: ${{error.message}}`);
        }}
    }}

    // Generated methods based on API spec
    {self._generate_methods(api_spec, 'fetch')}
}}

export default APIClient;
"""
        dependencies = []
        usage_example = """
const client = new APIClient('https://api.example.com', 'your-api-key');
const data = await client.get('/users');
"""
        return code, dependencies, usage_example
    
    def _generate_requests_sdk(self, api_spec: Dict[str, Any]) -> tuple:
        """Generate Python Requests SDK"""
        code = f"""
import requests
import json
from typing import Optional, Dict, Any

class APIClient:
    def __init__(self, base_url: str, api_key: Optional[str] = None):
        self.base_url = base_url.rstrip('/')
        self.api_key = api_key
        self.session = requests.Session()
        
        if self.api_key:
            self.session.headers.update({{
                'Authorization': f'Bearer {{self.api_key}}'
            }})
        
        self.session.headers.update({{
            'Content-Type': 'application/json'
        }})

    def request(self, method: str, endpoint: str, data: Optional[Dict[Any, Any]] = None, **kwargs) -> Dict[Any, Any]:
        url = f'{{self.base_url}}{{endpoint}}'
        
        try:
            response = self.session.request(
                method=method,
                url=url,
                json=data,
                **kwargs
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            raise Exception(f'API request failed: {{e}}')

    # Generated methods based on API spec
    {self._generate_methods(api_spec, 'requests')}

# Usage example
if __name__ == "__main__":
    client = APIClient('https://api.example.com', 'your-api-key')
    data = client.get('/users')
    print(data)
"""
        dependencies = ["requests"]
        usage_example = """
from api_client import APIClient

client = APIClient('https://api.example.com', 'your-api-key')
data = client.get('/users')
print(data)
"""
        return code, dependencies, usage_example
    
    def _generate_methods(self, api_spec: Dict[str, Any], framework: str) -> str:
        """Generate methods based on API specification"""
        methods = []
        
        # This would analyze the API spec and generate appropriate methods
        # For now, return a generic example
        methods.append("""
    async get(endpoint, config = {}) {
        return this.request('GET', endpoint, null, config);
    }

    async post(endpoint, data, config = {}) {
        return this.request('POST', endpoint, data, config);
    }

    async put(endpoint, data, config = {}) {
        return this.request('PUT', endpoint, data, config);
    }

    async delete(endpoint, config = {}) {
        return this.request('DELETE', endpoint, null, config);
    }""")
        
        return '\n'.join(methods)
    
    def _generate_generic_sdk(self, api_spec: Dict[str, Any], language: str, framework: str) -> tuple:
        """Generate generic SDK when specific template is not available"""
        code = f"""
# Generic {language} SDK for {framework}
# This is a basic implementation that can be customized

class APIClient:
    def __init__(self, base_url, api_key=None):
        self.base_url = base_url
        self.api_key = api_key
    
    def request(self, method, endpoint, data=None):
        # Implement your HTTP client logic here
        pass
"""
        dependencies = []
        usage_example = """
# Usage example
client = APIClient('https://api.example.com', 'your-api-key')
"""
        return code, dependencies, usage_example
    
    def _generate_documentation(self, api_spec: Dict[str, Any], language: str, framework: str) -> str:
        """Generate documentation for the SDK"""
        return f"""
# {language.title()} SDK Documentation

## Installation

```bash
pip install {' '.join(self._get_dependencies(language, framework))}
```

## Usage

```{language}
from api_client import APIClient

# Initialize the client
client = APIClient('https://api.example.com', 'your-api-key')

# Make requests
data = client.get('/users')
```

## Methods

- `get(endpoint)` - GET request
- `post(endpoint, data)` - POST request
- `put(endpoint, data)` - PUT request
- `delete(endpoint)` - DELETE request

## Error Handling

The SDK includes built-in error handling for common HTTP errors.
"""
    
    def _get_dependencies(self, language: str, framework: str) -> list:
        """Get dependencies for a language/framework combination"""
        deps_map = {
            "javascript": {
                "axios": ["axios"],
                "fetch": [],
                "node-fetch": ["node-fetch"]
            },
            "python": {
                "requests": ["requests"],
                "httpx": ["httpx"],
                "aiohttp": ["aiohttp"]
            }
        }
        return deps_map.get(language, {}).get(framework, [])
