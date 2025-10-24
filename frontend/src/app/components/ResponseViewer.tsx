'use client';

import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { useState } from 'react';
import { Copy, Download, Eye, EyeOff, Clock, HardDrive, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ResponseViewer() {
  const { currentResponse, isLoading } = useSelector((state: RootState) => state.api);
  const [activeTab, setActiveTab] = useState<'body' | 'headers' | 'cookies'>('body');
  const [showRaw, setShowRaw] = useState(false);

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="card p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mr-3"></div>
            <span className="text-secondary-600">Sending request...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!currentResponse) {
    return (
      <div className="p-6">
        <div className="card p-8">
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-secondary-300" />
            <h3 className="text-lg font-medium text-secondary-900 mb-2">No Response</h3>
            <p className="text-secondary-600">Execute a request to see the response here</p>
          </div>
        </div>
      </div>
    );
  }

  const { status, statusText, headers, data, duration, size } = currentResponse;
  const isSuccess = status >= 200 && status < 300;
  const isError = status >= 400;

  const getStatusColor = () => {
    if (isSuccess) return 'text-green-600 bg-green-50 border-green-200';
    if (isError) return 'text-red-600 bg-red-50 border-red-200';
    return 'text-yellow-600 bg-yellow-50 border-yellow-200';
  };

  const getStatusIcon = () => {
    if (isSuccess) return <CheckCircle className="h-5 w-5" />;
    if (isError) return <XCircle className="h-5 w-5" />;
    return <AlertCircle className="h-5 w-5" />;
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const downloadResponse = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `response-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Response downloaded');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="space-y-6">
        {/* Response Header */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-secondary-900">Response</h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowRaw(!showRaw)}
                className="btn-secondary flex items-center space-x-2"
              >
                {showRaw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                <span>{showRaw ? 'Hide Raw' : 'Show Raw'}</span>
              </button>
              <button
                onClick={downloadResponse}
                className="btn-secondary flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {/* Status and Info */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className={`p-4 rounded-lg border ${getStatusColor()}`}>
              <div className="flex items-center space-x-2">
                {getStatusIcon()}
                <span className="font-medium">{status} {statusText}</span>
              </div>
            </div>
            
            <div className="p-4 bg-secondary-50 rounded-lg border border-secondary-200">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-secondary-600" />
                <span className="text-sm text-secondary-600">Duration</span>
              </div>
              <p className="font-medium text-secondary-900">{duration}ms</p>
            </div>
            
            <div className="p-4 bg-secondary-50 rounded-lg border border-secondary-200">
              <div className="flex items-center space-x-2">
                <HardDrive className="h-4 w-4 text-secondary-600" />
                <span className="text-sm text-secondary-600">Size</span>
              </div>
              <p className="font-medium text-secondary-900">{formatSize(size)}</p>
            </div>
            
            <div className="p-4 bg-secondary-50 rounded-lg border border-secondary-200">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-secondary-600">Content-Type</span>
              </div>
              <p className="font-medium text-secondary-900 text-sm">
                {headers['content-type'] || 'Unknown'}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-secondary-200">
            <nav className="flex space-x-8">
              {[
                { id: 'body', label: 'Body', count: null },
                { id: 'headers', label: 'Headers', count: Object.keys(headers).length },
                { id: 'cookies', label: 'Cookies', count: 0 },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== null && (
                    <span className="bg-secondary-100 text-secondary-600 px-2 py-1 rounded-full text-xs">
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="card p-6">
          {activeTab === 'body' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-secondary-900">Response Body</h3>
                <button
                  onClick={() => copyToClipboard(JSON.stringify(data, null, 2), 'Response body')}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <Copy className="h-4 w-4" />
                  <span>Copy</span>
                </button>
              </div>
              
              <div className="bg-secondary-50 rounded-lg p-4 overflow-auto max-h-96">
                {showRaw ? (
                  <pre className="text-sm font-mono text-secondary-800 whitespace-pre-wrap">
                    {JSON.stringify(data, null, 2)}
                  </pre>
                ) : (
                  <div className="text-sm">
                    {typeof data === 'object' ? (
                      <pre className="font-mono text-secondary-800 whitespace-pre-wrap">
                        {JSON.stringify(data, null, 2)}
                      </pre>
                    ) : (
                      <p className="text-secondary-800">{String(data)}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'headers' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-secondary-900">Response Headers</h3>
                <button
                  onClick={() => copyToClipboard(JSON.stringify(headers, null, 2), 'Headers')}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <Copy className="h-4 w-4" />
                  <span>Copy</span>
                </button>
              </div>
              
              <div className="space-y-2">
                {Object.entries(headers).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between py-2 px-3 bg-secondary-50 rounded-lg">
                    <span className="font-medium text-secondary-900">{key}</span>
                    <span className="text-secondary-600 font-mono text-sm">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'cookies' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-secondary-900">Cookies</h3>
              </div>
              
              <div className="text-center py-8">
                <p className="text-secondary-600">No cookies found in this response</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
