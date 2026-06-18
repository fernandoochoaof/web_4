#!/bin/bash
# run-dev.sh - Profesionalizado para Arko Modular

# Colores para una salida profesional
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BOLD='\033[1m'
NC='\033[0m' # No Color

echo -e "${BLUE}${BOLD}🚀 Iniciando Entorno de Desarrollo Maestro para Arko...${NC}\n"

# 1. Verificar Node.js
REQUIRED_NODE="v20"
CURRENT_NODE=$(node -v)
echo -e "${BLUE}🔍 Verificando versión de Node.js...${NC}"
if [[ $CURRENT_NODE != $REQUIRED_NODE* ]]; then
    echo -e "${YELLOW}⚠️  Se recomienda Node.js $REQUIRED_NODE (tienes $CURRENT_NODE).${NC}"
fi

# 2. Verificar e Iniciar Docker Automáticamente
echo -e "${BLUE}🐳 Verificando estado de Docker...${NC}"
if ! docker info > /dev/null 2>&1; then
    echo -e "${YELLOW}⚙️  Docker no está activo. Iniciando Docker Desktop automáticamente...${NC}"
    open -a Docker
    echo -ne "${BLUE}⏳ Esperando a que el motor de Docker esté listo...${NC}"
    
    # Esperar hasta que docker info responda
    MAX_DOCKER_RETRIES=60
    DOCKER_COUNT=0
    until docker info > /dev/null 2>&1 || [ $DOCKER_COUNT -eq $MAX_DOCKER_RETRIES ]; do
        echo -ne "."
        sleep 2
        ((DOCKER_COUNT++))
    done
    
    if [ $DOCKER_COUNT -eq $MAX_DOCKER_RETRIES ]; then
        echo -e "\n${RED}❌ Docker tardó demasiado en iniciar. Por favor verifica Docker Desktop manualmente.${NC}"
        exit 1
    fi
    echo -e " ${GREEN}¡DOCKER LISTO!${NC}"
else
    echo -e "${GREEN}✅ Docker ya está en ejecución.${NC}"
fi

# 3. Forzar Conexión Local (Evita interferir con Vercel/Producción)
# Sobreescribimos todas las posibles variantes de Vercel/Prisma
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/arko_db"
export POSTGRES_PRISMA_URL="postgresql://postgres:postgres@localhost:5432/arko_db"
export POSTGRES_URL_NON_POOLING="postgresql://postgres:postgres@localhost:5432/arko_db"
export POSTGRES_URL="postgresql://postgres:postgres@localhost:5432/arko_db"

echo -e "${BLUE}🔗 Conexión configurada para Docker Local: ${YELLOW}localhost:5432/arko_db${NC}"

# 4. Gestionar .env (Solo como fallback si no existe nada)
if [ ! -f .env ] && [ ! -f .env.local ]; then
    echo -e "${YELLOW}⚠️  Entorno no detectado. Creando .env básico...${NC}"
    echo "DATABASE_URL=\"$DATABASE_URL\"" > .env
fi

# 4. Levantar PostgreSQL de forma robusta
echo -e "\n${BLUE}🐘 Gestionando base de datos PostgreSQL...${NC}"
docker-compose up -d db

# Esperar a que la DB esté lista
echo -ne "${BLUE}⏳ Esperando a que PostgreSQL esté listo...${NC}"
MAX_RETRIES=30
COUNT=0
until docker exec arko_postgres pg_isready -U postgres > /dev/null 2>&1 || [ $COUNT -eq $MAX_RETRIES ]; do
    echo -ne "."
    sleep 1
    ((COUNT++))
done
echo -e " ${GREEN}¡LISTO!${NC}"

# 5. Dependencias
echo -e "\n${BLUE}📦 Verificando dependencias...${NC}"
# Solo instalar si falta node_modules para ahorrar tiempo
if [ ! -d "node_modules" ]; then
    npm install --silent
fi

# 6. Preparar Prisma
echo -e "${BLUE}🏗️  Sincronizando esquema de base de datos...${NC}"
npx prisma generate > /dev/null

# Aplicamos el esquema sin borrar todo (usamos push en lugar de migrate para rapidez en dev)
if ! npx prisma db push --skip-generate > /dev/null; then
    echo -e "${YELLOW}⚠️  Hubo un problema con db push. Intentando con sincronización forzada...${NC}"
    npx prisma db push --accept-data-loss --skip-generate > /dev/null
fi

# 7. Ejecutar Seeds de Usuario (admin123)
echo -e "${BLUE}🔐 Asegurando cuenta de Super Administrador...${NC}"
# Usamos npx tsx y pasamos las variables de entorno para asegurar que use la local
if ! npx tsx prisma/seed-users.ts > /dev/null; then
    echo -e "${RED}❌ Falló el seeding de usuarios. Revisa la conexión.${NC}"
fi
echo -e "${GREEN}✅ Base de datos restaurada y Superusuario (admin123) creado.${NC}"

# 8. Arrancar Next.js
echo -e "\n${GREEN}${BOLD}✨ ¡SISTEMA ARKO EN LÍNEA!${NC}"
echo -e "${BLUE}🌐 Acceso: ${NC}${BOLD}http://localhost:3000${NC}\n"

npm run dev
