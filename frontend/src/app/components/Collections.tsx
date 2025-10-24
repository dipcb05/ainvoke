'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { FolderOpen, Plus, Search, Filter, MoreVertical, Play, Edit, Trash2, Share, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Collections() {
  const dispatch = useDispatch<AppDispatch>();
  const [collections, setCollections] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [newCollection, setNewCollection] = useState({
    name: '',
    description: '',
    isPublic: false,
    tags: [],
  });
  const [newRequest, setNewRequest] = useState({
    name: '',
    method: 'GET',
    url: '',
    headers: {},
    body: '',
    params: {},
    description: '',
    tags: [],
  });

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    setIsLoading(true);
    try {
      // This would fetch collections from the API
      // const response = await fetch('/api/collections');
      // const data = await response.json();
      // setCollections(data.collections);
      
      // Mock data for now
      setCollections([
        {
          id: '1',
          name: 'User Management API',
          description: 'APIs for user authentication and management',
          isPublic: false,
          tags: ['auth', 'users'],
          requestCount: 5,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'E-commerce API',
          description: 'Product catalog and order management',
          isPublic: true,
          tags: ['products', 'orders'],
          requestCount: 12,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      toast.error('Failed to load collections');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newCollection.name.trim()) {
      toast.error('Collection name is required');
      return;
    }

    try {
      // This would create the collection via API
      toast.success('Collection created successfully');
      setShowCreateModal(false);
      setNewCollection({ name: '', description: '', isPublic: false, tags: [] });
      loadCollections();
    } catch (error) {
      toast.error('Failed to create collection');
    }
  };

  const handleDeleteCollection = async (collectionId: string) => {
    if (!confirm('Are you sure you want to delete this collection?')) {
      return;
    }

    try {
      // This would delete the collection via API
      toast.success('Collection deleted successfully');
      loadCollections();
    } catch (error) {
      toast.error('Failed to delete collection');
    }
  };

  const handleAddRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newRequest.name.trim() || !newRequest.url.trim()) {
      toast.error('Request name and URL are required');
      return;
    }

    try {
      // This would add the request to the collection via API
      toast.success('Request added to collection');
      setShowRequestModal(false);
      setNewRequest({
        name: '',
        method: 'GET',
        url: '',
        headers: {},
        body: '',
        params: {},
        description: '',
        tags: [],
      });
      loadCollections();
    } catch (error) {
      toast.error('Failed to add request');
    }
  };

  const filteredCollections = collections.filter(collection =>
    collection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    collection.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-secondary-900">Collections</h2>
            <p className="text-secondary-600 mt-1">Organize and manage your API requests</p>
          </div>
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>New Collection</span>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="card p-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
              <input
                type="text"
                placeholder="Search collections..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            
            <button className="btn-secondary flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Collections Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="h-4 bg-secondary-200 rounded mb-2"></div>
                <div className="h-3 bg-secondary-200 rounded mb-4"></div>
                <div className="h-3 bg-secondary-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCollections.map((collection) => (
              <div key={collection.id} className="card p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-primary-100 p-2 rounded-lg">
                      <FolderOpen className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-secondary-900">{collection.name}</h3>
                      <p className="text-sm text-secondary-600">{collection.requestCount} requests</p>
                    </div>
                  </div>
                  
                  <div className="relative">
                    <button className="p-1 text-secondary-400 hover:text-secondary-600">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <p className="text-sm text-secondary-600 mb-4 line-clamp-2">
                  {collection.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {collection.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-secondary-100 text-secondary-600 text-xs rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => {
                        setSelectedCollection(collection);
                        setShowRequestModal(true);
                      }}
                      className="p-1 text-primary-600 hover:text-primary-700"
                      title="Add Request"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {/* Navigate to collection */}}
                      className="p-1 text-primary-600 hover:text-primary-700"
                      title="Open Collection"
                    >
                      <Play className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {/* Edit collection */}}
                      className="p-1 text-secondary-600 hover:text-secondary-700"
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCollection(collection.id)}
                      className="p-1 text-red-600 hover:text-red-700"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-secondary-200">
                  <div className="flex items-center justify-between text-xs text-secondary-500">
                    <span>
                      {collection.isPublic ? 'Public' : 'Private'}
                    </span>
                    <span>
                      Updated {new Date(collection.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredCollections.length === 0 && (
          <div className="text-center py-12">
            <FolderOpen className="h-12 w-12 mx-auto mb-4 text-secondary-300" />
            <h3 className="text-lg font-medium text-secondary-900 mb-2">
              {searchTerm ? 'No collections found' : 'No collections yet'}
            </h3>
            <p className="text-secondary-600 mb-6">
              {searchTerm 
                ? 'Try adjusting your search terms'
                : 'Create your first collection to organize your API requests'
              }
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary flex items-center space-x-2 mx-auto"
              >
                <Plus className="h-4 w-4" />
                <span>Create Collection</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Create Collection Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-secondary-900">Create Collection</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-secondary-400 hover:text-secondary-600"
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleCreateCollection} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">
                  Collection Name
                </label>
                <input
                  type="text"
                  value={newCollection.name}
                  onChange={(e) => setNewCollection({ ...newCollection, name: e.target.value })}
                  className="input-field"
                  placeholder="My API Collection"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">
                  Description
                </label>
                <textarea
                  value={newCollection.description}
                  onChange={(e) => setNewCollection({ ...newCollection, description: e.target.value })}
                  className="input-field"
                  rows={3}
                  placeholder="Describe what this collection contains..."
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={newCollection.isPublic}
                  onChange={(e) => setNewCollection({ ...newCollection, isPublic: e.target.checked })}
                  className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                />
                <label htmlFor="isPublic" className="text-sm text-secondary-700">
                  Make this collection public
                </label>
              </div>
              
              <div className="flex items-center justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Collection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Request Modal */}
      {showRequestModal && selectedCollection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-secondary-900">
                Add Request to {selectedCollection.name}
              </h3>
              <button
                onClick={() => setShowRequestModal(false)}
                className="text-secondary-400 hover:text-secondary-600"
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleAddRequest} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Request Name
                  </label>
                  <input
                    type="text"
                    value={newRequest.name}
                    onChange={(e) => setNewRequest({ ...newRequest, name: e.target.value })}
                    className="input-field"
                    placeholder="Get Users"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Method
                  </label>
                  <select
                    value={newRequest.method}
                    onChange={(e) => setNewRequest({ ...newRequest, method: e.target.value })}
                    className="input-field"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                    <option value="PATCH">PATCH</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">
                  URL
                </label>
                <input
                  type="url"
                  value={newRequest.url}
                  onChange={(e) => setNewRequest({ ...newRequest, url: e.target.value })}
                  className="input-field"
                  placeholder="https://api.example.com/users"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">
                  Description
                </label>
                <textarea
                  value={newRequest.description}
                  onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                  className="input-field"
                  rows={2}
                  placeholder="Describe what this request does..."
                />
              </div>
              
              <div className="flex items-center justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Add Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
