import api from 'utils/api_kanban';

class WorkspaceService {
  // Buscar todas as workspaces
  static async getWorkspaces() {
    try {
      const response = await api.get('/api/v1/workspaces');

      const workspaces = response.data.workspaces || response.data;
      workspaces.forEach((workspace, index) => {
       
        if (workspace.statusJson) {
          try {
            const parsed = JSON.parse(workspace.statusJson);
            console.log(`📋 Estrutura do statusJson da workspace ${workspace.name}:`, {
              hasStatusConfig: !!parsed.statusConfig,
              hasWorkspaceConfig: !!parsed.workspaceConfig,
              isOldFormat: !parsed.statusConfig && !parsed.workspaceConfig
            });
          } catch (e) {
            console.log(`❌ Erro ao parsear statusJson da workspace ${workspace.name}:`, e);
          }
        }
      });
      
      return workspaces;
    } catch (error) {
      console.error('❌ Erro ao buscar workspaces:', error);
      throw error;
    }
  }

  static async getWorkspaceById(id) {
    try {
      const response = await api.get(`/api/v1/workspaces/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar workspace:', error);
      throw error;
    }
  }

  static async createWorkspace(workspaceData) {
    try {

      const combinedConfig = {
        statusConfig: workspaceData.statusConfig,
        workspaceConfig: workspaceData.workspaceConfig || { isPublic: true, allowedUsers: [] }
      };
      
      const payload = {
        name: workspaceData.name,
        statusJson: JSON.stringify(combinedConfig)
      };
      
      const response = await api.post('/api/v1/workspaces', payload);
      return response.data;
    } catch (error) {
      console.error('❌ Erro ao criar workspace:', error);
      throw error;
    }
  }

  static async updateWorkspace(id, workspaceData) {
    try {

      const combinedConfig = {
        statusConfig: workspaceData.statusConfig,
        workspaceConfig: workspaceData.workspaceConfig || { isPublic: true, allowedUsers: [] }
      };
      
      const payload = {
        name: workspaceData.name,
        statusJson: JSON.stringify(combinedConfig)
      };
      
      const response = await api.put(`/api/v1/workspaces/${id}`, payload);
      return response.data;
    } catch (error) {
      console.error('❌ Erro ao atualizar workspace:', error);
      throw error;
    }
  }

  // Deletar workspace
  static async deleteWorkspace(id) {
    try {
      const response = await api.delete(`/api/v1/workspaces/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao deletar workspace:', error);
      throw error;
    }
  }

  // Aplicar configuração de workspace
  static applyWorkspaceConfig(workspace) {
    try {
      const parsedJson = JSON.parse(workspace.statusJson);
      
      // Se o JSON já tem a nova estrutura (statusConfig + workspaceConfig)
      if (parsedJson.statusConfig && parsedJson.workspaceConfig) {
        return {
          id: workspace.id,
          name: workspace.name,
          companyId: workspace.companyId,
          company: workspace.company,
          statusConfig: parsedJson.statusConfig,
          workspaceConfig: parsedJson.workspaceConfig,
          createdAt: workspace.createdAt,
          updatedAt: workspace.updatedAt
        };
      }
      
      // Se é uma workspace antiga (só tem statusConfig no JSON)
      return {
        id: workspace.id,
        name: workspace.name,
        companyId: workspace.companyId,
        company: workspace.company,
        statusConfig: parsedJson, // O JSON inteiro é o statusConfig
        workspaceConfig: { isPublic: true, allowedUsers: [] }, // Configuração padrão
        createdAt: workspace.createdAt,
        updatedAt: workspace.updatedAt
      };
    } catch (error) {
      console.error('Erro ao parsear configuração da workspace:', error);
      return null;
    }
  }

  // Verificar se usuário tem acesso à workspace
  static hasUserAccess(workspace, userId) {
    if (!workspace || !workspace.workspaceConfig) {
      return true; // Se não há configuração, assume acesso público
    }
    
    const config = workspace.workspaceConfig;
    
    // Se é pública, todos têm acesso
    if (config.isPublic) {
      return true;
    }
    
    // Se é privada, verifica se o usuário está na lista
    if (config.allowedUsers && Array.isArray(config.allowedUsers)) {
      return config.allowedUsers.includes(userId);
    }
    
    // Se não há lista de usuários permitidos, nega acesso
    return false;
  }

  // Filtrar workspaces baseado no acesso do usuário
  static filterWorkspacesByUserAccess(workspaces, userId) {
    if (!userId || !Array.isArray(workspaces)) {
      return workspaces;
    }
    
    return workspaces.filter(workspace => 
      this.hasUserAccess(workspace, userId)
    );
  }
}

export default WorkspaceService; 