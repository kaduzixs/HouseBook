# The Magic House

**Biblioteca pessoal e ambiente de leitura digital com uma ambientação gótica e mágica inspirada nas quatro casas de Hogwarts.**

O projeto, cujo nome técnico/repositório é **HouseBook**, oferece cadastro e autenticação de usuários, descoberta de livros, biblioteca individual, leitura digital, acompanhamento de progresso e avaliações da comunidade. A interface pública utiliza a marca **The Magic House**.

> **Autoria:** projeto idealizado, desenvolvido e mantido pelo proprietário do repositório. Ferramentas de inteligência artificial podem ter sido utilizadas como apoio em etapas de planejamento, consulta técnica, revisão e depuração; as decisões, integração, validação e responsabilidade pelo projeto permanecem com seu desenvolvedor.

---

## Sumário

1. [Visão geral](#1-visão-geral)
2. [Funcionalidades](#2-funcionalidades)
3. [Tecnologias](#3-tecnologias)
4. [Estrutura do projeto](#4-estrutura-do-projeto)
5. [Interface, casas e acessibilidade](#5-interface-casas-e-acessibilidade)
6. [Autenticação, confirmação de e-mail e recuperação de senha](#6-autenticação-confirmação-de-e-mail-e-recuperação-de-senha)
7. [API e endpoints](#7-api-e-endpoints)
8. [Modelo de dados](#8-modelo-de-dados)
9. [Integrações externas](#9-integrações-externas)
10. [Segurança](#10-segurança)
11. [Limitação de requisições](#11-limitação-de-requisições-rate-limiting)
12. [Configuração local](#12-configuração-local)
13. [Configuração de e-mail SMTP](#13-configuração-de-e-mail-smtp)
14. [Execução e build](#14-execução-e-build)
15. [Docker](#15-docker)
16. [Testes](#16-testes)
17. [Swagger e OpenAPI](#17-swagger-e-openapi)
18. [Limitações conhecidas e recomendações](#18-limitações-conhecidas-e-recomendações)
19. [Créditos](#19-créditos)

---

## 1. Visão geral

The Magic House é uma aplicação web com frontend estático e backend Java/Spring Boot. Os dados de usuários, livros, biblioteca, leitura e avaliações são persistidos em banco relacional.

O frontend é servido pelo próprio Spring Boot a partir de `src/main/resources/static`. Não é necessário iniciar um servidor frontend separado.

## 2. Funcionalidades

### Conta e perfil

- Cadastro com nome, e-mail, senha e foto de perfil opcional.
- Confirmação do endereço de e-mail por link enviado à caixa postal.
- Login por e-mail e senha, com sessão HTTP.
- Recuperação de senha por link temporário enviado por e-mail.
- Consulta e atualização do perfil.
- Upload e exibição de foto de perfil.
- Encerramento da sessão.

### Livros e biblioteca

- Pesquisa de livros no catálogo Gutendex/Project Gutenberg.
- Exibição de livros populares.
- Inclusão de livros na biblioteca individual.
- Remoção de livros da biblioteca.
- Histórico de leituras concluídas.
- Consulta e exibição de capas, com busca externa e alternativas quando necessário.

### Leitura

- Abertura de livros e preparação do conteúdo quando disponível.
- Listagem de capítulos e consulta do conteúdo de cada capítulo.
- Importação de arquivos TXT de até 5 MB.
- Processamento e divisão do texto em capítulos/partes.
- Salvamento do capítulo e parágrafo atuais.
- Marcação de leitura como concluída.

### Comunidade

- Feed global de avaliações.
- Avaliações por livro.
- Criação, edição e exclusão da própria avaliação.
- Nota de 1 a 5 e comentário de até 2.000 caracteres, conforme validação do DTO.

## 3. Tecnologias

| Tecnologia | Utilização |
|---|---|
| Java 17 | Linguagem da aplicação |
| Spring Boot 4.1.2 | Inicialização e configuração do backend |
| Spring WebMVC | Endpoints HTTP/REST |
| Spring Security | Autenticação, sessão, autorização, CSRF e cabeçalhos de segurança |
| Spring Data JPA / Hibernate | Persistência e mapeamento objeto-relacional |
| PostgreSQL | Banco de dados de produção configurado no projeto |
| Supabase | Hospedagem PostgreSQL indicada na URL JDBC atual |
| H2 | Banco em memória usado nos testes |
| BCrypt | Hash de senhas |
| Jakarta Validation | Validação de requisições |
| Spring Mail | Envio de confirmação e recuperação de senha |
| Maven | Dependências, testes e empacotamento |
| springdoc-openapi 3.0.1 | Geração de documentação OpenAPI/Swagger |
| HTML5, CSS3 e JavaScript | Frontend sem framework JavaScript |
| Google Fonts | Fontes Cinzel, Cinzel Decorative e EB Garamond, com alternativas locais |
| Gutendex / Project Gutenberg | Catálogo e conteúdo de livros |
| Open Library | Fonte consultada para capas, com alternativas do Gutenberg |

## 4. Estrutura do projeto

```text
HouseBook/
├── src/
│   ├── main/
│   │   ├── java/HouseBook/company/
│   │   │   ├── config/       # Segurança, rate limiting, OpenAPI e exceções
│   │   │   ├── controller/   # Controllers REST
│   │   │   ├── dto/          # DTOs de entrada e saída
│   │   │   ├── enums/        # Enumerações
│   │   │   ├── model/        # Entidades e repositórios JPA
│   │   │   ├── Request/      # Objetos de requisição
│   │   │   ├── service/      # Regras de negócio e integrações
│   │   │   └── util/         # Validação, IP, capas e processamento de texto
│   │   └── resources/
│   │       ├── static/       # HTML, CSS, JavaScript e imagens
│   │       └── application.yaml
│   └── test/
│       ├── java/             # Testes unitários e de integração
│       └── resources/
│           └── application-test.yaml
├── .mvn/wrapper/             # Configuração do Maven Wrapper
├── Dockerfile
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

### Principais arquivos do frontend

| Arquivo | Responsabilidade |
|---|---|
| `static/index.html` | Página inicial, login, cadastro, confirmação e redefinição de senha |
| `static/auth.css` | Estilos da página de autenticação, temas, escudos e acessibilidade |
| `static/auth.js` | Formulários de conta, login, recuperação e preferências |
| `static/books.html` | Biblioteca, descoberta, histórico, comunidade e leitor |
| `static/books.css` | Estilos da biblioteca; importa `auth.css` |
| `static/books.js` | Interações principais da página de livros |
| `static/book-theme.js` | Sincronização de tema e preferências da página de livros |
| `static/book-app.js` | Inicialização e funcionalidades auxiliares da aplicação de livros |
| `static/review.js` | Interações com avaliações e comunidade |
| `static/scene.js` | Elementos e efeitos visuais da ambientação |
| `static/images/` | Escudos das casas, ilustrações, ícones e demais imagens |

> Os arquivos de build em `target/` são artefatos gerados. A edição deve ser feita em `src/main/`; o Maven copia os recursos para o build durante a compilação.

## 5. Interface, casas e acessibilidade

- A tela inicial de autenticação utiliza aparência escura fixa; a preferência clara antiga salva no navegador é limpa ao carregar a página.

A interface utiliza uma ambientação gótica, com molduras, ornamentos, cenário de castelo e elementos mágicos animados. A seleção da casa é feita pelo painel de acessibilidade.

| Casa | Valor `data-theme` | Brasão/animal | Paleta |
|---|---|---|---|
| Sonserina | `forest` | Serpente | Verde e prata |
| Grifinória | `ember` | Leão | Vermelho e dourado |
| Corvinal | `violet` | Águia | Azul e bronze |
| Lufa-Lufa | `ocean` | Texugo | Amarelo e preto |

Os escudos utilizados ficam em `src/main/resources/static/images/`:

- `house-slytherin.webp`
- `house-gryffindor.webp`
- `house-ravenclaw.webp`
- `house-hufflepuff.webp`

A seleção da casa altera o tema visual e a marca/brasão correspondente nos componentes que consomem essa preferência.

### Opções de acessibilidade

- Tamanho de texto padrão ou ampliado.
- Modo claro.
- Alto contraste.
- Seleção entre as quatro casas.
- Cores genéricas de destaque e opção para retornar à cor da casa.
- Link para pular ao conteúdo, foco visível e rótulos acessíveis.
- Respeito à preferência do sistema por movimento reduzido, nos efeitos contemplados pelo CSS.

### Preferências locais

As preferências visuais são mantidas no `localStorage` do navegador. Entre as chaves usadas pelo frontend estão `hb-theme`, `hb-font`, `hb-mode`, `hb-contrast` e `hb-color`. Elas não representam configurações persistidas no banco nem são sincronizadas automaticamente entre dispositivos.

## 6. Autenticação, confirmação de e-mail e recuperação de senha

A autenticação utiliza sessão HTTP do Spring Security. O cadastro exige confirmação do endereço de e-mail antes que o usuário possa entrar.

### Cadastro e confirmação

1. O usuário envia nome, e-mail, senha e, opcionalmente, foto.
2. O backend valida os dados e armazena a senha usando BCrypt.
3. A conta é criada como não verificada.
4. O sistema gera um token aleatório de confirmação e armazena somente o hash SHA-256 do token.
5. O link de confirmação é enviado ao e-mail cadastrado.
6. Ao abrir um link válido, a conta passa a ser marcada como verificada.

O token de confirmação tem validade de **24 horas** e é marcado como utilizado após a confirmação. Tokens anteriores da mesma finalidade para o usuário são substituídos quando um novo é criado.

### Recuperação de senha

1. Na tela de login, o usuário seleciona a opção de recuperação e informa o e-mail.
2. O backend responde com uma mensagem genérica, sem confirmar se o endereço está cadastrado.
3. Quando a conta existe, é criado um token aleatório de redefinição; somente o hash SHA-256 é persistido.
4. O link é enviado à caixa postal e permite cadastrar uma nova senha.
5. O token expira em **30 minutos** e só pode ser utilizado uma vez.

A nova senha passa pela mesma política de senha do cadastro. O fluxo não envia a senha atual por e-mail.

### Política de senha

A implementação em `PasswordPolicy` exige:

- Mínimo de 8 caracteres.
- Máximo de 72 bytes em UTF-8, limite relevante para BCrypt.
- Pelo menos uma letra e um número.
- Não pode ser apenas espaços.
- Rejeição de uma lista de senhas comuns.

### Endpoints públicos de conta

| Método | Endpoint | Finalidade |
|---|---|---|
| POST | `/user/register` | Criar conta e disparar confirmação |
| POST | `/user/login` | Autenticar e criar sessão |
| GET | `/user/csrf` | Obter token CSRF |
| GET | `/user/verify-email?token=...` | Validar token de confirmação |
| POST | `/user/forgot-password` | Solicitar link de redefinição |
| POST | `/user/reset-password` | Definir nova senha com token válido |

### Configuração necessária para envio real

A implementação depende de um servidor SMTP acessível. Sem credenciais e remetente válidos, a aplicação não consegue entregar as mensagens. Consulte [Configuração de e-mail SMTP](#13-configuração-de-e-mail-smtp).

`APP_BASE_URL` também deve apontar para a URL pública correta da aplicação em produção; caso contrário, os links enviados poderão apontar para `localhost`.

## 7. API e endpoints

Os endpoints abaixo refletem os mapeamentos dos controllers presentes no código.

### 7.1 Conta e autenticação — `/user`

| Método | Endpoint | Acesso | Descrição |
|---|---|---|---|
| POST | `/user/register` | Público | Cadastro via `multipart/form-data` |
| POST | `/user/login` | Público | Login por e-mail e senha; cria sessão |
| GET | `/user/csrf` | Público | Retorna token CSRF |
| GET | `/user/verify-email` | Público | Confirma o endereço por token |
| POST | `/user/forgot-password` | Público | Solicita e-mail de recuperação |
| POST | `/user/reset-password` | Público | Redefine senha com token |
| GET | `/user/me` | Sessão | Consulta dados da conta autenticada |
| GET | `/user/foto` | Sessão | Retorna foto de perfil |
| POST | `/user/profile` | Sessão | Atualiza nome e/ou foto |
| POST | `/user/logout` | Sessão | Invalida a sessão atual |

#### Cadastro — `POST /user/register`

Content-Type: `multipart/form-data`.

| Campo | Obrigatório | Regra |
|---|---:|---|
| `name` | Sim | Nome não vazio, até 100 caracteres |
| `email` | Sim | Formato de e-mail validado pela aplicação, até 254 caracteres |
| `password` | Sim | Conforme a política de senha |
| `foto` | Não | JPG, PNG ou WEBP; até 2 MB |

Respostas principais: `201 Created`, `400 Bad Request`, `409 Conflict` e `503 Service Unavailable` quando o envio do e-mail falha.

#### Login — `POST /user/login`

Parâmetros de formulário: `email` e `password`. Retorna `200 OK` e cria o cookie de sessão quando as credenciais estão corretas e o e-mail já foi confirmado. Caso contrário, retorna `401 Unauthorized`.

#### Solicitar recuperação — `POST /user/forgot-password`

Parâmetro de formulário: `email`. A resposta de sucesso é genérica para não revelar se existe uma conta associada ao endereço. O limite de requisições também se aplica.

#### Redefinir senha — `POST /user/reset-password`

Parâmetros de formulário: `token` e `password`. Tokens inexistentes, expirados ou já utilizados são rejeitados.

#### Confirmar e-mail — `GET /user/verify-email`

Parâmetro de consulta: `token`. Redireciona para a página inicial com `verified=1` quando a confirmação funciona ou `verified=0` quando o token é inválido/expirou.

#### Consultar conta — `GET /user/me`

Exemplo ilustrativo de resposta:

```json
{
  "id": 12,
  "name": "Nome do usuário",
  "email": "usuario@exemplo.com",
  "hasPhoto": true
}
```

#### Atualizar perfil — `POST /user/profile`

Content-Type: `multipart/form-data`. Campos: `name` obrigatório e `foto` opcional. A foto deve ser JPG, PNG ou WEBP, com até 2 MB.

### 7.2 Livros e biblioteca — `/api/books`

As rotas desse grupo exigem autenticação por sessão.

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/books/mine` | Lista os livros da biblioteca do usuário |
| GET | `/api/books/search` | Pesquisa na Gutendex |
| POST | `/api/books/acquire/{googleBookId}` | Adiciona livro à biblioteca |
| POST | `/api/books/history/{userBookId}` | Marca livro como concluído/histórico |
| DELETE | `/api/books/{userBookId}` | Remove livro da biblioteca |
| GET | `/api/books/cover/{googleBookId}` | Obtém imagem de capa |
| GET | `/api/books/new` | Lista seleção popular da Gutendex |

#### Pesquisa — `GET /api/books/search`

| Parâmetro | Obrigatório | Descrição |
|---|---:|---|
| `q` | Sim | Texto de pesquisa, como título, autor ou assunto |
| `language` | Não | Filtro de idioma |
| `topic` | Não | Filtro de assunto |
| `mimeType` | Não | Filtro de formato MIME |

Exemplo:

```http
GET /api/books/search?q=sherlock&language=en
```

#### Capas — `GET /api/books/cover/{googleBookId}`

Parâmetros opcionais: `title` e `author`. O backend procura uma capa externa e pode utilizar uma alternativa do Project Gutenberg. A resposta é armazenada em cache HTTP por até sete dias. A rota possui limite de requisições próprio.

### 7.3 Leitura — `/api/reader`

Todas as rotas verificam a sessão e a propriedade do livro pela conta autenticada.

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/reader/{userBookId}` | Abre o livro e retorna estado/sumário |
| GET | `/api/reader/{userBookId}/chapters` | Lista capítulos |
| GET | `/api/reader/{userBookId}/chapters/{number}` | Retorna um capítulo |
| POST | `/api/reader/{userBookId}/content` | Importa conteúdo TXT |
| PATCH | `/api/reader/{userBookId}/progress` | Atualiza progresso |
| POST | `/api/reader/{userBookId}/complete` | Marca leitura como concluída |

#### Importar TXT

`POST /api/reader/{userBookId}/content`, Content-Type `multipart/form-data`, campo obrigatório `file`. O serviço aceita arquivos `.txt` de até 5 MB. O processamento reconhece diferentes codificações de texto e tenta separar capítulos.

#### Atualizar progresso

`PATCH /api/reader/{userBookId}/progress`, Content-Type `application/json`:

```json
{
  "currentChapter": 2,
  "currentParagraph": 14
}
```

Os valores são exemplos; a validação é aplicada pelo DTO `ReadingProgressRequest`.

### 7.4 Avaliações — `/api/reviews`

As rotas exigem sessão autenticada. Operações que alteram dados também exigem token CSRF.

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/reviews/book/{bookId}` | Lista avaliações de um livro |
| GET | `/api/reviews/global` | Feed global da comunidade |
| POST | `/api/reviews/book/{bookId}` | Publica avaliação |
| PUT | `/api/reviews/{reviewId}` | Edita a própria avaliação |
| DELETE | `/api/reviews/{reviewId}` | Exclui a própria avaliação |

A avaliação aceita nota de 1 a 5 e comentário de até 2.000 caracteres. Cada usuário pode avaliar um livro uma vez; a edição e exclusão são restritas ao autor da avaliação.

## 8. Modelo de dados

As entidades JPA identificadas no projeto incluem:

| Entidade | Responsabilidade |
|---|---|
| `User` | Nome, e-mail único, senha com hash BCrypt, estado de confirmação de e-mail e foto opcional |
| `EmailActionToken` | Hash do token, finalidade (confirmação ou redefinição), expiração e instante de utilização |
| `Book` | Metadados globais do livro |
| `UserBook` | Relação entre usuário e livro, estado e progresso individual |
| `BookChapter` | Capítulos e conteúdo processado |
| `BookReview` | Nota e comentário publicados por usuário para um livro |

O Hibernate está configurado com `ddl-auto: update` no perfil principal. Para produção, recomenda-se adotar migrações versionadas em vez de depender exclusivamente da atualização automática do schema.

## 9. Integrações externas

### Gutendex

O backend consulta `https://gutendex.com` para pesquisa, seleção popular e metadados do catálogo Project Gutenberg. A disponibilidade depende do serviço externo.

### Project Gutenberg

Quando há um texto integral compatível, o backend pode baixar o conteúdo para processamento. O cliente restringe hosts aceitos a domínios do Gutenberg via HTTPS, utiliza timeouts e limita o tamanho baixado (até 20 MB, com orçamento total aproximado de 55 segundos).

### Open Library e capas

A aplicação consulta dados de capas externas e pode recorrer a capas do Gutenberg. A imagem é entregue por uma rota do próprio backend, reduzindo a necessidade de o navegador acessar diretamente a origem externa.

### PostgreSQL/Supabase

A URL JDBC padrão do arquivo `application.yaml` aponta para um pooler Supabase. Para utilizar outro PostgreSQL, altere a URL por configuração externa ou ajuste o arquivo de configuração sem versionar credenciais.

## 10. Segurança

Medidas implementadas no código:

- Senhas armazenadas com BCrypt.
- Confirmação de e-mail antes de permitir login.
- Tokens de confirmação e redefinição gerados com fonte aleatória segura; somente hashes SHA-256 são persistidos.
- Tokens com finalidade, validade e registro de utilização.
- Mensagem genérica no pedido de recuperação para reduzir enumeração de contas.
- Sessão HTTP e troca do identificador da sessão após login.
- Cookie de sessão configurado como `HttpOnly` e `SameSite=Lax`; `Secure` é configurável.
- Proteção CSRF do Spring Security.
- Verificação de propriedade do livro e da avaliação antes de alterar dados.
- Validação de senha, e-mail, nome e imagens enviadas.
- Verificação do conteúdo real das imagens por assinatura, além do tipo declarado.
- Limites de tamanho para fotos e arquivos TXT.
- Content Security Policy e cabeçalhos HTTP adicionais.
- Rate limiting por IP para login, cadastro, recuperação e demais rotas dinâmicas.
- Validação de host/protocolo nas integrações de conteúdo externo.

### Cuidados para produção

- Use HTTPS e defina `SESSION_COOKIE_SECURE=true`.
- Mantenha credenciais de banco e SMTP em variáveis de ambiente ou secret manager.
- Defina `APP_BASE_URL` com o domínio HTTPS real.
- Se a aplicação estiver atrás de proxy, habilite `TRUST_PROXY=true` somente quando `X-Forwarded-For` for controlado por um proxy confiável.
- Revise política de backup, logs, monitoramento, atualização de dependências e migrações do banco.
- Não publique arquivos `.env`, credenciais, tokens, dumps ou arquivos de configuração locais.

## 11. Limitação de requisições (Rate Limiting)

O filtro `RateLimithing` aplica janelas fixas por endereço IP. Os limites atuais no código são:

| Grupo | Método/rota | Limite | Janela |
|---|---|---:|---|
| Login | `POST /user/login` | 5 | 1 minuto |
| Cadastro | `POST /user/register` | 3 | 1 hora |
| Recuperação | `POST /user/forgot-password` e `POST /user/reset-password` | 5 | 1 hora |
| Capas | `/api/books/cover/**` | 600 | 1 minuto |
| Geral | Outras rotas dinâmicas | 120 | 1 minuto |

Recursos estáticos (HTML, CSS, JavaScript, ícones e imagens) não consomem os limites. Os grupos específicos têm contadores separados do grupo geral.

Quando o limite é excedido, a resposta é `429 Too Many Requests`, com `Retry-After`, `X-RateLimit-Limit`, `X-RateLimit-Remaining` e `X-RateLimit-Reset`. O corpo JSON inclui `status`, `message` e `retryAfterSeconds`.

Os contadores ficam em memória e são locais a cada instância. Para múltiplas instâncias, um armazenamento compartilhado (por exemplo, Redis) é recomendado. A identificação usa o IP remoto e só considera `X-Forwarded-For` quando `housebook.security.trust-proxy` está habilitado.

Além do filtro HTTP, `UserService` possui controle de tentativas de login por endereço de e-mail, com bloqueio temporário após falhas consecutivas.

## 12. Configuração local

### Pré-requisitos

- JDK 17 instalado e configurado.
- PostgreSQL acessível (o padrão do projeto utiliza Supabase).
- Acesso à internet para baixar dependências Maven e consultar serviços externos.
- Servidor SMTP configurado para testar envio real de mensagens.

O Maven Wrapper está incluído (`mvnw` para Linux/macOS e `mvnw.cmd` para Windows), portanto não é necessário instalar o Maven separadamente se o wrapper conseguir baixar sua distribuição.

### Variáveis de ambiente

| Variável | Obrigatória para | Descrição / padrão |
|---|---|---|
| `DB_USERNAME` | Banco principal | Usuário PostgreSQL; sem valor padrão |
| `DB_PASSWORD` | Banco principal | Senha PostgreSQL; sem valor padrão |
| `MAIL_HOST` | Envio de e-mail | Host SMTP; padrão `localhost` |
| `MAIL_PORT` | Envio de e-mail | Porta SMTP; padrão `1025` |
| `MAIL_USERNAME` | SMTP autenticado | Usuário SMTP; padrão vazio |
| `MAIL_PASSWORD` | SMTP autenticado | Senha SMTP ou senha de app; padrão vazio |
| `MAIL_SMTP_AUTH` | SMTP autenticado | Ativa autenticação SMTP; padrão `false` |
| `MAIL_SMTP_STARTTLS` | SMTP com STARTTLS | Ativa STARTTLS; padrão `false` |
| `APP_MAIL_FROM` | Envio de e-mail | Endereço remetente; usa `MAIL_USERNAME` como alternativa |
| `APP_BASE_URL` | Links por e-mail | URL pública/base usada nos links; padrão `http://localhost:8080` |
| `SESSION_COOKIE_SECURE` | Produção HTTPS | Define atributo `Secure` do cookie; padrão `false` |
| `TRUST_PROXY` | Deploy atrás de proxy | O código lê `housebook.security.trust-proxy`; padrão `false` |

**Atenção à variável do proxy:** no código atual, a propriedade lida pelo filtro é `housebook.security.trust-proxy`. Para configurá-la por variável de ambiente Spring Boot, utilize `HOUSEBOOK_SECURITY_TRUST_PROXY=true` (não `TRUST_PROXY`).

O `application.yaml` contém a URL JDBC do pooler Supabase. Verifique se ela corresponde ao seu projeto e à região correta antes de executar.

## 13. Configuração de e-mail SMTP

O envio de e-mail é realizado por `EmailDeliveryService`, utilizando `spring-boot-starter-mail`.

### Configuração padrão e variáveis de ambiente

O projeto agora usa Gmail SMTP como padrão (`smtp.gmail.com:587`, autenticação e STARTTLS ativados). Para outro provedor, sobrescreva `MAIL_HOST`, `MAIL_PORT`, `MAIL_SMTP_AUTH` e `MAIL_SMTP_STARTTLS`.

Configure as variáveis de ambiente no sistema operacional, no Render ou na configuração de execução da IDE:

```env
MAIL_HOST=smtp.seuprovedor.com
MAIL_PORT=587
MAIL_USERNAME=seu-endereco@exemplo.com
MAIL_PASSWORD=sua-senha-de-aplicativo
MAIL_SMTP_AUTH=true
MAIL_SMTP_STARTTLS=true
APP_MAIL_FROM=seu-endereco@exemplo.com
APP_BASE_URL=http://localhost:8080
```

`MAIL_USERNAME`, `MAIL_PASSWORD` e `APP_MAIL_FROM` precisam ser definidos com credenciais válidas. Para Gmail, use uma senha de app. Sem essas variáveis, a aplicação não consegue autenticar no servidor SMTP e o envio falhará.

Os valores acima são exemplos. Consulte a documentação do provedor de e-mail para obter host, porta e método de autenticação corretos. Para Gmail, normalmente é necessário utilizar uma senha de app, quando disponível para a conta, e não a senha normal de login.

### Gmail (orientação geral)

1. Ative a verificação em duas etapas na conta Google, se ainda não estiver ativa.
2. Gere uma senha de app nas configurações de segurança da Conta Google, se a opção estiver disponível.
3. Configure `MAIL_HOST=smtp.gmail.com` e `MAIL_PORT=587`.
4. Defina `MAIL_USERNAME` e `APP_MAIL_FROM` com o endereço Gmail remetente.
5. Defina `MAIL_PASSWORD` com a senha de app.
6. Configure `MAIL_SMTP_AUTH=true` e `MAIL_SMTP_STARTTLS=true`.
7. Reinicie a aplicação e teste o cadastro com um endereço de e-mail que você consiga acessar.

Nunca coloque a senha de app diretamente no Git, README, ZIP compartilhado ou código-fonte. Se uma credencial real tiver sido incluída em um arquivo compartilhado, revogue-a e gere outra.

### Links gerados

- Confirmação: `/user/verify-email?token=...` — validade de 24 horas.
- Recuperação: `/?resetToken=...` — validade de 30 minutos.

Em produção, `APP_BASE_URL` deve ser o domínio público com HTTPS. O valor `localhost` só é adequado para desenvolvimento local.

## 14. Execução e build

Execute os comandos a partir da raiz do projeto.

### Windows (PowerShell ou CMD)

```bat
mvnw.cmd clean spring-boot:run
```

### Linux/macOS

```bash
./mvnw clean spring-boot:run
```

A aplicação utiliza a porta `8080` por padrão. Acesse:

```text
http://localhost:8080/
```

### Executar testes

Windows:

```bat
mvnw.cmd test
```

Linux/macOS:

```bash
./mvnw test
```

### Gerar pacote

Windows:

```bat
mvnw.cmd clean package
```

Linux/macOS:

```bash
./mvnw clean package
```

O JAR gerado fica em `target/`.

## 15. Docker

Construir a imagem:

```bash
docker build -t the-magic-house .
```

Executar com as variáveis necessárias:

```bash
docker run --rm -p 8080:8080 \
  -e DB_USERNAME="seu_usuario" \
  -e DB_PASSWORD="sua_senha" \
  -e MAIL_HOST="smtp.seuprovedor.com" \
  -e MAIL_PORT="587" \
  -e MAIL_USERNAME="seu_email" \
  -e MAIL_PASSWORD="sua_senha_de_app" \
  -e MAIL_SMTP_AUTH="true" \
  -e MAIL_SMTP_STARTTLS="true" \
  -e APP_MAIL_FROM="seu_email" \
  -e APP_BASE_URL="https://seu-dominio.com" \
  -e SESSION_COOKIE_SECURE="true" \
  the-magic-house
```

Os valores são exemplos. Não use credenciais literais em scripts versionados. O Dockerfile incluído deve ser consultado para confirmar a estratégia de build e execução da imagem.

## 16. Testes

Os testes existentes cobrem diferentes áreas, incluindo:

- Inicialização do contexto da aplicação.
- Configuração de segurança.
- Cadastro e validações de usuário.
- Regras de segurança do serviço de usuário.
- Política de senha e tentativas de login.
- Resolução de IP de cliente.
- Processamento e decodificação de textos.
- Validação de URLs do Gutenberg.
- Detecção de conteúdo real de imagem.
- Processamento/obtenção de capas.

O perfil de teste (`application-test.yaml`) configura banco H2 em memória. A classe de integração de cadastro ativa o perfil `test`, mas o serviço de cadastro atual também tenta enviar a mensagem de confirmação. Portanto, a execução dos testes de integração de cadastro depende de um mecanismo de e-mail de teste/mock ou de um SMTP de teste disponível; a configuração H2, isoladamente, não simula o envio.

A existência dos testes não significa que todos os fluxos estejam cobertos. Em especial, devem ser mantidos testes automatizados de ponta a ponta para confirmação de e-mail, expiração e uso único de tokens, redefinição de senha, autorização, CSRF, upload e leitura.

## 17. Swagger e OpenAPI

A dependência `springdoc-openapi-starter-webmvc-ui` gera a especificação OpenAPI a partir dos controllers.

Caminhos usuais:

- Swagger UI: `http://localhost:8080/swagger-ui/index.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`
- OpenAPI YAML: `http://localhost:8080/v3/api-docs.yaml`

**Acesso:** a configuração atual do `SecurityConfig` libera explicitamente as páginas estáticas e as rotas públicas de conta, mas não contém uma regra `permitAll` explícita para `/swagger-ui/**` ou `/v3/api-docs/**`. Como as demais rotas exigem autenticação, a documentação pode redirecionar/bloquear visitantes não autenticados. Se desejar Swagger público, ajuste as regras de autorização conscientemente e mantenha a política de segurança adequada ao ambiente.

### Sessão e CSRF

O login bem-sucedido cria uma sessão HTTP identificada pelo cookie `JSESSIONID`. Para chamadas protegidas:

1. Obtenha o token por `GET /user/csrf`.
2. Preserve o cookie de sessão retornado pelo servidor.
3. Envie o token no cabeçalho indicado pelo objeto CSRF (normalmente `X-CSRF-TOKEN`) nas operações protegidas por CSRF.
4. Mantenha o cookie de sessão nas chamadas seguintes.

Clientes HTTP e Swagger podem exigir configuração para compartilhar cookies entre chamadas.

## 18. Limitações conhecidas e recomendações

- O envio real de mensagens depende de SMTP válido e de configuração correta do remetente.
- O e-mail é validado por formato e depois confirmado por link; a validação sintática, sozinha, não comprova que uma caixa postal existe.
- O token de confirmação expira em 24 horas. O fluxo atual não expõe endpoint público de reenvio de confirmação; se o link expirar, será necessário implementar um fluxo de reenvio/suporte.
- O rate limiting é mantido em memória e não é compartilhado entre instâncias.
- As preferências de tema e acessibilidade são locais ao navegador.
- O schema é atualizado pelo Hibernate (`ddl-auto: update`); migrações versionadas são recomendadas para produção.
- A disponibilidade de busca e conteúdo depende de Gutendex, Project Gutenberg, Open Library e conectividade externa.
- A aplicação deve ser publicada atrás de HTTPS, com cookies Secure e segredos protegidos.
- A documentação e os endpoints devem ser revalidados sempre que os controllers ou regras de segurança forem alterados.

Melhorias recomendadas:

1. Implementar testes de integração para todo o ciclo de confirmação e recuperação de e-mail com servidor SMTP simulado.
2. Criar fluxo seguro de reenvio de confirmação de e-mail.
3. Adotar migrações com Flyway ou Liquibase.
4. Utilizar rate limiting distribuído se houver múltiplas instâncias.
5. Ampliar logs, métricas, monitoramento e alertas sem registrar tokens ou credenciais.
6. Revisar política de retenção e limpeza de tokens expirados.
7. Configurar backups e plano de recuperação do PostgreSQL.
8. Rever autorização e exposição pública do Swagger antes de publicar.

## 19. Créditos

**The Magic House / HouseBook** — projeto pessoal de biblioteca digital.

Harry Potter, Hogwarts e os nomes/símbolos das casas são propriedades de seus respectivos titulares. O projeto utiliza uma ambientação temática e não declara vínculo oficial com os detentores desses direitos.

---

*The Magic House — cada livro é um mundo. Cada leitor, uma jornada.*
