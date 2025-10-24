'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import Sidebar from './Sidebar';
import RequestBuilder from './RequestBuilder';
import ResponseViewer from './ResponseViewer';
import AIInsights from './AIInsights';
import Collections from './Collections';
import Settings from './Settings';
import { Menu, X } from 'lucide-react';

type TabType = 'request' | 'response' | 'insights' | 'collections' | 'settings';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('request');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const { currentResponse } = useSelector((state: RootState) => state.api);

  const tabs = [
    { id: 'request', label: 'Request Builder', icon: '🔧' },
    { id: 'response', label: 'Response', icon: '📄', disabled: !currentResponse },
    { id: 'insights', label: 'AI Insights', icon: '🤖' },
    { id: 'collections', label: 'Collections', icon: '📁' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ] as const;

  const renderContent = () => {
    switch (activeTab) {
      case 'request':
        return <RequestBuilder />;
      case 'response':
        return <ResponseViewer />;
      case 'insights':
        return <AIInsights />;
      case 'collections':
        return <Collections />;
      case 'settings':
        return <Settings />;
      default:
        return <RequestBuilder />;
    }
  };

  return (
    <div className="min-h-screen bg-secondary-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-secondary-200">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-2 rounded-md text-secondary-600 hover:text-secondary-900 hover:bg-secondary-100"
                >
                  <Menu className="h-6 w-6" />
                </button>
                <h1 className="text-xl font-semibold text-secondary-900 ml-2 lg:ml-0">
                  AI API Debugger
                </h1>
              </div>

              <div className="flex items-center space-x-4">
                <div className="text-sm text-secondary-600">
                  Welcome, {user?.name}
                </div>
                <div className="h-8 w-8 bg-primary-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium text-sm">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Tab navigation */}
        <div className="bg-white border-b border-secondary-200">
          <div className="px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  disabled={tab.disabled}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : tab.disabled
                      ? 'border-transparent text-secondary-400 cursor-not-allowed'
                      : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <main className="flex-1">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
