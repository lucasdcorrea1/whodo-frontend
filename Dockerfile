# Etapa 1: Build
FROM node:18-alpine AS builder
WORKDIR /app

# Copia arquivos de definição de dependências e instala as dependências
COPY package*.json ./
RUN npm install --force

# Copia todo o código fonte para a imagem
COPY . .

# Gera o build de produção (os arquivos serão criados na pasta "dist")
RUN npm run build

# Etapa 2: Servir com Nginx
FROM nginx:alpine
# Remove a configuração padrão do Nginx
RUN rm /etc/nginx/conf.d/default.conf
# Copia a configuração customizada do Nginx (opcional, veja abaixo)
COPY nginx.conf /etc/nginx/conf.d

# Copia os arquivos estáticos gerados para o diretório padrão do Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Expõe a porta 80
EXPOSE 3001

# Inicia o Nginx em primeiro plano
CMD ["nginx", "-g", "daemon off;"]
