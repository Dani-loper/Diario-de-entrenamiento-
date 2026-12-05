# Sitio público en GitHub Pages y repositorio privado

**Plan:** Tarima es una app de Android (Google Play). No hay versión web pública: iPhone vendrá más adelante si la app funciona.

**El repositorio del código pasa a ser privado.** Sigue haciendo falta: guarda el código, y en cada versión pasa las pruebas y compila y firma el AAB para Play.

**Lo único público es un sitio con las páginas legales** que exigen la ley y Google Play:

| Página | Dirección | Estado |
|---|---|---|
| Portada | https://tarima-app.github.io/ | Ya |
| Política de privacidad | https://tarima-app.github.io/privacidad.html | Ya |
| Borrado de cuenta | (pendiente) | Cuando haya cuentas |
| Condiciones de uso | (pendiente) | Cuando haya funciones sociales |

**Cómo se publica:**
- `scripts/build-site.js` genera esas páginas en `site/`.
- `.github/workflows/sitio.yml` las copia al repositorio público de una organización, que las sirve con GitHub Pages: gratis y sin límite de publicaciones.
- El código de la app nunca sale del repositorio privado.

**Por qué no Cloudflare:** en España, los operadores bloquean direcciones de Cloudflare durante los partidos de LaLiga. La web daba error los sábados (`ERR_CONNECTION_RESET` con datos móviles y tiempo agotado con wifi).

Sigue los pasos **en este orden**.

## 1. Organización y repositorio público
1. En GitHub: tu foto › **Your organizations › New organization › Create a free organization**.
   - Nombre: `tarima-app`. Si está cogido, dime cuál pones.
   - Correo de contacto: tarima.app@proton.me.
2. Dentro de la organización, crea el repositorio **público** `tarima-app.github.io`.
   - El nombre exacto importa: así la dirección queda `https://tarima-app.github.io/`.
   - Créalo con un README para que tenga la rama `main`.
3. En ese repositorio: **Settings › Pages › Build and deployment** → Source: **Deploy from a branch**, rama `main`, carpeta `/ (root)`.

## 2. Token para publicar
1. **Tu foto › Settings › Developer settings › Personal access tokens › Fine-grained tokens › Generate new token**:
   - Resource owner: **tarima-app** (la organización, no tu usuario).
   - Repository access: **Only select repositories** → `tarima-app.github.io`.
   - Permissions › Repository › **Contents: Read and write**.
   - Caducidad: 1 año. Apúntala en el calendario.
2. Si la organización pide aprobar el token, apruébalo en **tarima-app › Settings › Personal access tokens › Pending requests**.
3. En el repositorio del código (`Diario-de-entrenamiento-`) › **Settings › Secrets and variables › Actions › New repository secret**:
   - nombre `SITE_TOKEN`;
   - valor: el token.

## 3. Publicar y comprobar
1. Fusiona el PR. Si el sitio no se publica solo, ve a **Actions › Sitio público › Run workflow**.
2. Comprueba que se abren, con wifi y con datos móviles:
   - https://tarima-app.github.io/
   - https://tarima-app.github.io/privacidad.html

## 4. Retirar Cloudflare
En dash.cloudflare.com › **Workers & Pages › tarima › Settings › Delete**. Si quieres, borra también la cuenta: ya no se usa.

## 5. Ficha de Play
Política de privacidad: `https://tarima-app.github.io/privacidad.html`. Sitio web: `https://tarima-app.github.io/`. Están en `docs/google-play/ficha.md`.

## 6. Pasar a los testers a Google Play
- Los que tienen el APK: al instalar desde Play, la app se instala encima y conservan sus datos (misma firma).
- Los que usan la web de pruebas (`dani-loper.github.io/...`) ven un aviso arriba del calendario: guardar copia, instalar la app de Android e importarla.
- **En iPhone no hay app por ahora**: que guarden su copia igualmente.

## 7. Hacer privado el repositorio del código
**Cuándo:** cuando todos los testers estén en Play y quienes usan la web hayan guardado su copia.

1. **Settings › General › Danger Zone › Change visibility › Private**.
2. GitHub retira la web de pruebas de `dani-loper.github.io`.
3. **Tu foto › Settings › Emails:** marca **«Keep my email addresses private»**.

Desde ese momento, el APK descargado a mano deja de recibir avisos de versión nueva. Las Acciones de GitHub siguen gratis hasta 2.000 minutos al mes; cada PR gasta unos 15.

## Cuando la app esté en producción
Pon el enlace de Google Play en `PLAY_URL` de `scripts/build-site.js`. La portada mostrará el botón «Descargar en Google Play».
