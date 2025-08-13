// Utility to check and setup Ollama installation and required models

// CORS proxy to bypass cross-origin issues
const CORS_PROXY = 'https://cors-anywhere.herokuapp.com/';
const OLLAMA_BASE = 'http://localhost:11434';

// Get the host computer's IP for local network access
function getHostIP() {
  // If running from file:// (Electron packaged app), treat as localhost
  if (window.location.protocol === 'file:') {
    return 'localhost';
  }
  // Extract IP from current URL if we're on local network
  const currentHost = window.location.hostname;
  if (currentHost.startsWith('192.168.') || 
      currentHost.startsWith('10.') || 
      currentHost.startsWith('172.')) {
    return currentHost;
  }
  return 'localhost';
}

/**
 * Make a request to Ollama with CORS handling
 * @param {string} endpoint
 * @param {object} options
 * @returns {Promise<Response>}
 */
async function ollamaRequest(endpoint, options = {}) {
  // Use the host IP instead of localhost when on local network
  const hostIP = getHostIP();
  const baseUrl = hostIP === 'localhost' ? OLLAMA_BASE : `http://${hostIP}:11434`;
  const url = `${baseUrl}${endpoint}`;
  
  // Check if we're on localhost or local network
  const isLocalhost =
    window.location.protocol === 'file:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.startsWith('192.168.') ||
    window.location.hostname.startsWith('10.') ||
    window.location.hostname.startsWith('172.');

  // Always use direct fetch for localhost and local network
  if (isLocalhost) {
    console.log('[Ollama] Direct request to:', url);
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    if (response.status === 403) {
      const errorText = await response.text();
      console.error('[Ollama] 403 Forbidden (Direct):', url, errorText);
    }
    return response;
  } else {
    // Use CORS proxy for dev tunnels (but remove Origin header)
    const proxyUrl = `${CORS_PROXY}${url}`;
    console.log('[Ollama] Proxy request to:', proxyUrl);
    const { headers, ...restOptions } = options;
    const response = await fetch(proxyUrl, {
      ...restOptions,
      headers: {
        'Content-Type': 'application/json',
        ...(headers || {}),
        // Do NOT set Origin header
      },
    });
    if (response.status === 403) {
      const errorText = await response.text();
      console.error('[Ollama] 403 Forbidden (Proxy):', proxyUrl, errorText);
    }
    return response;
  }
}

/**
 * Check if Ollama is installed and running
 * @returns {Promise<boolean>}
 */
export async function checkOllamaInstallation() {
  try {
    const response = await ollamaRequest('/api/tags', {
      method: 'GET',
    });
    return response.ok;
  } catch (error) {
    console.log('Ollama not running:', error);
    
    // Try with CORS proxy as fallback
    try {
      const proxyUrl = `${CORS_PROXY}${OLLAMA_BASE}/api/tags`;
      const proxyResponse = await fetch(proxyUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Origin': window.location.origin,
        },
      });
      return proxyResponse.ok;
    } catch (proxyError) {
      console.log('Ollama not accessible even with proxy:', proxyError);
      return false;
    }
  }
}

/**
 * Check if required models are installed
 * @returns {Promise<{mistral: boolean, allMinilm: boolean}>}
 */
export async function checkRequiredModels() {
  try {
    const response = await ollamaRequest('/api/tags', {
      method: 'GET',
    });
    
    if (!response.ok) {
      console.error('Failed to get models list:', response.status);
      return { mistral: false, allMinilm: false };
    }
    
    const data = await response.json();
    console.log('Available models:', data);
    
    const models = data.models || [];
    
    const mistral = models.some(model => 
      model.name === 'mistral:latest' || 
      model.name === 'mistral' ||
      model.name.includes('mistral')
    );
    
    const allMinilm = models.some(model => 
      model.name === 'all-minilm:latest' || 
      model.name === 'all-minilm' ||
      model.name.includes('all-minilm')
    );
    
    console.log('Model check - Mistral:', mistral, 'All-MiniLM:', allMinilm);
    return { mistral, allMinilm };
  } catch (error) {
    console.error('Error checking models:', error);
    return { mistral: false, allMinilm: false };
  }
}

/**
 * Pull a model from Ollama
 * @param {string} modelName
 * @returns {Promise<boolean>}
 */
export async function pullModel(modelName) {
  try {
    console.log(`Pulling model: ${modelName}`);
    
    // First, try to check if model exists
    const checkResponse = await ollamaRequest('/api/show', {
      method: 'POST',
      body: JSON.stringify({ name: modelName }),
    });
    
    if (checkResponse.ok) {
      console.log(`Model ${modelName} already exists`);
      return true;
    }
    
    // Pull the model
    const response = await ollamaRequest('/api/pull', {
      method: 'POST',
      body: JSON.stringify({ name: modelName }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Failed to pull model ${modelName}:`, response.status, errorText);
      throw new Error(`Failed to pull model: ${modelName} - ${response.status}`);
    }
    
    // Wait for the pull to complete
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter(line => line.trim());
      
      for (const line of lines) {
        try {
          const data = JSON.parse(line);
          if (data.status === 'success') {
            console.log(`Successfully pulled model: ${modelName}`);
            return true;
          }
        } catch (e) {
          // Ignore non-JSON lines
        }
      }
    }
    
    console.log(`Successfully pulled model: ${modelName}`);
    return true;
  } catch (error) {
    console.error(`Error pulling model ${modelName}:`, error);
    return false;
  }
}

/**
 * Setup Ollama and required models
 * @returns {Promise<{success: boolean, message: string}>}
 */
export async function setupOllama() {
  try {
    console.log('Starting Ollama setup...');
    
    // Check if Ollama is running
    const isOllamaRunning = await checkOllamaInstallation();
    console.log('Ollama running:', isOllamaRunning);
    
    if (!isOllamaRunning) {
      return {
        success: false,
        message: 'Ollama is not running. Please install and start Ollama first:\n\n1. Visit https://ollama.ai\n2. Download and install Ollama\n3. Start Ollama\n4. Refresh this page'
      };
    }
    
    // Check required models
    const { mistral, allMinilm } = await checkRequiredModels();
    console.log('Model status - Mistral:', mistral, 'All-MiniLM:', allMinilm);
    
    if (!mistral) {
      console.log('Pulling mistral:latest...');
      const mistralSuccess = await pullModel('mistral:latest');
      if (!mistralSuccess) {
        return {
          success: false,
          message: 'Failed to pull mistral:latest model. Please check your internet connection and try again.'
        };
      }
    }
    
    if (!allMinilm) {
      console.log('Pulling all-minilm:latest...');
      const allMinilmSuccess = await pullModel('all-minilm:latest');
      if (!allMinilmSuccess) {
        return {
          success: false,
          message: 'Failed to pull all-minilm:latest model. Please check your internet connection and try again.'
        };
      }
    }
    
    return {
      success: true,
      message: 'Ollama setup complete! All required models are ready.'
    };
    
  } catch (error) {
    console.error('Setup error:', error);
    return {
      success: false,
      message: `Setup failed: ${error.message}`
    };
  }
}

/**
 * Get setup status and instructions
 * @returns {Promise<{status: string, instructions: string}>}
 */
export async function getSetupStatus() {
  try {
    const isOllamaRunning = await checkOllamaInstallation();
    console.log('Ollama running check:', isOllamaRunning);
    
    if (!isOllamaRunning) {
      return {
        status: 'not-installed',
        instructions: 'Ollama is not installed or not running. Please install Ollama from https://ollama.ai and start it.'
      };
    }
    
    const { mistral, allMinilm } = await checkRequiredModels();
    console.log('Model check result:', { mistral, allMinilm });
    
    if (!mistral || !allMinilm) {
      return {
        status: 'models-missing',
        instructions: 'Some required models are missing. Click "Setup Ollama" to download them.'
      };
    }
    
    return {
      status: 'ready',
      instructions: 'All systems ready! You can now upload resumes and match job descriptions.'
    };
  } catch (error) {
    console.error('Status check error:', error);
    return {
      status: 'error',
      instructions: 'Error checking setup status. Please try again.'
    };
  }
} 