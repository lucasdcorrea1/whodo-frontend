import React from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Grid,
  Chip,
  Divider
} from '@mui/material';

// Templates predefinidos de fluxo de trabalho
const WORKFLOW_TEMPLATES = {
  basic: {
    name: 'Básico',
    description: 'Fluxo simples para projetos pequenos',
    config: {
      todo: {
        label: 'A Fazer',
        color: '#f44336',
        backgroundColor: '#ffebee',
        order: 0
      },
      in_progress: {
        label: 'Em Progresso',
        color: '#ff9800',
        backgroundColor: '#fff3e0',
        order: 1
      },
      done: {
        label: 'Concluído',
        color: '#4caf50',
        backgroundColor: '#e8f5e8',
        order: 2
      }
    }
  },
  
  development: {
    name: 'Desenvolvimento',
    description: 'Fluxo para equipes de desenvolvimento',
    config: {
      backlog: {
        label: 'Backlog',
        color: '#607d8b',
        backgroundColor: '#eceff1',
        order: 0
      },
      todo: {
        label: 'A Fazer',
        color: '#f44336',
        backgroundColor: '#ffebee',
        order: 1
      },
      in_progress: {
        label: 'Em Desenvolvimento',
        color: '#ff9800',
        backgroundColor: '#fff3e0',
        order: 2
      },
      review: {
        label: 'Em Revisão',
        color: '#2196f3',
        backgroundColor: '#e3f2fd',
        order: 3
      },
      testing: {
        label: 'Em Teste',
        color: '#9c27b0',
        backgroundColor: '#f3e5f5',
        order: 4
      },
      done: {
        label: 'Concluído',
        color: '#4caf50',
        backgroundColor: '#e8f5e8',
        order: 5
      }
    }
  },

  marketing: {
    name: 'Marketing',
    description: 'Fluxo para campanhas de marketing',
    config: {
      ideation: {
        label: 'Ideação',
        color: '#ffc107',
        backgroundColor: '#fffde7',
        order: 0
      },
      planning: {
        label: 'Planejamento',
        color: '#ff9800',
        backgroundColor: '#fff3e0',
        order: 1
      },
      creation: {
        label: 'Criação',
        color: '#2196f3',
        backgroundColor: '#e3f2fd',
        order: 2
      },
      approval: {
        label: 'Aprovação',
        color: '#9c27b0',
        backgroundColor: '#f3e5f5',
        order: 3
      },
      execution: {
        label: 'Execução',
        color: '#ff5722',
        backgroundColor: '#fbe9e7',
        order: 4
      },
      analysis: {
        label: 'Análise',
        color: '#4caf50',
        backgroundColor: '#e8f5e8',
        order: 5
      }
    }
  },

  support: {
    name: 'Suporte',
    description: 'Fluxo para atendimento ao cliente',
    config: {
      new: {
        label: 'Novo',
        color: '#f44336',
        backgroundColor: '#ffebee',
        order: 0
      },
      assigned: {
        label: 'Atribuído',
        color: '#ff9800',
        backgroundColor: '#fff3e0',
        order: 1
      },
      in_progress: {
        label: 'Em Andamento',
        color: '#2196f3',
        backgroundColor: '#e3f2fd',
        order: 2
      },
      waiting_customer: {
        label: 'Aguardando Cliente',
        color: '#9c27b0',
        backgroundColor: '#f3e5f5',
        order: 3
      },
      resolved: {
        label: 'Resolvido',
        color: '#4caf50',
        backgroundColor: '#e8f5e8',
        order: 4
      },
      closed: {
        label: 'Fechado',
        color: '#607d8b',
        backgroundColor: '#eceff1',
        order: 5
      }
    }
  },

  sales: {
    name: 'Vendas',
    description: 'Fluxo para pipeline de vendas',
    config: {
      lead: {
        label: 'Lead',
        color: '#ffc107',
        backgroundColor: '#fffde7',
        order: 0
      },
      qualified: {
        label: 'Qualificado',
        color: '#ff9800',
        backgroundColor: '#fff3e0',
        order: 1
      },
      proposal: {
        label: 'Proposta',
        color: '#2196f3',
        backgroundColor: '#e3f2fd',
        order: 2
      },
      negotiation: {
        label: 'Negociação',
        color: '#9c27b0',
        backgroundColor: '#f3e5f5',
        order: 3
      },
      closed_won: {
        label: 'Fechado - Ganho',
        color: '#4caf50',
        backgroundColor: '#e8f5e8',
        order: 4
      },
      closed_lost: {
        label: 'Fechado - Perdido',
        color: '#f44336',
        backgroundColor: '#ffebee',
        order: 5
      }
    }
  }
};

const WorkflowTemplates = ({ open, onClose, onSelectTemplate }) => {
  const handleSelectTemplate = (templateKey) => {
    const template = WORKFLOW_TEMPLATES[templateKey];
    onSelectTemplate(template.config);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Typography variant="h5" component="div">
          Templates de Fluxo de Trabalho
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Escolha um template predefinido para começar rapidamente
        </Typography>
      </DialogTitle>
      
      <DialogContent>
        <Grid container spacing={3}>
          {Object.entries(WORKFLOW_TEMPLATES).map(([key, template]) => (
            <Grid item xs={12} md={6} key={key}>
              <Card 
                sx={{ 
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': {
                    boxShadow: 4,
                    transform: 'translateY(-2px)',
                    transition: 'all 0.2s ease'
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" gutterBottom>
                    {template.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {template.description}
                  </Typography>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Typography variant="subtitle2" gutterBottom>
                    Status inclusos:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {Object.entries(template.config)
                      .sort(([, a], [, b]) => a.order - b.order)
                      .map(([statusId, status]) => (
                        <Chip
                          key={statusId}
                          label={status.label}
                          size="small"
                          sx={{
                            backgroundColor: status.backgroundColor,
                            color: status.color,
                            fontWeight: 'bold'
                          }}
                        />
                      ))}
                  </Box>
                </CardContent>
                
                <CardActions>
                  <Button 
                    fullWidth 
                    variant="contained"
                    onClick={() => handleSelectTemplate(key)}
                  >
                    Usar Este Template
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
      </DialogActions>
    </Dialog>
  );
};

WorkflowTemplates.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSelectTemplate: PropTypes.func.isRequired,
};

export default WorkflowTemplates; 