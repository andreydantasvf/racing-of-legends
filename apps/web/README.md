## Estrutura Frontend:

- `src/`: Contém o código-fonte do frontend.
  - `components/`: Componentes reutilizáveis da interface do usuário.
    - `ui/`: Componentes de interface do usuário, como botões, formulários, componentes do shadcn, etc.
  - `app/`: páginas e componentes específicos da aplicação (Next.js).
    - `<feature>/`: Componentes relacionados à feature específica.
      `_components/`: Componentes específicos da feature.
  - `guards/`: Guardas de rota para controle de acesso (caso precise).
  - `hooks/`: Hooks personalizados para lógica de negócios.
  - `lib/`: Bibliotecas e utilitários compartilhados.
  - `providers/`: Contextos e provedores para gerenciamento de estado global.
  - `services/`: Serviços para comunicação com APIs e lógica de negócios.
    - `api/`: Arquivos relacionados à comunicação com APIs (ex: axios, fetch).
    - `queries/`: Arquivos relacionados a consultas de dados, mutations, etc (ex: React Query).
  - `stores/`: Gerenciamento de estado usando Zustand ou outra biblioteca.
  - `types/`: Tipos TypeScript para a aplicação.
  - `proxy.ts`: Configurações de middlewares do Next.js 16.
