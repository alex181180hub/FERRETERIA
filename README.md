# Sistema de Gestión para Ferretería

Este proyecto es un sistema web profesional de tipo ERP/POS desarrollado con Next.js 16, TypeScript, React 19 y Prisma ORM.

## Requisitos Previos

- Node.js 18+
- SQL Server

## Configuración de la Base de Datos

El sistema está configurado para usar **SQL Server** como se solicitó.

1. Abre el archivo `.env` en la raíz del proyecto.
2. Actualiza la variable `DATABASE_URL` con tu cadena de conexión real de SQL Server:
   ```env
   DATABASE_URL="sqlserver://localhost:1433;database=ferreteria;user=sa;password=tu_password;encrypt=true;trustServerCertificate=true"
   ```

## Instalación y Ejecución

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Sincronizar la base de datos (crear tablas):
   ```bash
   npx prisma db push
   ```

3. (Opcional) Cargar datos de prueba:
   ```bash
   npx tsx prisma/seed.ts
   ```

4. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Módulos Incluidos

- **Dashboard**: Métricas clave en tiempo real.
- **Ventas (POS)**: Interfaz de punto de venta rápida.
- **Productos**: Gestión de catálogo e inventario.
- **Reportes**: Gráficos de ventas y rendimiento.
- **Clientes y Usuarios**: Gestión de personas (Estructura base).

## Tecnologías

- **Framework**: Next.js 16 (App Router)
- **UI**: CSS Modules + Lucide Icons + Recharts
- **Backend/DB**: Prisma ORM + SQL Server
