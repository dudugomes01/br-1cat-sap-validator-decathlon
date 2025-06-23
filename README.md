# br-1cat-lambda-template
Template AWS lambda para aplicações do projeto One Catalog BR

Esse repositório é um template de como iremos desenvolver as aplicações para o projeto.  
Para iniciar uma nova aplicação clique em usar template ali em cima 👆   
Fique a vontade para otimizar e melhorar esse repositório com tudo que venha facilitar a criação de uma nova aplicação lambda.  
Abaixo você encontra uma breve definição do que é cada arquivo.  

## Stack

### Core
- **TypeScript**: Linguagem principal com tipagem estática
- **Node.js 20.x**: Runtime da Lambda
- **Prisma ORM**: ORM para PostgreSQL com suporte a migrations e tipos
- **AWS SDK v3**: Clientes AWS modernos e modulares
- **AWS SAM**: Framework para desenvolvimento e deploy serverless

### Testing & Quality
- **Jest**: Framework de testes
- **jest-mock-extended**: Mocking type-safe para TypeScript
- **MSW (Mock Service Worker)**: Interceptação de requisições HTTP em testes
- **aws-sdk-client-mock**: Mocking de clientes AWS SDK v3
- **@faker-js/faker**: Geração de dados de teste
- **Codecov**: Relatórios de cobertura de código

## Estrutura do Projeto

```
br-1cat-lambda-template/
├── src/
│   ├── handlers/     # Manipuladores Lambda
│   ├── services/     # Lógica de negócios
│   ├── lib/          # Bibliotecas compartilhadas
│   └── types/        # Tipos TypeScript
├── tests/
│   ├── unit/         # Testes unitários
│   └── integration/  # Testes de integração
└── prisma/           # Schema e migrations
```

## Configuração do Ambiente

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

3. Gere o Prisma Client:
```bash
npm run prisma:generate
```

## Desenvolvimento Local

### SAM Local

1. Inicie a função com eventos SQS:
```bash
npm run local:invoke:mySQSHandler
```

2. Inicie a API local:
```bash
npm run local:start-api
```

### Testes

#### Jest Runner no VSCode

1. Instale a extensão "Jest Runner"
2. Clique no botão "Run" ao lado de cada teste
3. Use os comandos:
   - `Run` - Executa teste específico
   - `Debug` - Depura teste específico

#### Comandos de Teste

```bash
npm test              # Executa todos os testes
npm run test:watch   # Modo watch
npm run test:cov     # Relatório de cobertura
```

## CI/CD

### GitHub Actions Workflows

1. **deploy_dev.yml**
   - Deploy para ambiente de desenvolvimento
   - Trigger: push em branches `rc*` e `release`
   - Requer secrets: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`

2. **deploy.yml**
   - Deploy para produção
   - Trigger: tags com prefixo `v*`
   - Exemplo: `v1.0.0`

3. **test.yml**
   - Executa testes unitários
   - Trigger: PRs e pushes para main

4. **coverage.yml**
   - Gera e publica relatório de cobertura para o github pages

## Comandos Principais

```bash
npm run build       # Compila TypeScript e gera Prisma Client
npm run deploy      # Deploy via SAM (guiado)
npm run lint        # Executa ESLint
```

## Environment Variables

- `DATABASE_URL`: URL de conexão PostgreSQL
- `SQS_QUEUE_URL`: URL da fila SQS
- `AWS_REGION`: Região AWS
- `LOG_LEVEL`: Nível de log (debug|info|warn|error)

## Boas Práticas

1. **Testes**
   - Mantenha cobertura > 80%
   - Use fixtures e factories
   - Mock dependências externas

2. **Commits**
   - Use commits semânticos
   - Exemplo: `feat: adiciona validação de mensagem SQS`

3. **Branches**
   - Feature: `feature/nome-da-feature`
   - Release Candidate: `rc1.0.0`
   - Release: `release`

## Troubleshooting

### Prisma + Lambda

1. **Erro de Engine Binary**
   - Verifique `binaryTarget` no schema.prisma
   - Use `rhel-openssl-3.0.x` para Node.js 20

2. **Conexões DB**
   - Use `?connection_limit=1` na DATABASE_URL
   - Configure `pooling` adequadamente

### SAM Local

1. **Timeout Local**
   - Ajuste em template.yaml: `Timeout: 29`
   - Use `AWS_SAM_LOCAL=true`

2. **Debug**
   - Port: 5858 default
   - Use `--debug-port` para customizar

## Links Úteis

- [Prisma + Lambda Docs](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-aws-lambda)
- [AWS SAM CLI Docs](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-command-reference.html)
- [Jest Docs](https://jestjs.io/docs/getting-started)
