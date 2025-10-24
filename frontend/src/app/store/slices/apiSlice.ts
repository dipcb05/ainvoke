import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface ApiRequest {
  id: string;
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  headers: Record<string, string>;
  body?: string;
  params: Record<string, string>;
  auth?: {
    type: 'none' | 'bearer' | 'basic' | 'apikey';
    token?: string;
    username?: string;
    password?: string;
    key?: string;
    value?: string;
  };
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  data: any;
  duration: number;
  size: number;
}

export interface ApiCollection {
  id: string;
  name: string;
  description?: string;
  requests: ApiRequest[];
  createdAt: string;
  updatedAt: string;
}

interface ApiState {
  collections: ApiCollection[];
  currentRequest: ApiRequest | null;
  currentResponse: ApiResponse | null;
  isLoading: boolean;
  error: string | null;
  history: Array<{
    id: string;
    request: ApiRequest;
    response: ApiResponse;
    timestamp: string;
  }>;
}

const initialState: ApiState = {
  collections: [],
  currentRequest: null,
  currentResponse: null,
  isLoading: false,
  error: null,
  history: [],
};

// Async thunks
export const executeRequest = createAsyncThunk(
  'api/executeRequest',
  async (request: ApiRequest, { rejectWithValue }) => {
    try {
      const startTime = Date.now();
      
      const response = await fetch(request.url, {
        method: request.method,
        headers: request.headers,
        body: request.body,
      });

      const endTime = Date.now();
      const duration = endTime - startTime;

      const responseData = await response.text();
      let parsedData;
      try {
        parsedData = JSON.parse(responseData);
      } catch {
        parsedData = responseData;
      }

      const responseHeaders: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });

      const responseObj: ApiResponse = {
        status: response.status,
        statusText: response.statusText,
        headers: responseHeaders,
        data: parsedData,
        duration,
        size: new Blob([responseData]).size,
      };

      return { request, response: responseObj };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unknown error');
    }
  }
);

export const saveCollection = createAsyncThunk(
  'api/saveCollection',
  async (collection: Omit<ApiCollection, 'id' | 'createdAt' | 'updatedAt'>) => {
    // This would typically make an API call to save the collection
    const newCollection: ApiCollection = {
      ...collection,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return newCollection;
  }
);

const apiSlice = createSlice({
  name: 'api',
  initialState,
  reducers: {
    setCurrentRequest: (state, action: PayloadAction<ApiRequest>) => {
      state.currentRequest = action.payload;
    },
    updateRequest: (state, action: PayloadAction<Partial<ApiRequest>>) => {
      if (state.currentRequest) {
        state.currentRequest = { ...state.currentRequest, ...action.payload };
      }
    },
    clearResponse: (state) => {
      state.currentResponse = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    addToHistory: (state, action: PayloadAction<{ request: ApiRequest; response: ApiResponse }>) => {
      const historyItem = {
        id: Date.now().toString(),
        request: action.payload.request,
        response: action.payload.response,
        timestamp: new Date().toISOString(),
      };
      state.history.unshift(historyItem);
      // Keep only last 100 history items
      if (state.history.length > 100) {
        state.history = state.history.slice(0, 100);
      }
    },
    clearHistory: (state) => {
      state.history = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(executeRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(executeRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentResponse = action.payload.response;
        state.error = null;
      })
      .addCase(executeRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(saveCollection.fulfilled, (state, action) => {
        state.collections.push(action.payload);
      });
  },
});

export const {
  setCurrentRequest,
  updateRequest,
  clearResponse,
  clearError,
  addToHistory,
  clearHistory,
} = apiSlice.actions;

export default apiSlice.reducer;
