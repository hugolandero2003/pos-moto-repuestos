# 🔧 Guía de Solución de Problemas - MotoPOS

## Problema: "Invalid Refresh Token: Refresh Token Not Found"

### Causas Comunes:
1. ❌ Las variables de entorno no están configuradas
2. ❌ La sesión ha expirado
3. ❌ El localStorage no está disponible
4. ❌ Las cookies no se guardan correctamente

### Soluciones:

#### 1. **Verificar Variables de Entorno**
Asegúrate que tu `.env.local` contenga:
```bash
NEXT_PUBLIC_SUPABASE_URL=tu_url_aqui
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key_aqui
```

#### 2. **Limpiar Caché y Cookies**
En tu navegador:
- Abre DevTools (F12 o Cmd+Opt+I)
- Ve a Application → Cookies
- Elimina todas las cookies de `localhost`
- También limpia el localStorage

#### 3. **Reiniciar el Servidor**
```bash
# Mata el servidor actual (Ctrl+C)
# Luego:
npm run dev
```

#### 4. **Actualizar la Página**
- Recarga completamente con `Cmd+Shift+R` (Mac) o `Ctrl+Shift+F5` (Windows/Linux)
- Evita hacer refresh normal (que puede traer la sesión vieja)

### Flujo Correcto de Autenticación:

1. **Acceso a `/auth`** → Página de Login
2. **Ingresar credenciales** → Supabase autentica
3. **Sesión creada** → Se guarda en localStorage + cookies
4. **Redirección a `/(admin)/dashboard`** → Dashboard protegido
5. **ProtectedRoute verifica sesión** → Si no hay sesión, redirecciona a `/auth`

### Debugging:

Abre la consola de navegador (F12) y ejecuta:
```javascript
// Ver sesión actual
const response = await fetch('/api/auth/session');
console.log(await response.json());

// Ver tokens en localStorage
console.log(localStorage.getItem('sb-ccvakjrmbbxcknqhyesd-auth-token'));
```

## Otros Errores Comunes

### "Cannot find module 'jotai'"
**Solución:** 
```bash
npm install jotai @hookform/resolvers sonner
```

### "You cannot have two parallel pages"
**Solución:** Ya resuelta - eliminamos `/dashboard` y solo usamos `/(admin)/dashboard`

### Las imágenes no se cargan
**Solución:**
1. Ve a Supabase → Storage
2. Crea un bucket llamado `productos`
3. Marca como público
4. Verifica permisos de acceso

### "Cannot POST /api/checkout"
**Solución:** La API está implementada pero necesita tablas en Supabase. Ver `INSTALACION.md`

## Checklist de Configuración Rápida

- [ ] Variables de entorno configuradas en `.env.local`
- [ ] Supabase URL verificada
- [ ] Supabase Anon Key verificada
- [ ] npm install ejecutado
- [ ] npm run dev iniciado sin errores
- [ ] Cookies/localStorage limpiados
- [ ] Página actualizada con Cmd+Shift+R
- [ ] Puedes acceder a `/auth`
- [ ] Puedes loguearte
- [ ] Redirecciona a dashboard

Si todo lo anterior está hecho y sigue sin funcionar, revisa la consola del navegador (F12) para ver el error exacto.
