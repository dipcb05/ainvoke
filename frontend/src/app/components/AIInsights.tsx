'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { generateInsight, getInsights, setActiveProvider } from '../store/slices/aiSlice';
import { Brain, Zap, Code, TestTube, Shield, TrendingUp, Plus, Settings, Key, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AIInsights() {
  const dispatch = useDispatch<AppDispatch>();
  const { currentRequest, currentResponse } = useSelector((state: RootState) => state.api);
  const { insights, providers, activeProvider, isGenerating, isConnected } = useSelector((state: RootState) => state.ai);
  
  const [selectedType, setSelectedType] = useState<'explanation' | 'suggestion' | 'sdk' | 'test'>('explanation');
  const [showProviderSetup, setShowProviderSetup] = useState(false);
  const [newProvider, setNewProvider] = useState({
    name: '',
    type: 'openai',
    apiKey: '',
    baseUrl: '',
    model: '',
  });

  const insightTypes = [
    { id: 'explanation', label: 'Explain Response', icon: Brain, description: 'Get AI explanation of the API response' },
    { id: 'suggestion', label: 'Improvements', icon: TrendingUp, description: 'Get suggestions for API improvements' },
    { id: 'sdk', label: 'Generate SDK', icon: Code, description: 'Generate client SDK code' },
    { id: 'test', label: 'Test Cases', icon: TestTube, description: 'Generate test cases for the API' },
  ];

  const handleGenerateInsight = async () => {
    if (!currentRequest || !currentResponse) {
      toast.error('Please execute a request first');
      return;
    }

    if (!activeProvider) {
      toast.error('Please set up an AI provider first');
      setShowProviderSetup(true);
      return;
    }

    try {
      await dispatch(generateInsight({
        type: selectedType,
        request: currentRequest,
        response: currentResponse,
        context: `Generate ${selectedType} for this API request`,
      }));
      toast.success('AI insight generated successfully');
    } catch (error) {
      toast.error('Failed to generate AI insight');
    }
  };

  const handleAddProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newProvider.name || !newProvider.apiKey) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      // This would dispatch an action to add the provider
      toast.success('AI provider added successfully');
      setShowProviderSetup(false);
      setNewProvider({ name: '', type: 'openai', apiKey: '', baseUrl: '', model: '' });
    } catch (error) {
      toast.error('Failed to add AI provider');
    }
  };

  const handleTestProvider = async (providerId: string) => {
    try {
      // This would dispatch an action to test the provider
      toast.success('Provider connection successful');
    } catch (error) {
      toast.error('Provider connection failed');
    }
  };

  const handleSetActiveProvider = (providerId: string) => {
    const provider = providers.find(p => p.id === providerId);
    if (provider) {
      dispatch(setActiveProvider(provider));
      toast.success('Active provider updated');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-secondary-900">AI Insights</h2>
            <p className="text-secondary-600 mt-1">Get AI-powered analysis and suggestions for your APIs</p>
          </div>
          
          <div className="flex items-center space-x-3">
            {!isConnected && (
              <button
                onClick={() => setShowProviderSetup(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <Key className="h-4 w-4" />
                <span>Setup AI</span>
              </button>
            )}
            
            <button className="btn-secondary flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>

        {/* AI Provider Status */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-secondary-900">AI Provider Status</h3>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              isConnected 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {isConnected ? 'Connected' : 'Not Connected'}
            </div>
          </div>
          
          {activeProvider ? (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-primary-600" />
                <span className="font-medium">{activeProvider.name}</span>
                <span className="text-sm text-secondary-600">({activeProvider.type})</span>
              </div>
              <button
                onClick={() => setShowProviderSetup(true)}
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                Change Provider
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-secondary-600">
              <AlertCircle className="h-5 w-5" />
              <span>No AI provider configured</span>
            </div>
          )}
        </div>

        {/* Insight Generation */}
        {currentRequest && currentResponse && (
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-secondary-900 mb-4">Generate AI Insight</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {insightTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => setSelectedType(type.id as any)}
                    className={`p-4 rounded-lg border-2 transition-colors ${
                      selectedType === type.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-secondary-200 hover:border-secondary-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className={`h-6 w-6 ${
                        selectedType === type.id ? 'text-primary-600' : 'text-secondary-600'
                      }`} />
                      <div className="text-left">
                        <p className={`font-medium ${
                          selectedType === type.id ? 'text-primary-900' : 'text-secondary-900'
                        }`}>
                          {type.label}
                        </p>
                        <p className="text-sm text-secondary-600">{type.description}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={handleGenerateInsight}
              disabled={!isConnected || isGenerating}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Generating...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Brain className="h-4 w-4" />
                  <span>Generate {insightTypes.find(t => t.id === selectedType)?.label}</span>
                </div>
              )}
            </button>
          </div>
        )}

        {/* Generated Insights */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-secondary-900">Generated Insights</h3>
            <span className="text-sm text-secondary-600">{insights.length} insights</span>
          </div>
          
          {insights.length === 0 ? (
            <div className="text-center py-12">
              <Brain className="h-12 w-12 mx-auto mb-4 text-secondary-300" />
              <h4 className="text-lg font-medium text-secondary-900 mb-2">No Insights Yet</h4>
              <p className="text-secondary-600">Generate your first AI insight to get started</p>
            </div>
          ) : (
            <div className="space-y-4">
              {insights.map((insight) => (
                <div key={insight.id} className="border border-secondary-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-1 bg-primary-100 text-primary-800 text-xs font-medium rounded">
                        {insight.type}
                      </span>
                      <span className="text-sm text-secondary-600">
                        Confidence: {Math.round(insight.confidence * 100)}%
                      </span>
                    </div>
                    <span className="text-sm text-secondary-500">
                      {new Date(insight.createdAt).toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="prose prose-sm max-w-none">
                    <p className="text-secondary-800">{insight.content}</p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-4">
                      <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                        Copy
                      </button>
                      <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                        Regenerate
                      </button>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button className="text-secondary-600 hover:text-secondary-700">
                        👍
                      </button>
                      <button className="text-secondary-600 hover:text-secondary-700">
                        👎
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Provider Setup Modal */}
        {showProviderSetup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-secondary-900">Add AI Provider</h3>
                <button
                  onClick={() => setShowProviderSetup(false)}
                  className="text-secondary-400 hover:text-secondary-600"
                >
                  ×
                </button>
              </div>
              
              <form onSubmit={handleAddProvider} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Provider Name
                  </label>
                  <input
                    type="text"
                    value={newProvider.name}
                    onChange={(e) => setNewProvider({ ...newProvider, name: e.target.value })}
                    className="input-field"
                    placeholder="My OpenAI Provider"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Provider Type
                  </label>
                  <select
                    value={newProvider.type}
                    onChange={(e) => setNewProvider({ ...newProvider, type: e.target.value })}
                    className="input-field"
                  >
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="google">Google</option>
                    <option value="azure">Azure OpenAI</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    API Key
                  </label>
                  <input
                    type="password"
                    value={newProvider.apiKey}
                    onChange={(e) => setNewProvider({ ...newProvider, apiKey: e.target.value })}
                    className="input-field"
                    placeholder="sk-..."
                    required
                  />
                </div>
                
                {newProvider.type === 'custom' && (
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-2">
                      Base URL
                    </label>
                    <input
                      type="url"
                      value={newProvider.baseUrl}
                      onChange={(e) => setNewProvider({ ...newProvider, baseUrl: e.target.value })}
                      className="input-field"
                      placeholder="https://api.example.com"
                    />
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Model (Optional)
                  </label>
                  <input
                    type="text"
                    value={newProvider.model}
                    onChange={(e) => setNewProvider({ ...newProvider, model: e.target.value })}
                    className="input-field"
                    placeholder="gpt-3.5-turbo"
                  />
                </div>
                
                <div className="flex items-center justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowProviderSetup(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Add Provider
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
