# 🚀 Deployment Guide - CS2 Trading Hub

Esta aplicación está **100% lista para producción** y usa **únicamente Supabase** como base de datos.

## 📋 Pre-requisitos

### 1. Supabase Setup
1. Crea un proyecto en [Supabase](https://supabase.com)
2. Ve a **SQL Editor** y ejecuta el script `scripts/supabase-schema.sql`
3. Obtén tu **Project URL** y **Anon Key** desde Settings > API

### 2. Steam API Key
1. Ve a [Steam Web API](https://steamcommunity.com/dev/apikey)
2. Registra tu dominio y obtén tu API Key

## 🔧 Variables de Entorno

### Para Desarrollo (.env.local)
\`\`\`env
STEAM_API_KEY=tu_steam_api_key
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=tu_secret_aleatorio_muy_largo
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_de_supabase
NODE_ENV=development
\`\`\`

### Para Producción (Vercel/Netlify)
\`\`\`env
STEAM_API_KEY=tu_steam_api_key
NEXTAUTH_URL=https://tu-dominio.vercel.app
NEXTAUTH_SECRET=tu_secret_super_seguro_para_produccion
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_de_supabase
NODE_ENV=production
\`\`\`

## 🚀 Deploy en Vercel

### 1. Conectar Repositorio
1. Ve a [Vercel](https://vercel.com)
2. Importa tu repositorio de GitHub
3. Selecciona el framework: **Next.js**

### 2. Configurar Variables de Entorno
En Vercel Dashboard > Settings > Environment Variables:
- `STEAM_API_KEY`
- `NEXTAUTH_URL` (tu dominio de Vercel)
- `NEXTAUTH_SECRET`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3. Deploy
1. Click **Deploy**
2. Espera a que termine el build
3. ¡Tu app estará live!

## 🚀 Deploy en Netlify

### 1. Conectar Repositorio
1. Ve a [Netlify](https://netlify.com)
2. **New site from Git**
3. Conecta tu repositorio

### 2. Build Settings
- **Build command**: `npm run build`
- **Publish directory**: `.next`
- **Framework**: Next.js

### 3. Environment Variables
En Site Settings > Environment Variables, agrega todas las variables listadas arriba.

## ✅ Verificación Post-Deploy

### 1. Debug Panel
1. Ve a tu sitio deployado
2. Click en **"Debug"** (esquina inferior derecha)
3. Click **"Run Tests"**
4. Verifica que todo esté ✅ verde

### 2. Funcionalidades a Probar
- ✅ **Login con Steam** funciona
- ✅ **Inventario** se carga correctamente
- ✅ **Crear trades** funciona
- ✅ **Ver "My Trades"** muestra trades
- ✅ **Marketplace** muestra todos los trades
- ✅ **Búsqueda** encuentra trades

## 🔍 Troubleshooting

### Error: "Missing Supabase environment variables"
- Verifica que `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` estén configuradas
- Asegúrate de que no tengan espacios extra

### Error: "Failed to connect to Supabase"
- Verifica que el proyecto de Supabase esté activo
- Ejecuta el script SQL en Supabase SQL Editor
- Verifica que las políticas RLS estén configuradas

### Error: "Steam API error"
- Verifica que `STEAM_API_KEY` sea válida
- Asegúrate de que el dominio esté registrado en Steam

### Trades no aparecen
- Usa el Debug Panel para verificar conexión a Supabase
- Revisa los logs en Vercel/Netlify Functions
- Verifica que las tablas estén creadas correctamente

## 📊 Monitoreo

### Logs en Vercel
- Ve a **Functions** tab para ver logs de API routes
- Busca errores en tiempo real

### Logs en Netlify
- Ve a **Functions** tab
- Revisa los logs de las serverless functions

### Supabase Dashboard
- Monitorea queries en **SQL Editor**
- Revisa **Table Editor** para ver datos
- Usa **Logs** para debugging

## 🔒 Seguridad en Producción

### 1. NEXTAUTH_SECRET
- Usa un string aleatorio de al menos 32 caracteres
- Nunca uses el mismo secret en desarrollo y producción

### 2. Supabase RLS
- Las políticas están configuradas para permitir acceso completo
- En producción avanzada, considera políticas más restrictivas

### 3. Steam API Key
- Mantén tu API key privada
- Registra solo los dominios que necesites

## 📈 Escalabilidad

Esta aplicación está diseñada para escalar:
- ✅ **Supabase** maneja millones de registros
- ✅ **Next.js** con SSR/SSG optimizado
- ✅ **Vercel Edge Functions** para baja latencia
- ✅ **Cache de inventarios** reduce llamadas a Steam API

## 🎯 Próximos Pasos

Una vez deployado, puedes:
1. **Configurar dominio personalizado**
2. **Agregar analytics** (Google Analytics, Vercel Analytics)
3. **Implementar notificaciones** push
4. **Agregar más juegos** además de CS2
5. **Implementar sistema de ratings** para usuarios

---

**¡Tu aplicación está 100% lista para producción!** 🚀
