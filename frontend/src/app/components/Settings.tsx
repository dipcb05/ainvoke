'use client';

import { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { User, Key, Bell, Palette, Shield, Download, Trash2, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [activeTab, setActiveTab] = useState('profile');
  const [settings, setSettings] = useState({
    profile: {
      name: user?.name || '',
      email: user?.email || '',
      avatar: user?.avatar || '',
    },
    preferences: {
      theme: 'auto',
      language: 'en',
      timezone: 'UTC',
      notifications: {
        email: true,
        push: true,
        insights: true,
      },
    },
    security: {
      twoFactor: false,
      sessionTimeout: 30,
      apiKeyRotation: 90,
    },
  });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'preferences', label: 'Preferences', icon: Palette },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'ai', label: 'AI Settings', icon: Key },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'data', label: 'Data & Privacy', icon: Download },
  ];

  const handleSave = async (section: string) => {
    try {
      // This would save settings via API
      toast.success(`${section} settings saved successfully`);
    } catch (error) {
      toast.error('Failed to save settings');
    }
  };

  const handleExportData = async () => {
    try {
      // This would export user data
      toast.success('Data export started. You will receive an email when ready.');
    } catch (error) {
      toast.error('Failed to start data export');
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return;
    }

    try {
      // This would delete the account
      toast.success('Account deletion initiated');
    } catch (error) {
      toast.error('Failed to delete account');
    }
  };

  const renderProfileTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Profile Information</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              value={settings.profile.name}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, name: e.target.value }
              })}
              className="input-field"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={settings.profile.email}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, email: e.target.value }
              })}
              className="input-field"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Avatar URL
            </label>
            <input
              type="url"
              value={settings.profile.avatar}
              onChange={(e) => setSettings({
                ...settings,
                profile: { ...settings.profile, avatar: e.target.value }
              })}
              className="input-field"
              placeholder="https://example.com/avatar.jpg"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderPreferencesTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Appearance</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Theme
            </label>
            <select
              value={settings.preferences.theme}
              onChange={(e) => setSettings({
                ...settings,
                preferences: { ...settings.preferences, theme: e.target.value }
              })}
              className="input-field"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto (System)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Language
            </label>
            <select
              value={settings.preferences.language}
              onChange={(e) => setSettings({
                ...settings,
                preferences: { ...settings.preferences, language: e.target.value }
              })}
              className="input-field"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Timezone
            </label>
            <select
              value={settings.preferences.timezone}
              onChange={(e) => setSettings({
                ...settings,
                preferences: { ...settings.preferences, timezone: e.target.value }
              })}
              className="input-field"
            >
              <option value="UTC">UTC</option>
              <option value="America/New_York">Eastern Time</option>
              <option value="America/Chicago">Central Time</option>
              <option value="America/Denver">Mountain Time</option>
              <option value="America/Los_Angeles">Pacific Time</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSecurityTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Security Settings</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg">
            <div>
              <h4 className="font-medium text-secondary-900">Two-Factor Authentication</h4>
              <p className="text-sm text-secondary-600">Add an extra layer of security to your account</p>
            </div>
            <button className="btn-secondary">
              {settings.security.twoFactor ? 'Disable' : 'Enable'}
            </button>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              Session Timeout (minutes)
            </label>
            <input
              type="number"
              value={settings.security.sessionTimeout}
              onChange={(e) => setSettings({
                ...settings,
                security: { ...settings.security, sessionTimeout: parseInt(e.target.value) }
              })}
              className="input-field"
              min="5"
              max="480"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-2">
              API Key Rotation (days)
            </label>
            <input
              type="number"
              value={settings.security.apiKeyRotation}
              onChange={(e) => setSettings({
                ...settings,
                security: { ...settings.security, apiKeyRotation: parseInt(e.target.value) }
              })}
              className="input-field"
              min="30"
              max="365"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderAITab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">AI Configuration</h3>
        
        <div className="space-y-4">
          <div className="p-4 border border-secondary-200 rounded-lg">
            <h4 className="font-medium text-secondary-900 mb-2">Active AI Providers</h4>
            <p className="text-sm text-secondary-600 mb-4">Configure your AI providers for insights and analysis</p>
            <button className="btn-primary">Manage AI Providers</button>
          </div>
          
          <div className="p-4 border border-secondary-200 rounded-lg">
            <h4 className="font-medium text-secondary-900 mb-2">AI Preferences</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-secondary-700">Auto-generate insights</span>
                <input type="checkbox" className="rounded border-secondary-300 text-primary-600" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-secondary-700">Smart suggestions</span>
                <input type="checkbox" className="rounded border-secondary-300 text-primary-600" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-secondary-700">Code generation</span>
                <input type="checkbox" className="rounded border-secondary-300 text-primary-600" defaultChecked />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Notification Preferences</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg">
            <div>
              <h4 className="font-medium text-secondary-900">Email Notifications</h4>
              <p className="text-sm text-secondary-600">Receive updates via email</p>
            </div>
            <input
              type="checkbox"
              checked={settings.preferences.notifications.email}
              onChange={(e) => setSettings({
                ...settings,
                preferences: {
                  ...settings.preferences,
                  notifications: { ...settings.preferences.notifications, email: e.target.checked }
                }
              })}
              className="rounded border-secondary-300 text-primary-600"
            />
          </div>
          
          <div className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg">
            <div>
              <h4 className="font-medium text-secondary-900">Push Notifications</h4>
              <p className="text-sm text-secondary-600">Receive browser notifications</p>
            </div>
            <input
              type="checkbox"
              checked={settings.preferences.notifications.push}
              onChange={(e) => setSettings({
                ...settings,
                preferences: {
                  ...settings.preferences,
                  notifications: { ...settings.preferences.notifications, push: e.target.checked }
                }
              })}
              className="rounded border-secondary-300 text-primary-600"
            />
          </div>
          
          <div className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg">
            <div>
              <h4 className="font-medium text-secondary-900">AI Insights</h4>
              <p className="text-sm text-secondary-600">Get notified about new AI insights</p>
            </div>
            <input
              type="checkbox"
              checked={settings.preferences.notifications.insights}
              onChange={(e) => setSettings({
                ...settings,
                preferences: {
                  ...settings.preferences,
                  notifications: { ...settings.preferences.notifications, insights: e.target.checked }
                }
              })}
              className="rounded border-secondary-300 text-primary-600"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderDataTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Data & Privacy</h3>
        
        <div className="space-y-4">
          <div className="p-4 border border-secondary-200 rounded-lg">
            <h4 className="font-medium text-secondary-900 mb-2">Export Data</h4>
            <p className="text-sm text-secondary-600 mb-4">Download all your data including collections, requests, and insights</p>
            <button
              onClick={handleExportData}
              className="btn-secondary flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Export Data</span>
            </button>
          </div>
          
          <div className="p-4 border border-red-200 rounded-lg bg-red-50">
            <h4 className="font-medium text-red-900 mb-2">Delete Account</h4>
            <p className="text-sm text-red-600 mb-4">Permanently delete your account and all associated data</p>
            <button
              onClick={handleDeleteAccount}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete Account</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return renderProfileTab();
      case 'preferences':
        return renderPreferencesTab();
      case 'security':
        return renderSecurityTab();
      case 'ai':
        return renderAITab();
      case 'notifications':
        return renderNotificationsTab();
      case 'data':
        return renderDataTab();
      default:
        return renderProfileTab();
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-secondary-900">Settings</h2>
          <p className="text-secondary-600 mt-1">Manage your account settings and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary-50 text-primary-700 border border-primary-200'
                        : 'text-secondary-600 hover:text-secondary-900 hover:bg-secondary-50'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="card p-6">
              {renderTabContent()}
              
              <div className="flex items-center justify-end pt-6 border-t border-secondary-200 mt-6">
                <button
                  onClick={() => handleSave(activeTab)}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
