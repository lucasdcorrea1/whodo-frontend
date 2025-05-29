import { toast } from 'react-toastify';

class WebSocketService {
  constructor() {
    this.connections = new Map();
    this.reconnectAttempts = new Map();
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
    this.reconnectTimeouts = new Map();
    this.messageHandlers = new Map();
    this.processedMessages = new Set();
    this.messageTimeout = 5000;
    this.connectionStatus = new Map();
    this.userRoles = null;
    this.userId = null;
    this.pendingConnections = new Map();
    this.initializeUserData();
  }

  initializeUserData() {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user) {
        this.userId = user.id;
        this.userRoles = user.roles ? user.roles.map(role => role.name) : [];
      }
    } catch (error) {
      console.error('Erro ao inicializar dados do usuário:', error);
    }
  }

  getWebSocketUrl(type, params = {}) {
    const protocol = import.meta.env.VITE_APP_ENV === "production" ? "wss" : "ws";
    const apiUrl = import.meta.env.VITE_APP_API_KANBAN.replace(/^https?:\/\//, '');
    const baseUrl = `${protocol}://${apiUrl}ws`;

    const roles = this.userRoles ? this.userRoles.join(',') : '';
    switch (type) {
      case 'admin':
        return `${baseUrl}?group=admin&${new URLSearchParams(params).toString()}`;
      case 'geral-user':
        return `${baseUrl}?group=${roles}&user_id=${this.userId}&${new URLSearchParams(params).toString()}`;
      default:
        throw new Error('Tipo de WebSocket inválido');
    }
  }

  getConnectionId(type, params = {}) {
    return `${type}-${JSON.stringify(params)}`;
  }

  isConnecting(connectionId) {
    return this.connectionStatus.get(connectionId) === 'connecting';
  }

  isConnected(connectionId) {
    const ws = this.connections.get(connectionId);
    return ws && ws.readyState === WebSocket.OPEN;
  }

  connect(type, params = {}, messageHandler, options = {}) {
    this.initializeUserData();
    
    const connectionId = this.getConnectionId(type, params);
    
    if (options.type) {
      messageHandler.type = options.type;
    }
    if (options.shouldProcess) {
      messageHandler.shouldProcess = options.shouldProcess;
    }
    
    if (this.pendingConnections.has(connectionId)) {
      console.log(`Já existe uma conexão pendente para WebSocket ${type}`);
      return null;
    }
    
    if (!this.messageHandlers.has(connectionId)) {
      this.messageHandlers.set(connectionId, new Set());
    }
    
    this.messageHandlers.get(connectionId).add(messageHandler);
    
    const existingConnection = this.connections.get(connectionId);
    if (existingConnection && existingConnection.readyState === WebSocket.OPEN) {
      console.log(`WebSocket ${type} já está conectado, handler adicionado`);
      return existingConnection;
    }
    
    if (existingConnection) {
      try {
        existingConnection.close();
      } catch (error) {
        console.error(`Erro ao fechar conexão existente: ${error}`);
      }
      this.connections.delete(connectionId);
      this.connectionStatus.delete(connectionId);
    }
    
    if (this.reconnectTimeouts.has(connectionId)) {
      clearTimeout(this.reconnectTimeouts.get(connectionId));
      this.reconnectTimeouts.delete(connectionId);
    }
    
    this.pendingConnections.set(connectionId, true);
    this.connectionStatus.set(connectionId, 'connecting');

    try {
      const url = this.getWebSocketUrl(type, params);
      console.log(`Conectando ao WebSocket ${type}: ${url}`);
      const ws = new WebSocket(url);
      
      ws.onopen = () => {
        console.log(`Conexão WebSocket ${type} aberta`);
        this.reconnectAttempts.set(connectionId, 0);
        this.connectionStatus.set(connectionId, 'connected');
        this.pendingConnections.delete(connectionId);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(connectionId, data);
        } catch (error) {
          console.error('Erro ao processar mensagem:', error);
        }
      };

      ws.onerror = (error) => {
        console.error(`Erro no WebSocket ${type}:`, error);
        this.connectionStatus.set(connectionId, 'error');
        this.pendingConnections.delete(connectionId);
      };

      ws.onclose = () => {
        console.log(`Conexão WebSocket ${type} fechada`);
        this.connectionStatus.set(connectionId, 'closed');
        this.pendingConnections.delete(connectionId);
        this.handleReconnect(connectionId, type, params);
      };

      this.connections.set(connectionId, ws);
      return ws;
    } catch (error) {
      console.error(`Erro ao criar WebSocket ${type}:`, error);
      this.connectionStatus.set(connectionId, 'error');
      this.pendingConnections.delete(connectionId);
      return null;
    }
  }

  handleMessage(connectionId, data) {
    const messageKey = `${connectionId}-${JSON.stringify(data)}`;
    
    if (this.processedMessages.has(messageKey)) {
      console.log('Mensagem duplicada ignorada:', messageKey);
      return;
    }
    
    this.processedMessages.add(messageKey);
    
    setTimeout(() => {
      this.processedMessages.delete(messageKey);
    }, this.messageTimeout);
    
    const handlers = this.messageHandlers.get(connectionId);
    if (handlers) {
      const handlersArray = Array.from(handlers);
      
      for (const handler of handlersArray) {
        try {
          if (this.shouldProcessMessage(handler, data)) {
      handler(data);
            break;
          }
        } catch (error) {
          console.error('Erro ao executar handler:', error);
        }
      }
    }
  }

  shouldProcessMessage(handler, data) {
    if (handler.type && data.type) {
      return handler.type === data.type;
    }
    
    if (typeof handler.shouldProcess === 'function') {
      return handler.shouldProcess(data);
    }
    
    return true;
  }

  handleReconnect(connectionId, type, params) {
    if (this.isConnecting(connectionId) || this.pendingConnections.has(connectionId)) {
      return;
    }
    
    const existingConnection = this.connections.get(connectionId);
    if (existingConnection && existingConnection.readyState === WebSocket.OPEN) {
      console.log(`WebSocket ${type} já está conectado, ignorando reconexão`);
      return;
    }
    
    const attempts = this.reconnectAttempts.get(connectionId) || 0;
    
    if (attempts < this.maxReconnectAttempts) {
      if (this.reconnectTimeouts.has(connectionId)) {
        clearTimeout(this.reconnectTimeouts.get(connectionId));
      }

      const timeout = setTimeout(() => {
        console.log(`Tentando reconectar WebSocket ${type} (tentativa ${attempts + 1})`);
        this.reconnectAttempts.set(connectionId, attempts + 1);
        this.connect(type, params);
      }, this.reconnectDelay * (attempts + 1));

      this.reconnectTimeouts.set(connectionId, timeout);
    } else {
      toast.error(`Não foi possível reconectar ao WebSocket ${type}`, {
        icon: false,
        stacked: true,
        autoClose: 30000
      });
    }
  }

  disconnect(type, params = {}, messageHandler) {
    const connectionId = this.getConnectionId(type, params);
    
    const handlers = this.messageHandlers.get(connectionId);
    if (handlers) {
      handlers.delete(messageHandler);
      
      if (handlers.size === 0) {
    const ws = this.connections.get(connectionId);
    if (ws) {
          try {
      ws.close();
          } catch (error) {
            console.error(`Erro ao fechar WebSocket ${type}:`, error);
          }
      this.connections.delete(connectionId);
      this.reconnectAttempts.delete(connectionId);
      this.messageHandlers.delete(connectionId);
      this.connectionStatus.delete(connectionId);
          this.pendingConnections.delete(connectionId);
      
      if (this.reconnectTimeouts.has(connectionId)) {
        clearTimeout(this.reconnectTimeouts.get(connectionId));
        this.reconnectTimeouts.delete(connectionId);
          }
        }
      }
    }
  }

  disconnectAll() {
    this.connections.forEach(ws => {
      try {
        ws.close();
      } catch (error) {
        console.error('Erro ao fechar WebSocket:', error);
      }
    });
    this.connections.clear();
    this.reconnectAttempts.clear();
    this.messageHandlers.clear();
    this.connectionStatus.clear();
    this.pendingConnections.clear();
    
    this.reconnectTimeouts.forEach(timeout => clearTimeout(timeout));
    this.reconnectTimeouts.clear();
  }
}

export default new WebSocketService(); 