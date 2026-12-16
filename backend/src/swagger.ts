export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Task Management API - Everlabs',
    version: '1.0.0',
    description:
      'API RESTful para Sistema de Gestão de Tarefas estilo SCRUM/Kanban. ' +
      'Quando o banco de dados está indisponível, as rotas que dependem dele respondem 503 com uma mensagem clara.',
    contact: {
      name: 'Everlabs',
      email: 'tecnico@everlabs.com.br'
    }
  },
  servers: [
    {
      // Relative URL: the browser resolves it against the page that serves this documentation,
      // so "Try it out" calls the same server in development and in production. It used to be
      // http://localhost:3333/api, which made "Try it out" on the live docs call the visitor's
      // own computer.
      url: '/api',
      description: 'Este servidor (o mesmo endereço desta página)'
    }
  ],
  tags: [
    { name: 'Users', description: 'Gerenciamento de usuários e autenticação' },
    { name: 'Tasks', description: 'Gerenciamento de tarefas' },
    { name: 'Comments', description: 'Comentários/ocorrências nas tarefas' },
    { name: 'Files', description: 'Upload e gerenciamento de arquivos' },
    { name: 'Tags', description: 'Etiquetas para categorização de tarefas' },
    { name: 'Health', description: 'Verificação de saúde do servidor (ficam na raiz, fora do prefixo /api)' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'João Silva' },
          email: { type: 'string', format: 'email', example: 'joao@email.com' },
          role: { type: 'string', enum: ['ADMIN', 'USER'], example: 'USER' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      Task: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Implementar login' },
          description: { type: 'string', example: 'Criar tela de login com validação' },
          startDate: { type: 'string', format: 'date-time' },
          endDate: { type: 'string', format: 'date-time' },
          priority: { type: 'integer', minimum: 0, maximum: 10, example: 5 },
          status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'], example: 'TODO' },
          assigneeId: { type: 'integer', nullable: true, example: 1 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      Comment: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          content: { type: 'string', example: 'Tarefa iniciada com sucesso' },
          taskId: { type: 'integer', example: 1 },
          userId: { type: 'integer', example: 1 },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      File: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'documento.pdf' },
          taskId: { type: 'integer', example: 1 },
          userId: { type: 'integer', example: 1 },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      Tag: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'urgente' }
        }
      },
      Error: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'error' },
          message: { type: 'string', example: 'Error message' }
        }
      }
    }
  },
  paths: {
    '/users': {
      post: {
        tags: ['Users'],
        summary: 'Criar novo usuário',
        description:
          'Cadastro público de contas USER. Criar uma conta ADMIN exige o token de um administrador ' +
          'que não seja a conta de demonstração.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', minLength: 3, example: 'João Silva' },
                  email: { type: 'string', format: 'email', example: 'joao@email.com' },
                  password: { type: 'string', minLength: 6, example: '123456' },
                  role: { type: 'string', enum: ['ADMIN', 'USER'], default: 'USER' }
                }
              }
            }
          }
        },
        responses: {
          '201': { description: 'Usuário criado com sucesso' },
          '400': { description: 'Email já cadastrado ou dados inválidos' },
          '403': { description: 'Sem permissão para criar um administrador' }
        }
      },
      get: {
        tags: ['Users'],
        summary: 'Listar todos os usuários',
        security: [{ bearerAuth: [] }],
        description: 'Apenas administradores podem listar usuários',
        responses: {
          '200': { description: 'Lista de usuários' },
          '401': { description: 'Não autenticado' },
          '403': { description: 'Não autorizado (não é admin)' }
        }
      }
    },
    '/users/authenticate': {
      post: {
        tags: ['Users'],
        summary: 'Autenticar usuário (Login)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'joao@email.com' },
                  password: { type: 'string', example: '123456' }
                }
              }
            }
          }
        },
        responses: {
          '200': { description: 'Login realizado com sucesso' },
          '401': { description: 'Email ou senha incorretos' }
        }
      }
    },
    '/users/me': {
      get: {
        tags: ['Users'],
        summary: 'Obter perfil do usuário logado',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Dados do usuário' },
          '401': { description: 'Não autenticado' }
        }
      }
    },
    '/users/password': {
      put: {
        tags: ['Users'],
        summary: 'Alterar a própria senha',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['currentPassword', 'newPassword'],
                properties: {
                  currentPassword: { type: 'string' },
                  newPassword: { type: 'string', minLength: 6 }
                }
              }
            }
          }
        },
        responses: {
          '200': { description: 'Senha alterada' },
          '400': { description: 'Senha atual incorreta ou dados inválidos' },
          '403': { description: 'A conta de demonstração não pode trocar a senha' }
        }
      }
    },
    '/tasks': {
      get: {
        tags: ['Tasks'],
        summary: 'Listar tarefas',
        security: [{ bearerAuth: [] }],
        description: 'Admin vê todas as tarefas, usuário comum vê apenas as atribuídas a ele',
        responses: {
          '200': { description: 'Lista de tarefas' }
        }
      },
      post: {
        tags: ['Tasks'],
        summary: 'Criar nova tarefa',
        security: [{ bearerAuth: [] }],
        description: 'Apenas administradores podem criar tarefas',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Implementar dashboard' },
                  description: { type: 'string', example: 'Criar dashboard com gráficos' },
                  startDate: { type: 'string', format: 'date-time' },
                  endDate: { type: 'string', format: 'date-time' },
                  priority: { type: 'integer', minimum: 0, maximum: 10, example: 7 },
                  assigneeId: { type: 'integer', example: 2 }
                }
              }
            }
          }
        },
        responses: {
          '201': { description: 'Tarefa criada' },
          '403': { description: 'Não autorizado (não é admin)' }
        }
      }
    },
    '/tasks/{id}': {
      get: {
        tags: ['Tasks'],
        summary: 'Obter tarefa por ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Dados da tarefa' },
          '404': { description: 'Tarefa não encontrada' }
        }
      },
      put: {
        tags: ['Tasks'],
        summary: 'Atualizar tarefa',
        security: [{ bearerAuth: [] }],
        description: 'Apenas administradores podem editar. Envie só os campos que mudam.',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                  startDate: { type: 'string', format: 'date-time' },
                  endDate: { type: 'string', format: 'date-time' },
                  priority: { type: 'integer', minimum: 0, maximum: 10 },
                  status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'] },
                  assigneeId: { type: 'integer' }
                }
              }
            }
          }
        },
        responses: {
          '200': { description: 'Tarefa atualizada' },
          '403': { description: 'Não autorizado' },
          '404': { description: 'Tarefa não encontrada' }
        }
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Excluir tarefa',
        security: [{ bearerAuth: [] }],
        description: 'Apenas administradores podem excluir tarefas',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Tarefa excluída' },
          '403': { description: 'Não autorizado' },
          '404': { description: 'Tarefa não encontrada' }
        }
      }
    },
    '/tasks/{id}/status': {
      patch: {
        tags: ['Tasks'],
        summary: 'Atualizar status da tarefa (Kanban)',
        security: [{ bearerAuth: [] }],
        description: 'Usuários podem atualizar o status de suas tarefas atribuídas',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'] }
                }
              }
            }
          }
        },
        responses: {
          '200': { description: 'Status atualizado' },
          '403': { description: 'Não autorizado' },
          '404': { description: 'Tarefa não encontrada' }
        }
      }
    },
    '/tasks/{taskId}/comments': {
      get: {
        tags: ['Comments'],
        summary: 'Listar comentários de uma tarefa',
        security: [{ bearerAuth: [] }],
        description: 'Admin lê qualquer tarefa, usuário comum só as atribuídas a ele',
        parameters: [{ name: 'taskId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Lista de comentários' },
          '403': { description: 'Não autorizado' },
          '404': { description: 'Tarefa não encontrada' }
        }
      },
      post: {
        tags: ['Comments'],
        summary: 'Adicionar comentário/ocorrência',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'taskId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['content'],
                properties: {
                  content: { type: 'string', example: 'Iniciando análise do requisito' }
                }
              }
            }
          }
        },
        responses: {
          '201': { description: 'Comentário adicionado' },
          '403': { description: 'Não autorizado' }
        }
      }
    },
    '/comments/{id}': {
      delete: {
        tags: ['Comments'],
        summary: 'Excluir comentário',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Comentário excluído' },
          '403': { description: 'Não autorizado' },
          '404': { description: 'Comentário não encontrado' }
        }
      }
    },
    '/files/tasks/{taskId}': {
      get: {
        tags: ['Files'],
        summary: 'Listar arquivos de uma tarefa',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'taskId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'Lista de arquivos' } }
      },
      post: {
        tags: ['Files'],
        summary: 'Upload de arquivo',
        security: [{ bearerAuth: [] }],
        description: 'Imagem, PDF, Word, Excel, TXT ou CSV, até 10 MB',
        parameters: [{ name: 'taskId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: { file: { type: 'string', format: 'binary' } }
              }
            }
          }
        },
        responses: {
          '201': { description: 'Arquivo enviado' },
          '400': { description: 'Nenhum arquivo ou tipo não permitido' },
          '413': { description: 'Arquivo acima de 10 MB' }
        }
      }
    },
    '/files/{id}': {
      delete: {
        tags: ['Files'],
        summary: 'Excluir arquivo',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Arquivo excluído' },
          '404': { description: 'Arquivo não encontrado' }
        }
      }
    },
    '/files/{id}/download': {
      get: {
        tags: ['Files'],
        summary: 'Download de arquivo',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'Arquivo para download' } }
      }
    },
    '/tags': {
      get: {
        tags: ['Tags'],
        summary: 'Listar todas as tags',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Lista de tags' } }
      },
      post: {
        tags: ['Tags'],
        summary: 'Criar nova tag (Admin)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: { name: { type: 'string', example: 'urgente' } }
              }
            }
          }
        },
        responses: { '201': { description: 'Tag criada' }, '400': { description: 'Tag já existe' } }
      }
    },
    '/tags/{id}': {
      delete: {
        tags: ['Tags'],
        summary: 'Excluir tag (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'Tag excluída' } }
      }
    },
    '/tags/tasks/{taskId}/tags/{tagId}': {
      post: {
        tags: ['Tags'],
        summary: 'Adicionar tag a uma tarefa',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'taskId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'tagId', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: { '201': { description: 'Tag adicionada' } }
      },
      delete: {
        tags: ['Tags'],
        summary: 'Remover tag de uma tarefa',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'taskId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'tagId', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: { '200': { description: 'Tag removida' } }
      }
    },
    '/tags/tasks/{taskId}': {
      get: {
        tags: ['Tags'],
        summary: 'Listar tags de uma tarefa',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'taskId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': { description: 'Lista de tags da tarefa' } }
      }
    },
    '/health': {
      // The health checks live at the server root, not under /api.
      servers: [{ url: '/', description: 'Raiz do servidor' }],
      get: {
        tags: ['Health'],
        summary: 'Servidor no ar',
        description:
          'Não consulta o banco de dados, então responde na hora mesmo com o banco fora do ar. ' +
          'Serve para acordar o servidor gratuito (que dorme após 15 minutos sem acesso) e como verificação de saúde da plataforma.',
        responses: {
          '200': {
            description: 'Processo no ar',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    uptimeSeconds: { type: 'integer', example: 120, description: 'Há quantos segundos o processo está no ar' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/health/db': {
      servers: [{ url: '/', description: 'Raiz do servidor' }],
      get: {
        tags: ['Health'],
        summary: 'Banco de dados responde',
        description:
          'Executa um SELECT 1 e espera no máximo 3 segundos. Use para saber se o banco de dados está acessível ' +
          '(por exemplo, se o projeto gratuito do Supabase foi pausado por inatividade).',
        responses: {
          '200': {
            description: 'O banco respondeu a tempo',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    database: { type: 'string', example: 'up' },
                    latencyMs: { type: 'integer', example: 12, description: 'Tempo da consulta, em milissegundos' }
                  }
                }
              }
            }
          },
          '503': {
            description: 'O banco está fora do ar ou demorou demais para responder',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'error' },
                    database: { type: 'string', example: 'down' },
                    reason: { type: 'string', enum: ['timeout', 'unreachable'], example: 'timeout' },
                    latencyMs: { type: 'integer', example: 3002 }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
};
