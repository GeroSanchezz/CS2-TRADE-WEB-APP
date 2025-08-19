# CS2 Inventory Viewer

Una aplicación web moderna construida con Next.js 14 que permite a los usuarios autenticarse con Steam y visualizar su inventario de Counter-Strike 2.

## 🚀 Características

- **Autenticación Steam OpenID**: Login seguro usando Steam
- **Visualización de Inventario**: Muestra items de CS2 en una grilla responsive
- **Protección de Rutas**: Middleware para proteger páginas privadas
- **API Routes**: Endpoints seguros para obtener datos del inventario
- **Diseño Moderno**: UI minimalista con TailwindCSS
- **TypeScript**: Tipado completo para mejor desarrollo

## 🛠️ Tecnologías

- **Next.js 14** (App Router)
- **TypeScript**
- **TailwindCSS**
- **Steam OpenID**
- **Steam Web API**

## 📋 Requisitos Previos

1. **Steam API Key**: Obtén tu clave en [Steam Web API](https://steamcommunity.com/dev/apikey)
2. **Node.js 18+**
3. **npm o yarn**

## 🔧 Instalación

1. **Clona el repositorio**
\`\`\`bash
git clone <repository-url>
cd steam-cs2-inventory
\`\`\`

2. **Instala dependencias**
\`\`\`bash
npm install
\`\`\`

3. **Configura variables de entorno**
\`\`\`bash
cp .env.example .env.local
\`\`\`

Edita `.env.local` con tus valores:
\`\`\`env
STEAM_API_KEY=tu_steam_api_key_aqui
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=tu_secret_aleatorio_aqui
NODE_ENV=development
\`\`\`

4. **Ejecuta en desarrollo**
\`\`\`bash
npm run dev
\`\`\`

## 🏗️ Estructura del Proyecto

\`\`\`
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── steam/
│   │   │   └── logout/
│   │   └── inventory/
│   ├── inventory/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── ui/
│   ├── inventory-grid.tsx
│   ├── logout-button.tsx
│   └── steam-login-button.tsx
├── lib/
│   ├── auth.ts
│   ├── openid.ts
│   ├── steam.ts
│   └── types.ts
├── middleware.ts
└── README.md
\`\`\`

## 🔐 Flujo de Autenticación

1. Usuario hace clic en "Login with Steam"
2. Redirección a Steam OpenID
3. Steam valida credenciales
4. Callback procesa respuesta y crea sesión
5. Usuario es redirigido a `/inventory`
6. Middleware protege rutas privadas

## 📡 API Routes

### `GET /api/auth/steam`
Inicia el proceso de autenticación con Steam OpenID.

### `GET /api/auth/steam/callback`
Procesa el callback de Steam y establece la sesión del usuario.

### `POST /api/auth/logout`
Cierra la sesión del usuario eliminando las cookies.

### `GET /api/inventory`
Obtiene el inventario de CS2 del usuario autenticado.

## 🛡️ Seguridad

- **Cookies HttpOnly**: Las sesiones se almacenan de forma segura
- **Middleware de Protección**: Rutas privadas protegidas automáticamente
- **Validación OpenID**: Verificación completa de respuestas Steam
- **Rate Limiting**: Cache de 5 minutos para requests de inventario

## 🚀 Despliegue

### Vercel (Recomendado)

1. **Conecta tu repositorio a Vercel**
2. **Configura variables de entorno en Vercel**
3. **Actualiza NEXTAUTH_URL** con tu dominio de producción
4. **Despliega**

### Variables de Entorno para Producción

\`\`\`env
STEAM_API_KEY=tu_steam_api_key
NEXTAUTH_URL=https://tu-dominio.vercel.app
NEXTAUTH_SECRET=secret_super_seguro_para_produccion
NODE_ENV=production
\`\`\`

## 🐛 Solución de Problemas

### Error: "Authentication failed"
- Verifica que tu Steam API Key sea válida
- Asegúrate de que NEXTAUTH_URL esté configurado correctamente

### Error: "Failed to fetch inventory"
- El inventario del usuario debe ser público
- Verifica que el usuario tenga items de CS2
- Revisa los logs para errores de rate limiting

### Error: "Not authenticated"
- Las cookies pueden haber expirado
- Intenta hacer logout y login nuevamente

## 📝 Notas de Desarrollo

- **Rate Limiting**: Steam limita requests, usa cache apropiadamente
- **Inventarios Privados**: Solo funcionan inventarios públicos de Steam
- **CORS**: Steam Community no permite CORS, se usa proxy server-side
- **Imágenes**: Se cargan desde CDN de Steam Community

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 🙏 Agradecimientos

- [Steam Web API](https://steamcommunity.com/dev) por proporcionar acceso a datos
- [Next.js](https://nextjs.org/) por el excelente framework
- [TailwindCSS](https://tailwindcss.com/) por el sistema de diseño
