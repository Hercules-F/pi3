# 1. Use a mesma imagem base do Node.js para consistência
FROM node:18-alpine

# 2. Defina o diretório de trabalho
WORKDIR /app

# 3. Copie os arquivos de gerenciamento de pacotes
COPY package*.json ./

# 4. Instale as dependências
RUN npm install

# 5. Copie o resto do código da aplicação
COPY . .

# 6. Exponha a porta 3001 para o servidor de desenvolvimento do React
EXPOSE 3001

# 7. Defina o comando para iniciar a aplicação
CMD ["npm", "start"]