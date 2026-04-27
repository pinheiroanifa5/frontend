FROM node:20-alpine

WORKDIR /app

# Instala dependências primeiro (aproveita cache de camadas)
COPY package*.json ./
RUN npm install

# O código-fonte é montado via volume em desenvolvimento,
# mas copiamos aqui para caso o container seja usado sem volume.
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
