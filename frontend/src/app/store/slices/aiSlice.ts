import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface AIProvider {
  id: string;
  name: string;
  type: 'openai' | 'anthropic' | 'google' | 'azure' | 'custom';
  apiKey: string;
  baseUrl?: string;
  model?: string;
  isActive: boolean;
  createdAt: string;
}

export interface AIInsight {
  id: string;
  type: 'explanation' | 'suggestion' | 'sdk' | 'test';
  content: string;
  confidence: number;
  provider: string;
  createdAt: string;
}

export interface AIState {
  providers: AIProvider[];
  activeProvider: AIProvider | null;
  insights: AIInsight[];
  isGenerating: boolean;
  error: string | null;
  isConnected: boolean;
}

const initialState: AIState = {
  providers: [],
  activeProvider: null,
  insights: [],
  isGenerating: false,
  error: null,
  isConnected: false,
};

// Async thunks
export const addAIProvider = createAsyncThunk(
  'ai/addProvider',
  async (provider: Omit<AIProvider, 'id' | 'createdAt'>, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/ai/providers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(provider),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add AI provider');
      }

      const data = await response.json();
      return data.provider;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to add AI provider');
    }
  }
);

export const testAIProvider = createAsyncThunk(
  'ai/testProvider',
  async (providerId: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/ai/providers/${providerId}/test`, {
        method: 'POST',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to test AI provider');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to test AI provider');
    }
  }
);

export const generateInsight = createAsyncThunk(
  'ai/generateInsight',
  async (params: {
    type: 'explanation' | 'suggestion' | 'sdk' | 'test';
    request: any;
    response: any;
    context?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to generate insight');
      }

      const data = await response.json();
      return data.insight;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to generate insight');
    }
  }
);

export const getInsights = createAsyncThunk(
  'ai/getInsights',
  async (requestId: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/ai/insights/${requestId}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get insights');
      }

      const data = await response.json();
      return data.insights;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to get insights');
    }
  }
);

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    setActiveProvider: (state, action: PayloadAction<AIProvider | null>) => {
      state.activeProvider = action.payload;
      state.isConnected = action.payload !== null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearInsights: (state) => {
      state.insights = [];
    },
    removeInsight: (state, action: PayloadAction<string>) => {
      state.insights = state.insights.filter(insight => insight.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addAIProvider.pending, (state) => {
        state.isGenerating = true;
        state.error = null;
      })
      .addCase(addAIProvider.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.providers.push(action.payload);
        state.error = null;
      })
      .addCase(addAIProvider.rejected, (state, action) => {
        state.isGenerating = false;
        state.error = action.payload as string;
      })
      .addCase(testAIProvider.pending, (state) => {
        state.isGenerating = true;
        state.error = null;
      })
      .addCase(testAIProvider.fulfilled, (state) => {
        state.isGenerating = false;
        state.isConnected = true;
        state.error = null;
      })
      .addCase(testAIProvider.rejected, (state, action) => {
        state.isGenerating = false;
        state.isConnected = false;
        state.error = action.payload as string;
      })
      .addCase(generateInsight.pending, (state) => {
        state.isGenerating = true;
        state.error = null;
      })
      .addCase(generateInsight.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.insights.push(action.payload);
        state.error = null;
      })
      .addCase(generateInsight.rejected, (state, action) => {
        state.isGenerating = false;
        state.error = action.payload as string;
      })
      .addCase(getInsights.fulfilled, (state, action) => {
        state.insights = action.payload;
      });
  },
});

export const {
  setActiveProvider,
  clearError,
  clearInsights,
  removeInsight,
} = aiSlice.actions;

export default aiSlice.reducer;
