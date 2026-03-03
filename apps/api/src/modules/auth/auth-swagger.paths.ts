import type { OpenAPIObject } from '@nestjs/swagger';

const TAG = 'auth';
const COOKIE_SECURITY = [{ 'cookie-auth': [] }];

/**
 * Paths OpenAPI para as rotas gerenciadas automaticamente pelo Better Auth.
 * Mescladas manualmente no documento Swagger em main.ts pois não passam
 * pelo pipeline de controllers do NestJS.
 */
export const betterAuthPaths: OpenAPIObject['paths'] = {
  '/api/auth/sign-in/social': {
    post: {
      tags: [TAG],
      summary: 'Iniciar login OAuth (Google ou Discord)',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['provider', 'callbackURL'],
              properties: {
                provider: {
                  type: 'string',
                  enum: ['google', 'discord'],
                  example: 'google'
                },
                callbackURL: {
                  type: 'string',
                  example: 'http://localhost:3001'
                }
              }
            }
          }
        }
      },
      responses: {
        302: { description: 'Redireciona para o provider OAuth' },
        400: { description: 'Provider inválido' }
      }
    }
  },

  '/api/auth/callback/google': {
    get: {
      tags: [TAG],
      summary: 'Callback OAuth do Google (gerenciado automaticamente)',
      parameters: [
        {
          name: 'code',
          in: 'query',
          required: true,
          schema: { type: 'string' }
        },
        {
          name: 'state',
          in: 'query',
          required: true,
          schema: { type: 'string' }
        }
      ],
      responses: {
        302: {
          description: 'Redireciona para o callbackURL com sessão criada'
        },
        400: { description: 'Código OAuth inválido ou expirado' }
      }
    }
  },

  '/api/auth/callback/discord': {
    get: {
      tags: [TAG],
      summary: 'Callback OAuth do Discord (gerenciado automaticamente)',
      parameters: [
        {
          name: 'code',
          in: 'query',
          required: true,
          schema: { type: 'string' }
        },
        {
          name: 'state',
          in: 'query',
          required: true,
          schema: { type: 'string' }
        }
      ],
      responses: {
        302: {
          description: 'Redireciona para o callbackURL com sessão criada'
        },
        400: { description: 'Código OAuth inválido ou expirado' }
      }
    }
  },

  '/api/auth/get-session': {
    get: {
      tags: [TAG],
      summary: 'Retorna a sessão atual',
      security: COOKIE_SECURITY,
      responses: {
        200: {
          description: 'Sessão ativa',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  session: {
                    type: 'object',
                    properties: {
                      id: { type: 'string', example: 'ses_abc123' },
                      token: { type: 'string', example: 'tok_xyz789' },
                      userId: { type: 'string', example: 'cm9abc123' },
                      expiresAt: { type: 'string', format: 'date-time' },
                      ipAddress: {
                        type: 'string',
                        nullable: true,
                        example: '127.0.0.1'
                      },
                      userAgent: { type: 'string', nullable: true }
                    }
                  },
                  user: {
                    type: 'object',
                    properties: {
                      id: { type: 'string', example: 'cm9abc123' },
                      name: { type: 'string', example: 'John Doe' },
                      email: { type: 'string', example: 'john@example.com' },
                      image: { type: 'string', nullable: true }
                    }
                  }
                }
              }
            }
          }
        },
        401: { description: 'Sessão ausente ou expirada' }
      }
    }
  },

  '/api/auth/sign-out': {
    post: {
      tags: [TAG],
      summary: 'Encerrar a sessão atual',
      security: COOKIE_SECURITY,
      responses: {
        200: { description: 'Sessão encerrada com sucesso' },
        401: { description: 'Sessão ausente ou expirada' }
      }
    }
  },

  '/api/auth/list-sessions': {
    get: {
      tags: [TAG],
      summary: 'Listar todas as sessões ativas do usuário',
      security: COOKIE_SECURITY,
      responses: {
        200: { description: 'Lista de sessões ativas' },
        401: { description: 'Sessão ausente ou expirada' }
      }
    }
  },

  '/api/auth/revoke-session': {
    post: {
      tags: [TAG],
      summary: 'Revogar uma sessão específica',
      security: COOKIE_SECURITY,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['token'],
              properties: {
                token: { type: 'string', example: 'tok_xyz789' }
              }
            }
          }
        }
      },
      responses: {
        200: { description: 'Sessão revogada' },
        401: { description: 'Sessão ausente ou expirada' }
      }
    }
  },

  '/api/auth/revoke-other-sessions': {
    post: {
      tags: [TAG],
      summary: 'Revogar todas as sessões exceto a atual',
      security: COOKIE_SECURITY,
      responses: {
        200: { description: 'Demais sessões revogadas' },
        401: { description: 'Sessão ausente ou expirada' }
      }
    }
  }
};
