import { toast } from 'react-toastify';
import AuthUserService from './AuthUserService';

class WebSocketService {
  constructor() {
    this.connections = new Map();
    this.reconnectAttempts = new Map();
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
    this.reconnectTimeouts = new Map();
    this.messageHandlers = new Map();
    this.processedMessages = new Set();
    this.messageTimeout = 5000; // 5 segundos para considerar uma mensagem como "processada"
    this.connectionStatus = new Map(); // Para rastrear o status de cada conexão
    this.userRoles = null;
    this.userId = null;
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

    switch (type) {
      case 'general':
        // Conecta com base nos roles do usuário
        const roles = this.userRoles ? this.userRoles.join(',') : '';
        return `${baseUrl}?group=${roles}&role=user`;
      case 'user':
        // Conecta com base no ID do usuário
        return `${baseUrl}?user=${this.userId}`;
      case 'custom':
        // Conecta com parâmetros personalizados
        return `${baseUrl}?${new URLSearchParams(params).toString()}`;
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

  connect(type, params = {}, messageHandler) {
    // Atualiza os dados do usuário antes de conectar
    this.initializeUserData();
    
    const connectionId = this.getConnectionId(type, params);
    
    // Se já está conectando, não tenta conectar novamente
    if (this.isConnecting(connectionId)) {
      console.log(`Já está tentando conectar ao WebSocket ${type}`);
      return null;
    }
    
    // Se já está conectado, apenas atualiza o handler
    if (this.isConnected(connectionId)) {
      console.log(`WebSocket ${type} já está conectado, atualizando handler`);
      this.messageHandlers.set(connectionId, messageHandler);
      return this.connections.get(connectionId);
    }
    
    // Armazena o handler para esta conexão
    this.messageHandlers.set(connectionId, messageHandler);
    
    // Marca como conectando
    this.connectionStatus.set(connectionId, 'connecting');
    
    // Limpa qualquer timeout de reconexão pendente
    if (this.reconnectTimeouts.has(connectionId)) {
      clearTimeout(this.reconnectTimeouts.get(connectionId));
      this.reconnectTimeouts.delete(connectionId);
    }

    try {
      const url = this.getWebSocketUrl(type, params);
      console.log(`Conectando ao WebSocket ${type}: ${url}`);
      const ws = new WebSocket(url);
      
      ws.onopen = () => {
        console.log(`Conexão WebSocket ${type} aberta`);
        this.reconnectAttempts.set(connectionId, 0);
        this.connectionStatus.set(connectionId, 'connected');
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
      };

      ws.onclose = () => {
        console.log(`Conexão WebSocket ${type} fechada`);
        this.connectionStatus.set(connectionId, 'closed');
        this.handleReconnect(connectionId, type, params);
      };

      this.connections.set(connectionId, ws);
      return ws;
    } catch (error) {
      console.error(`Erro ao criar WebSocket ${type}:`, error);
      this.connectionStatus.set(connectionId, 'error');
      return null;
    }
  }

  handleMessage(connectionId, data) {
    // Cria uma chave única para a mensagem
    const messageKey = `${connectionId}-${JSON.stringify(data)}`;
    
    // Verifica se a mensagem já foi processada recentemente
    if (this.processedMessages.has(messageKey)) {
      console.log('Mensagem duplicada ignorada:', messageKey);
      return;
    }
    
    // Marca a mensagem como processada
    this.processedMessages.add(messageKey);
    
    // Remove a mensagem do conjunto após um tempo
    setTimeout(() => {
      this.processedMessages.delete(messageKey);
    }, this.messageTimeout);
    
    // Processa a mensagem
    const handler = this.messageHandlers.get(connectionId);
    if (handler) {
      handler(data);
    }
  }

  handleReconnect(connectionId, type, params) {
    // Se já está tentando reconectar, não faz nada
    if (this.isConnecting(connectionId)) {
      return;
    }
    
    const attempts = this.reconnectAttempts.get(connectionId) || 0;
    
    if (attempts < this.maxReconnectAttempts) {
      // Limpa qualquer timeout anterior
      if (this.reconnectTimeouts.has(connectionId)) {
        clearTimeout(this.reconnectTimeouts.get(connectionId));
      }

      // Agenda a próxima tentativa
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

  disconnect(type, params = {}) {
    const connectionId = this.getConnectionId(type, params);
    const ws = this.connections.get(connectionId);
    
    if (ws) {
      ws.close();
      this.connections.delete(connectionId);
      this.reconnectAttempts.delete(connectionId);
      this.messageHandlers.delete(connectionId);
      this.connectionStatus.delete(connectionId);
      
      // Limpa o timeout de reconexão se existir
      if (this.reconnectTimeouts.has(connectionId)) {
        clearTimeout(this.reconnectTimeouts.get(connectionId));
        this.reconnectTimeouts.delete(connectionId);
      }
    }
  }

  disconnectAll() {
    this.connections.forEach(ws => ws.close());
    this.connections.clear();
    this.reconnectAttempts.clear();
    this.messageHandlers.clear();
    this.connectionStatus.clear();
    
    // Limpa todos os timeouts de reconexão
    this.reconnectTimeouts.forEach(timeout => clearTimeout(timeout));
    this.reconnectTimeouts.clear();
  }
}

export default new WebSocketService(); 