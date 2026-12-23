# HouseBook

**Biblioteca pessoal e ambiente de leitura digital, com tema de Hogwarts.**

O HouseBook é uma aplicação web desenvolvida em Java e Spring Boot para cadastro e autenticação de usuários, pesquisa de livros no catálogo Gutendex/Project Gutenberg, organização de uma biblioteca individual e acompanhamento da leitura por capítulos. A interface tem identidade visual inspirada em Harry Potter: estilo gótico e mágico, escolha entre as quatro casas de Hogwarts e um fundo animado com animais, varinhas e livros voando.

> **Proprietário e desenvolvedor:** João.  
> **Apoio de desenvolvimento:** ferramentas de inteligência artificial, incluindo Claude (Anthropic) e ChatGPT/GPT (OpenAI), foram utilizadas como apoio durante etapas de planejamento, consulta técnica, análise de alternativas, depuração, redesign visual da interface e elaboração da documentação. As ferramentas atuaram como assistentes; as decisões técnicas, integração, validação e responsabilidade pelo projeto permanecem com o proprietário/desenvolvedor.

---

## 1. Visão geral

O sistema oferece:

- Cadastro de conta com nome, e-mail e senha.
- Autenticação baseada em sessão HTTP.
- Consulta e atualização dos dados do perfil.
- Foto de perfil opcional.
- Pesquisa de livros por meio da API Gutendex.
- Inclusão e remoção de livros na biblioteca individual.
- Listagem de livros populares.
- Abertura de livros e consulta de capítulos.
- Importação de conteúdo em arquivo TXT.
- Salvamento do capítulo e parágrafo atuais.
- Marcação de leitura como concluída.
- Tema visual de Hogwarts, com escolha da casa, modo claro, alto contraste e texto ampliado.

O frontend estático utiliza HTML, CSS e JavaScript. O backend expõe endpoints REST e utiliza Spring Security, Spring Data JPA e PostgreSQL.

## 2. Tecnologias

| Tecnologia | Uso |
|---|---|
| Java 17 | Linguagem da aplicação |
| Spring Boot 4.1.2 | Estrutura e inicialização do backend |
| Spring WebMVC | Endpoints HTTP/REST |
| Spring Security | Autenticação, sessão e autorização |
| Spring Data JPA / Hibernate | Persistência e ORM |
| PostgreSQL | Banco de dados relacional |
| Supabase | Serviço PostgreSQL configurado para o ambiente |
| BCrypt | Hash de senhas |
| Jakarta Validation | Validação de parâmetros e DTOs |
| Maven | Dependências e build |
| springdoc-openapi 3.0.1 | Geração da especificação OpenAPI e interface Swagger UI |
| HTML5, CSS3 e JavaScript | Interface web |
| Google Fonts (Cinzel, Cinzel Decorative, EB Garamond) | Tipografia gótica do tema |
| Gutendex / Project Gutenberg | Catálogo externo e origem de textos |

## 3. Arquitetura

A aplicação segue uma organização em camadas:

```text
src/main/java/HouseBook/company/
├── config/       # Segurança, tratamento de exceções e OpenAPI
├── controller/   # Endpoints HTTP
├── dto/          # Objetos de resposta e transferência
├── enums/        # Estados de leitura
├── model/        # Entidades e repositórios JPA
├── Request/      # Estruturas de entrada
├── service/      # Regras de negócio e integrações externas
└── util/         # Processamento de texto e capas
```

### Fluxo simplificado

1. O cliente envia uma requisição HTTP.
2. O Spring Security verifica a sessão e as regras de acesso.
3. O controller valida e encaminha a operação.
4. A camada de serviço executa as regras de negócio.
5. Os repositórios JPA acessam o PostgreSQL quando necessário.
6. O controller devolve o status HTTP e o corpo da resposta.

## 4. Interface e tema de Hogwarts

O frontend é estático (HTML, CSS e JavaScript puros, sem framework) e tem duas páginas:

| Página | Conteúdo | Estilo | Script |
|---|---|---|---|
| `index.html` | Login e cadastro | `auth.css` | `auth.js` |
| `books.html` | Biblioteca, descoberta de livros, histórico, perfil e leitor digital | `books.css` (importa `auth.css`) | `books.js` e `books-theme.js` |

### Arquivos de tema

| Arquivo | Função |
|---|---|
| `auth.css` | Base visual de todo o site: variáveis de cor das casas, tipografia, cenário animado, cartão em arco gótico, painel de acessibilidade e escudos das casas |
| `auth.js` | Tela de login/cadastro: escolha da casa, acessibilidade, validação, envio dos formulários e persistência das preferências |
| `books.css` | Layout e componentes da página de livros; importa `auth.css` |
| `books-theme.css` | Complemento da página de livros: animais, varinhas, livros e velas flutuantes, molduras góticas e texto legível sobre cada cor genérica |
| `books-theme.js` | Monta o fundo animado, troca o animal ao mudar de casa, liga o modo claro e sincroniza as preferências com a tela de login |

Na página de livros, adicione no topo do `books.css`, logo abaixo da importação do `auth.css`:

```css
@import url('/auth.css');
@import url('/books-theme.css');
```

### Casas de Hogwarts

A casa é escolhida no painel de acessibilidade, em brasões em formato de escudo. O valor fica no atributo `data-theme` do elemento `<html>`.

| Casa | `data-theme` | Animal | Cores |
|---|---|---|---|
| Sonserina | `forest` | Serpente | Verde e prata |
| Grifinória | `ember` | Leão | Vermelho e ouro |
| Corvinal | `violet` | Águia | Azul e bronze |
| Lufa-Lufa | `ocean` | Texugo | Amarelo e preto |

Ao escolher uma casa, mudam as cores do site inteiro e o animal exibido como marca d'água no fundo. O escudo selecionado recebe brilho, uma varinha e uma faísca animada.

### Ambientação

- Silhuetas de torres de castelo, lua, névoa e estrelas.
- Velas flutuantes.
- Livros voando com as páginas batendo.
- Varinhas que riscam faíscas de tempos em tempos.
- Animal da casa como marca d'água.
- Animações desativadas automaticamente para quem usa `prefers-reduced-motion`.

### Acessibilidade e preferências

| Opção | Atributo em `<html>` | Descrição |
|---|---|---|
| Tamanho do texto | `data-font` (`normal` ou `large`) | Aumenta a escala da fonte |
| Aparência | `data-mode="light"` | Modo claro em tons de pergaminho |
| Contraste | `data-contrast="high"` | Alto contraste |
| Casa | `data-theme` | Quatro temas de Hogwarts |
| Cor genérica | `data-color` | Dez cores de destaque que substituem a cor da casa; "Usar cor do tema" remove a substituição |

Outras medidas: link "Pular para o conteúdo", foco visível, rótulos ARIA, painel que fecha com `Esc` e campos de formulário com mensagens de erro anunciadas por leitor de tela.

### Persistência

As preferências são salvas no `localStorage` do navegador, e a escolha feita no login vale também na biblioteca:

| Chave | Valor |
|---|---|
| `hb-theme` | `forest`, `ember`, `violet` ou `ocean` |
| `hb-font` | `normal` ou `large` |
| `hb-mode` | `light` (ausente no modo escuro) |
| `hb-contrast` | `1` (ausente quando desativado) |
| `hb-color` | Nome da cor genérica (ausente quando usa a cor da casa) |

As preferências ficam apenas no navegador e não são enviadas ao servidor.

### Integração do frontend com a API

- **Login:** `POST /user/login` com parâmetros de formulário (`email` e `password`). Em caso de sucesso, a página redireciona para `/books.html`.
- **Cadastro:** `POST /user/register` com `multipart/form-data` (`name`, `email`, `password` e `foto` opcional). A resposta `201` não cria sessão: a interface mostra a confirmação e leva o usuário ao formulário de login com o e-mail já preenchido.
- **Foto de perfil:** a interface valida tipo (JPG, PNG ou WEBP) e tamanho (até 2 MB) antes de enviar.
- **Rate Limiting:** em caso de `429`, a interface informa quantos segundos aguardar, lendo o cabeçalho `Retry-After` ou o campo `retryAfterSeconds`.
- **Erros:** a interface exibe o campo `message` das respostas de erro (`{ "status": ..., "message": ... }`).

### Observações

- O botão de alto contraste, a troca de casa e as cores genéricas na página de livros dependem do `books.js` tratar esses controles; o `books-theme.js` restaura as preferências salvas e as persiste, e liga apenas o modo claro.
- As fontes são carregadas do Google Fonts; sem conexão, o site usa Georgia como alternativa.

## 5. Documentação Swagger / OpenAPI

A documentação interativa é gerada automaticamente a partir dos controllers e das anotações OpenAPI.

Com a aplicação em execução:

- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs`
- **OpenAPI YAML:** `http://localhost:8080/v3/api-docs.yaml`

Os caminhos `/swagger-ui/**` e `/v3/api-docs/**` estão liberados para consulta, sem exigir login. As operações que trabalham com a biblioteca e a leitura estão identificadas como protegidas por sessão. O Swagger também documenta a resposta HTTP `429` gerada pelo Rate Limiting.

### Autenticação no Swagger

O login é realizado por `POST /user/login`. Quando as credenciais são válidas, o servidor cria uma sessão e retorna o cookie `JSESSIONID`.

Para testar as demais rotas:

1. Execute `GET /user/csrf` e obtenha o token CSRF.
2. Execute `POST /user/login` com `email` e `password`.
3. Preserve o cookie `JSESSIONID` retornado pelo servidor.
4. Nas operações protegidas por CSRF, envie o token no cabeçalho `X-CSRF-TOKEN`.
5. Envie o cookie de sessão nas chamadas seguintes.

O Swagger UI pode não compartilhar automaticamente a sessão com todos os navegadores ou ambientes de proxy. Se a sessão não for mantida na interface, utilize um cliente HTTP que preserve cookies, como Bruno, Insomnia ou Postman.

## 6. Referência dos endpoints

### 6.1 Conta e autenticação

Base: `/user`

| Método | Endpoint | Acesso | Descrição |
|---|---|---|---|
| POST | `/user/register` | Público | Cadastra usuário via `multipart/form-data` |
| POST | `/user/login` | Público | Autentica e cria sessão |
| GET | `/user/csrf` | Público | Obtém token CSRF |
| GET | `/user/me` | Sessão | Consulta os dados da conta autenticada |
| GET | `/user/foto` | Sessão | Retorna a foto de perfil |
| POST | `/user/profile` | Sessão | Atualiza nome e foto |
| POST | `/user/logout` | Sessão | Invalida a sessão |

#### Cadastro — `POST /user/register`

Content-Type: `multipart/form-data`

| Campo | Tipo | Obrigatório | Regra |
|---|---|---:|---|
| `name` | string | Sim | Não vazio; até 100 caracteres |
| `email` | string | Sim | E-mail válido; até 254 caracteres |
| `password` | string | Sim | De 8 a 72 caracteres |
| `foto` | arquivo | Não | JPG, PNG ou WEBP; até 2 MB |

Respostas principais: `201 Created`, `400 Bad Request` e `409 Conflict`.

#### Login — `POST /user/login`

Parâmetros de formulário:

| Campo | Tipo | Obrigatório |
|---|---|---:|
| `email` | string | Sim |
| `password` | string | Sim |

Respostas: `200 OK` com criação da sessão ou `401 Unauthorized` para credenciais inválidas.

#### Consultar conta — `GET /user/me`

Resposta de sucesso:

```json
{
  "id": 12,
  "name": "Nome do usuário",
  "email": "usuario@exemplo.com",
  "hasPhoto": true
}
```

Os valores acima são ilustrativos.

#### Atualizar perfil — `POST /user/profile`

Content-Type: `multipart/form-data`

- `name`: nome atualizado, obrigatório.
- `foto`: nova imagem, opcional.

#### Foto — `GET /user/foto`

Retorna os bytes da imagem com o tipo MIME armazenado. Respostas possíveis: `200 OK`, `401 Unauthorized` ou `404 Not Found`.

### 6.2 Livros e biblioteca

Base: `/api/books`

As operações deste grupo exigem sessão autenticada.

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/books/mine` | Lista os livros da biblioteca do usuário |
| GET | `/api/books/search` | Pesquisa no catálogo Gutendex |
| POST | `/api/books/acquire/{googleBookId}` | Adiciona um livro à biblioteca |
| POST | `/api/books/history/{userBookId}` | Marca o livro como concluído |
| DELETE | `/api/books/{userBookId}` | Remove o livro da biblioteca |
| GET | `/api/books/new` | Retorna livros populares da Gutendex |

#### Pesquisa — `GET /api/books/search`

| Parâmetro | Tipo | Obrigatório | Descrição |
|---|---|---:|---|
| `q` | string | Sim | Título, autor ou termo de pesquisa |
| `language` | string | Não | Filtro de idioma |
| `topic` | string | Não | Filtro de assunto |
| `mimeType` | string | Não | Filtro de formato MIME |

Exemplo:

```http
GET /api/books/search?q=sherlock&language=en
```

#### Adicionar livro — `POST /api/books/acquire/{googleBookId}`

O identificador deve ser numérico e corresponder a um registro disponível na Gutendex. A operação cria ou reutiliza o registro global do livro e cria o vínculo com a biblioteca do usuário autenticado.

Respostas principais: `201 Created`, `400 Bad Request`, `404 Not Found` e `409 Conflict` quando o livro já pertence à biblioteca.

#### Remover livro — `DELETE /api/books/{userBookId}`

Remove somente o vínculo do livro com a biblioteca do usuário autenticado. Resposta de sucesso: `204 No Content`.

### 6.3 Leitura e capítulos

Base: `/api/reader`

Todas as operações exigem sessão autenticada e verificam se o livro pertence à biblioteca do usuário.

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/reader/{userBookId}` | Abre o livro e retorna o estado da leitura |
| GET | `/api/reader/{userBookId}/chapters` | Lista os capítulos |
| GET | `/api/reader/{userBookId}/chapters/{number}` | Retorna o conteúdo de um capítulo |
| POST | `/api/reader/{userBookId}/content` | Importa conteúdo TXT |
| PATCH | `/api/reader/{userBookId}/progress` | Atualiza o progresso |
| POST | `/api/reader/{userBookId}/complete` | Marca a leitura como concluída |

#### Importar conteúdo — `POST /api/reader/{userBookId}/content`

Content-Type: `multipart/form-data`

| Campo | Tipo | Obrigatório | Regra |
|---|---|---:|---|
| `file` | arquivo | Sim | Arquivo `.txt`, até 5 MB |

O processador tenta reconhecer capítulos, remove elementos editoriais comuns do Project Gutenberg e divide textos longos em partes. O caractere de formulário (`\f`) pode ser usado para separar capítulos manualmente.

A importação não permite substituir o texto oficial do Project Gutenberg quando ele já está disponível e processado para o livro.

#### Atualizar progresso — `PATCH /api/reader/{userBookId}/progress`

Content-Type: `application/json`

```json
{
  "currentChapter": 2,
  "currentParagraph": 14
}
```

- `currentChapter`: obrigatório, mínimo 1.
- `currentParagraph`: obrigatório, mínimo 0.

Resposta de sucesso: `204 No Content`.

## 7. Estados de leitura

O enum `ReadingStatus` contém:

| Estado | Significado |
|---|---|
| `WANT_TO_READ` | Deseja ler |
| `READING` | Em leitura |
| `COMPLETED` | Concluído |
| `PAUSED` | Pausado |
| `NAO_INICIADO` | Estado legado |
| `EM_ANDAMENTO` | Estado legado |
| `LIDO` | Estado legado |

Os três últimos valores existem para compatibilidade com registros de versões anteriores.

## 8. Modelo de dados

### User

Armazena a conta do usuário:

- identificador;
- nome;
- e-mail único;
- hash da senha;
- bytes da foto e tipo MIME.

### Book

Armazena os metadados compartilhados do catálogo:

- identificador externo Gutendex;
- título, autores e descrição;
- editora e ISBN;
- capa e URL do conteúdo;
- idioma, assuntos e contagem de downloads;
- formatos disponibilizados.

### UserBook

Representa a relação entre uma conta e um livro:

- usuário e livro;
- data de aquisição;
- estado de leitura;
- capítulo e parágrafo atuais;
- datas de início e conclusão;
- página atual e avaliação pessoal.

A restrição única sobre `user_id` e `book_id` impede que o mesmo livro seja adicionado duas vezes à mesma biblioteca.

### BookChapter

Armazena capítulos processados associados a um livro, incluindo número, título e conteúdo.

## 9. Integrações externas

### Gutendex

Utilizada para pesquisar livros, carregar a seleção popular e recuperar metadados. A aplicação consulta `https://gutendex.com`.

### Project Gutenberg

Quando há URL de texto integral disponível, o backend pode baixar o conteúdo para processamento e leitura. O cliente de download aceita apenas hosts pertencentes a `gutenberg.org` via HTTPS, aplica timeout e limita o tamanho do conteúdo.

**Capas.** `GET /api/books/cover/{id}` entrega a capa original do livro no mesmo domínio da aplicação. O backend tenta, em ordem, a URL `image/jpeg` informada pela Gutendex, a capa média e a pequena do Gutenberg; só aceita o que for imagem de verdade (JPEG, PNG, GIF ou WebP) e mantém as últimas 300 em cache de memória. Esse endpoint tem um limite próprio de 600 requisições por minuto por IP, para que uma grade de capas não consuma o limite das demais rotas.

**Codificação do texto.** Tanto o download do Gutenberg quanto a importação de TXT passam por `TextDecoding`, que reconhece UTF-8 (com ou sem BOM), UTF-16 (com ou sem BOM, o "Unicode" do Bloco de Notas) e Windows-1252, e remove caracteres NUL, que o PostgreSQL não aceita em colunas `TEXT`. O tempo total de download de um livro é limitado a cerca de 55 segundos.

A disponibilidade dessas operações depende dos serviços externos e da existência de formatos compatíveis no catálogo.

## 10. Segurança

Medidas identificadas no código:

- Senhas armazenadas com BCrypt.
- Autenticação por sessão HTTP.
- Troca do identificador de sessão após login.
- Proteção CSRF do Spring Security, com exceção explícita para login e cadastro.
- Verificação de propriedade do livro antes de operações de leitura.
- Validação de nome, e-mail, senha e arquivo de imagem.
- Restrição de tipo e tamanho para arquivos enviados.
- Validação de host e protocolo na obtenção de textos externos.
- Tratamento centralizado de erros sem exposição deliberada de detalhes internos inesperados.
- Rate Limiting por IP para reduzir abuso de endpoints de autenticação, cadastro e demais rotas dinâmicas.

**Pontos para revisão antes de produção:** substituir o armazenamento em memória do Rate Limiting por uma solução distribuída caso existam múltiplas instâncias, revisar políticas de cookies `Secure`, `HttpOnly` e `SameSite` conforme o ambiente, avaliar cabeçalhos de segurança, configurar CORS somente se necessário e manter credenciais exclusivamente em variáveis de ambiente/segredos do provedor.

Se o site passar a restringir fontes externas por Content-Security-Policy, será preciso liberar `fonts.googleapis.com` e `fonts.gstatic.com`, usados pelas fontes do tema.

## 11. Rate Limiting

O backend aplica limitação de requisições por endereço IP por meio do filtro `RateLimithing`, implementado com `OncePerRequestFilter` e janelas fixas de tempo. O filtro é executado antes do processamento dos controllers e mantém contadores separados para autenticação, cadastro e demais rotas dinâmicas.

| Grupo | Método e rota | Limite por IP | Janela |
|---|---|---:|---|
| Login | `POST /user/login` | 5 requisições | 1 minuto |
| Cadastro | `POST /user/register` | 3 requisições | 1 hora |
| Demais rotas dinâmicas | Todas as outras rotas não estáticas | 120 requisições | 1 minuto |

Os grupos de login, cadastro e rotas gerais possuem contadores independentes. Portanto, as chamadas de login e cadastro também passam pelo respectivo limite específico, em vez de consumir o contador geral. Recursos estáticos comuns (HTML, CSS, JavaScript, favicon, imagens e assets) não consomem o limite.

### Resposta quando o limite é excedido

Quando o cliente ultrapassa o limite, a API interrompe o processamento e retorna `429 Too Many Requests`, sem executar a operação solicitada.

Exemplo de resposta:

```json
{
  "status": 429,
  "message": "Limite de requisições excedido. Tente novamente mais tarde.",
  "retryAfterSeconds": 42
}
```

Cabeçalhos retornados:

| Cabeçalho | Significado |
|---|---|
| `Retry-After` | Segundos que o cliente deve aguardar antes de tentar novamente |
| `X-RateLimit-Limit` | Quantidade máxima de requisições na janela |
| `X-RateLimit-Remaining` | Requisições restantes na janela atual |
| `X-RateLimit-Reset` | Instante Unix, em segundos, em que a janela será reiniciada |

O Swagger identifica a resposta `429` nas operações documentadas. O cliente deve respeitar `Retry-After` e evitar repetir imediatamente uma requisição bloqueada. A interface web já faz isso nas telas de login e cadastro, exibindo o tempo de espera.

### Escopo e observações de implantação

- A identificação do cliente utiliza `HttpServletRequest.getRemoteAddr()`. Em implantação atrás de proxy ou balanceador, configure a infraestrutura para encaminhar a identidade do cliente de forma confiável antes de adaptar essa estratégia. Não confie cegamente em `X-Forwarded-For` enviado pelo próprio cliente.
- Os contadores são mantidos em memória. Em uma implantação com múltiplas instâncias, cada instância terá seus próprios contadores; para um limite global compartilhado, será necessário utilizar armazenamento distribuído, como Redis.
- As janelas são fixas e reiniciam após o período configurado. O controle é por IP, não por conta de usuário.
- Os limites são valores iniciais de proteção e podem ser ajustados conforme o tráfego real e as necessidades do serviço.

## 12. Configuração e execução local

### Pré-requisitos

- JDK 17.
- Maven (ou Maven Wrapper incluído).
- Instância PostgreSQL acessível.

### Variáveis de ambiente

A configuração principal espera:

| Variável | Finalidade |
|---|---|
| `DB_USERNAME` | Usuário do PostgreSQL |
| `DB_PASSWORD` | Senha do PostgreSQL |
| `SESSION_COOKIE_SECURE` | Use `true` em produção com HTTPS para marcar o cookie de sessão como Secure (local HTTP: `false`) |

A URL JDBC está definida no `application.yaml` para o pooler Supabase do projeto. Para outro ambiente, ajuste a URL por configuração externa ou perfil apropriado. Nunca versione `.idea/workspace.xml`, arquivos `.env` ou credenciais. Se uma senha já foi compartilhada em ZIP, Git ou log, faça a rotação antes de publicar.

### Executar

Na raiz do projeto:

```bash
./mvnw clean spring-boot:run
```

Executar testes:

```bash
./mvnw test
```

Empacotar:

```bash
./mvnw clean package
```

Após iniciar, abra `http://localhost:8080/swagger-ui.html`.

## 13. Docker

Construir a imagem:

```bash
docker build -t housebook .
```

Executar:

```bash
docker run --rm -p 8080:8080 \
  -e DB_USERNAME="seu_usuario" \
  -e DB_PASSWORD="sua_senha" \
  housebook
```

O Dockerfile compila a aplicação em uma etapa Maven e executa o JAR em uma imagem JRE.

## 14. Testes automatizados

Os testes existentes cobrem, entre outros pontos:

- inicialização do contexto Spring;
- cadastro válido;
- rejeição de nome vazio, e-mail inválido e senha curta;
- prevenção de e-mail duplicado;
- armazenamento de senha em formato BCrypt;
- autenticação com senha correta/incorreta;
- processamento e divisão de textos em capítulos;
- tratamento de títulos, ilustrações, versos e textos sem capítulos explícitos.

A cobertura não deve ser interpretada como garantia de que todos os fluxos estejam testados. Recomenda-se ampliar os testes de autorização, sessão, CSRF, upload, endpoints de livros e leitura. O frontend não possui testes automatizados.

## 15. Tratamento de erros

O `ApiExceptionHandler` padroniza respostas de erros para `ResponseStatusException` e excesso de tamanho de upload.

Formato:

```json
{
  "status": 400,
  "message": "Descrição do problema."
}
```

O status e a mensagem variam conforme a operação. Nem todas as exceções da aplicação necessariamente passam pelo mesmo formato.

## 16. Limitações e evolução

A documentação descreve os endpoints encontrados no código desta versão. Não significa que todos os requisitos de produção estejam concluídos.

Evoluções recomendadas:

1. Adicionar monitoramento e alertas para tentativas de autenticação e bloqueios por Rate Limiting.
2. Fortalecer configuração de cookies e cabeçalhos HTTP.
3. Ampliar testes de integração da biblioteca e do leitor.
4. Adotar migrações versionadas de banco de dados.
5. Definir política de backup, logs e observabilidade.
6. Automatizar build, testes e deploy em pipeline CI/CD.
7. Salvar a casa e as preferências de acessibilidade na conta do usuário, para que acompanhem o login em outros dispositivos.
8. Hospedar as fontes do tema junto com a aplicação, evitando a dependência do Google Fonts.

## 17. Créditos e responsabilidade

**HouseBook** — idealizado, desenvolvido e mantido por João.

O uso de Claude e ChatGPT/GPT ocorreu como suporte de inteligência artificial ao processo de desenvolvimento, incluindo auxílio técnico, redesign visual da interface e revisão. Essas ferramentas não são proprietárias do produto e não substituem a autoria, as decisões, a validação ou a responsabilidade do desenvolvedor.

Harry Potter e os nomes das casas de Hogwarts pertencem aos seus respectivos detentores de direitos. O tema visual é uma homenagem de uso pessoal e não tem vínculo com a obra original.

---

*HouseBook — cada livro é um mundo. Cada leitor, uma jornada.*
