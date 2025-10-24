'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { setCurrentRequest, executeRequest, updateRequest } from '../store/slices/apiSlice';
import { Play, Save, Copy, Settings, Key, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'] as const;

export default function RequestBuilder() {
  const dispatch = useDispatch<AppDispatch>();
  const { currentRequest, isLoading } = useSelector((state: RootState) => state.api);

  const [url, setUrl] = useState('');
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS'>('GET');
  const [headers, setHeaders] = useState<Array<{ key: string; value: string; enabled: boolean }>>([
    { key: 'Content-Type', value: 'application/json', enabled: true }
  ]);
  const [body, setBody] = useState('');
  const [params, setParams] = useState<Array<{ key: string; value: string; enabled: boolean }>>([]);
  const [auth, setAuth] = useState({
    type: 'none' as 'none' | 'bearer' | 'basic' | 'apikey',
    token: '',
    username: '',
    password: '',
    key: '',
    value: '',
  });
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    if (currentRequest) {
      setUrl(currentRequest.url);
      setMethod(currentRequest.method);
      setBody(currentRequest.body || '');
      
      // Convert headers object to array
      const headersArray = Object.entries(currentRequest.headers).map(([key, value]) => ({
        key,
        value,
        enabled: true,
      }));
      setHeaders(headersArray.length > 0 ? headersArray : [{ key: 'Content-Type', value: 'application/json', enabled: true }]);
      
      // Convert params object to array
      const paramsArray = Object.entries(currentRequest.params).map(([key, value]) => ({
        key,
        value,
        enabled: true,
      }));
      setParams(paramsArray);
      
      if (currentRequest.auth) {
        setAuth(currentRequest.auth);
      }
    }
  }, [currentRequest]);

  const handleAddHeader = () => {
    setHeaders([...headers, { key: '', value: '', enabled: true }]);
  };

  const handleRemoveHeader = (index: number) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const handleUpdateHeader = (index: number, field: 'key' | 'value' | 'enabled', value: string | boolean) => {
    const newHeaders = [...headers];
    newHeaders[index] = { ...newHeaders[index], [field]: value };
    setHeaders(newHeaders);
  };

  const handleAddParam = () => {
    setParams([...params, { key: '', value: '', enabled: true }]);
  };

  const handleRemoveParam = (index: number) => {
    setParams(params.filter((_, i) => i !== index));
  };

  const handleUpdateParam = (index: number, field: 'key' | 'value' | 'enabled', value: string | boolean) => {
    const newParams = [...params];
    newParams[index] = { ...newParams[index], [field]: value };
    setParams(newParams);
  };

  const buildRequest = () => {
    const enabledHeaders = headers.filter(h => h.enabled && h.key.trim());
    const enabledParams = params.filter(p => p.enabled && p.key.trim());
    
    const headersObj: Record<string, string> = {};
    enabledHeaders.forEach(header => {
      headersObj[header.key] = header.value;
    });

    const paramsObj: Record<string, string> = {};
    enabledParams.forEach(param => {
      paramsObj[param.key] = param.value;
    });

    // Add auth headers
    if (auth.type === 'bearer' && auth.token) {
      headersObj['Authorization'] = `Bearer ${auth.token}`;
    } else if (auth.type === 'basic' && auth.username && auth.password) {
      const credentials = btoa(`${auth.username}:${auth.password}`);
      headersObj['Authorization'] = `Basic ${credentials}`;
    } else if (auth.type === 'apikey' && auth.key && auth.value) {
      headersObj[auth.key] = auth.value;
    }

    const request = {
      id: Date.now().toString(),
      name: `${method} ${url}`,
      method,
      url,
      headers: headersObj,
      body: method !== 'GET' ? body : undefined,
      params: paramsObj,
      auth: auth.type !== 'none' ? auth : undefined,
    };

    return request;
  };

  const handleExecute = async () => {
    if (!url.trim()) {
      toast.error('Please enter a URL');
      return;
    }

    const request = buildRequest();
    dispatch(setCurrentRequest(request));
    dispatch(executeRequest(request));
  };

  const handleSave = () => {
    const request = buildRequest();
    dispatch(setCurrentRequest(request));
    toast.success('Request saved');
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(url);
    toast.success('URL copied to clipboard');
  };

  const buildFullUrl = () => {
    if (!url) return '';
    
    const enabledParams = params.filter(p => p.enabled && p.key.trim());
    if (enabledParams.length === 0) return url;
    
    const searchParams = new URLSearchParams();
    enabledParams.forEach(param => {
      searchParams.append(param.key, param.value);
    });
    
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}${searchParams.toString()}`;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request Builder */}
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-secondary-900">Request Builder</h2>
              <div className="flex space-x-2">
                <button
                  onClick={handleSave}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>Save</span>
                </button>
                <button
                  onClick={handleExecute}
                  disabled={isLoading}
                  className="btn-primary flex items-center space-x-2 disabled:opacity-50"
                >
                  <Play className="h-4 w-4" />
                  <span>{isLoading ? 'Sending...' : 'Send'}</span>
                </button>
              </div>
            </div>

            {/* URL and Method */}
            <div className="space-y-4">
              <div className="flex space-x-2">
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as any)}
                  className="px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {HTTP_METHODS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <div className="flex-1 relative">
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Enter request URL"
                    className="input-field"
                  />
                  <button
                    onClick={handleCopyUrl}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-secondary-400 hover:text-secondary-600"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Full URL Preview */}
              {buildFullUrl() && (
                <div className="p-3 bg-secondary-50 rounded-lg">
                  <p className="text-sm text-secondary-600 mb-1">Full URL:</p>
                  <p className="font-mono text-sm text-secondary-800 break-all">{buildFullUrl()}</p>
                </div>
              )}
            </div>

            {/* Authentication */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-secondary-900">Authentication</h3>
                <button
                  onClick={() => setShowAuth(!showAuth)}
                  className="flex items-center space-x-2 text-primary-600 hover:text-primary-700"
                >
                  <Key className="h-4 w-4" />
                  <span>{showAuth ? 'Hide' : 'Show'}</span>
                </button>
              </div>

              {showAuth && (
                <div className="space-y-4">
                  <select
                    value={auth.type}
                    onChange={(e) => setAuth({ ...auth, type: e.target.value as any })}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="none">No Auth</option>
                    <option value="bearer">Bearer Token</option>
                    <option value="basic">Basic Auth</option>
                    <option value="apikey">API Key</option>
                  </select>

                  {auth.type === 'bearer' && (
                    <input
                      type="password"
                      value={auth.token}
                      onChange={(e) => setAuth({ ...auth, token: e.target.value })}
                      placeholder="Enter bearer token"
                      className="input-field"
                    />
                  )}

                  {auth.type === 'basic' && (
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={auth.username}
                        onChange={(e) => setAuth({ ...auth, username: e.target.value })}
                        placeholder="Username"
                        className="input-field"
                      />
                      <input
                        type="password"
                        value={auth.password}
                        onChange={(e) => setAuth({ ...auth, password: e.target.value })}
                        placeholder="Password"
                        className="input-field"
                      />
                    </div>
                  )}

                  {auth.type === 'apikey' && (
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={auth.key}
                        onChange={(e) => setAuth({ ...auth, key: e.target.value })}
                        placeholder="Header name (e.g., X-API-Key)"
                        className="input-field"
                      />
                      <input
                        type="password"
                        value={auth.value}
                        onChange={(e) => setAuth({ ...auth, value: e.target.value })}
                        placeholder="API Key value"
                        className="input-field"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Headers */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-secondary-900">Headers</h3>
                <button
                  onClick={handleAddHeader}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  + Add Header
                </button>
              </div>
              <div className="space-y-2">
                {headers.map((header, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={header.key}
                      onChange={(e) => handleUpdateHeader(index, 'key', e.target.value)}
                      placeholder="Header name"
                      className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <input
                      type="text"
                      value={header.value}
                      onChange={(e) => handleUpdateHeader(index, 'value', e.target.value)}
                      placeholder="Header value"
                      className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <button
                      onClick={() => handleRemoveHeader(index)}
                      className="p-2 text-red-600 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Query Parameters */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-secondary-900">Query Parameters</h3>
                <button
                  onClick={handleAddParam}
                  className="text-primary-600 hover:text-primary-700 font-medium"
                >
                  + Add Parameter
                </button>
              </div>
              <div className="space-y-2">
                {params.map((param, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={param.key}
                      onChange={(e) => handleUpdateParam(index, 'key', e.target.value)}
                      placeholder="Parameter name"
                      className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <input
                      type="text"
                      value={param.value}
                      onChange={(e) => handleUpdateParam(index, 'value', e.target.value)}
                      placeholder="Parameter value"
                      className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <button
                      onClick={() => handleRemoveParam(index)}
                      className="p-2 text-red-600 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Request Body */}
            {method !== 'GET' && (
              <div className="mt-6">
                <h3 className="text-lg font-medium text-secondary-900 mb-4">Request Body</h3>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Enter request body (JSON, XML, etc.)"
                  rows={8}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                />
              </div>
            )}
          </div>
        </div>

        {/* Response Preview */}
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-secondary-900 mb-6">Response Preview</h2>
            <div className="text-center py-12 text-secondary-500">
              <Play className="h-12 w-12 mx-auto mb-4 text-secondary-300" />
              <p>Click "Send" to execute the request and view the response here</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
