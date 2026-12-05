# Web en Cloudflare Pages y repositorio privado

Objetivo:
- que el repositorio del código sea **privado**, sin que se rompan la web, la política de privacidad ni el aviso de versiones nuevas del APK;
- tu correo personal deja de verse en el historial de commits.

Sigue los pasos **en este orden**. Si se hacen al revés, la web o las actualizaciones quedan rotas mientras tanto.

## 1. Cloudflare Pages (gratis)
1. Crea una cuenta en dash.cloudflare.com (con el correo de Tarima, mejor que con el personal).
2. **Workers y Pages › Crear › Pages › Conectar con Git** → autoriza GitHub. Concede acceso **solo** a `Diario-de-entrenamiento-`.
3. Configuración de la compilación:

   | Campo | Valor |
   |---|---|
   | Nombre del proyecto | `tarima` (da la dirección `tarima.pages.dev`) |
   | Rama de producción | `main` |
   | Plantilla | Ninguna |
   | Comando de compilación | `node scripts/build-web.js` |
   | Carpeta de salida | `www` |

4. Despliega. Comprueba que se abren:
   - https://tarima.pages.dev/
   - https://tarima.pages.dev/privacidad.html

**Si `tarima` ya está cogido**, Cloudflare dará otra dirección. Dímela y la cambio en la app (constante `NEW_WEB` de `backup.js`) y en la ficha.

Cada fusión en `main` publica la web sola. Los PR generan además una vista previa con otra dirección.

## 2. Repositorio público solo de descargas
1. En GitHub, crea el repositorio **público** `tarima-releases` (vacío, con un README).
2. Crea un token: **Settings › Developer settings › Fine-grained tokens**.
   - Acceso solo a `Dani-loper/tarima-releases`.
   - Permiso **Contents: Read and write**.
   - Caducidad de 1 año. Apúntala.
3. En `Diario-de-entrenamiento-` › **Settings › Secrets and variables › Actions**, crea el secreto `RELEASES_TOKEN` con ese token.
4. Fusiona el siguiente PR. GitHub publicará el APK también en `tarima-releases`.

La app consulta primero `tarima-releases` y, si no está, el repositorio actual. Así no hay corte entre medias.

## 3. Avisar a quien use la versión web
- En la dirección antigua (`dani-loper.github.io/...`), la app muestra **arriba del calendario** un aviso permanente:
  1. guardar copia;
  2. abrir la dirección nueva;
  3. importar la copia.
- Los datos de una web van ligados a su dirección: **no se mudan solos**.
- Escribe también a los testers que usan la web, sobre todo en iPhone.
- Deja pasar unos días.

## 4. Cambiar la ficha de Play
Política de privacidad y sitio web: `https://tarima.pages.dev/...`. Están ya en `docs/google-play/ficha.md`.

## 5. Hacer privado el repositorio
1. Comprueba antes que en `tarima-releases` está el último APK.
2. **Settings › General › Danger Zone › Change visibility › Private**.
3. GitHub retira la web antigua de GitHub Pages al hacerlo privado, porque en el plan gratuito Pages solo funciona con repositorios públicos.
4. **Settings › Emails** de tu cuenta: marca **«Keep my email addresses private»**. Los commits nuevos usarán una dirección `@users.noreply.github.com`.

## Qué cambia y qué no
- **Acciones de GitHub:** el plan gratuito da 2.000 minutos al mes a los repositorios privados. Cada PR gasta unos 15 (pruebas y APK). Si alguna vez se agotan, las compilaciones esperan al mes siguiente.
- **La app de Google Play** no depende de nada de esto.
- **Lo que ya se haya copiado o indexado** del repositorio público no se borra.
