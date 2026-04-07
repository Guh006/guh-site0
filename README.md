# Meu Site - Login Seguro

Projeto web com login, painel administrativo e persistência de usuários usando backend.

## Funcionalidades

- **Login protegido** com backend
- **Persistência real de usuários** em `users.json`
- **Painel admin** para criar, editar e remover contas
- **Controle de acesso** ao menu por usuário
- **Design responsivo e moderno**

## Como rodar localmente

1. Abra o terminal na pasta do projeto:
   ```bash
   cd "c:\Users\Guh\Desktop\aprendendo"
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor:
   ```bash
   npm start
   ```
4. Acesse no navegador:
   ```
   http://localhost:3000
   ```

## Usuários padrão

- **Admin**: `admin` / `admin123`
- **Usuário**: `guh` / `1234`

## Estrutura do projeto

```
/
├── index.html      # Página principal
├── styles.css      # Estilos CSS
├── script.js       # Frontend com chamadas à API
├── server.js       # Backend Express
├── users.json      # Banco de dados simples
├── package.json    # Dependências e scripts
└── README.md       # Documentação
```

## Publicar online

Para deixar online para outras pessoas, use um serviço de hospedagem que suporte Node.js, como:

- **Railway**
- **Render**
- **Heroku**
- **Fly.io**
- **Vercel** (com configuração para backend)

Basta enviar este repositório ao Github e depois conectar ao serviço de deploy.

## Observações

- O backend usa `users.json` como banco de dados simples.
- Se quiser, posso também transformar isso em uma API com autenticação JWT e banco de dados real (MongoDB / PostgreSQL).