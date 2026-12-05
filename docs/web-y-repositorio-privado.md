# Web en Cloudflare Pages y repositorio privado

**Plan:** Tarima se centra en la app de Google Play. iPhone vendrá más adelante si la app funciona en Android.

Aun así:
- **El repositorio de GitHub sigue haciendo falta**, aunque sea privado. Guarda el código, y en cada versión pasa las pruebas y compila y firma el AAB que se sube a Play.
- **Hace falta una web pública** para la política de privacidad, que Play exige. Cuando haya cuentas, también para la página de borrado de cuenta.
  - Cloudflare Pages la publica gratis desde el repositorio privado.
  - Publica la app web entera: no cuesta nada, no se promociona y sirve de puente para quien tenga iPhone.

Sigue los pasos **en este orden**.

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

Cada fusión en `main` publica la web sola.

## 2. Ficha de Play
Política de privacidad: `https://tarima.pages.dev/privacidad.html`. El enlace ya está en `docs/google-play/ficha.md`.

## 3. Pasar a los testers a Google Play
- Mientras dure la prueba cerrada, invita a los testers que tienen el APK.
- Al instalar desde Play, la app se instala **encima** y conservan sus datos, porque las dos versiones van firmadas con la misma clave (paso 3 de `google-play/pasos.md`).
- Quien use la versión web antigua (`dani-loper.github.io/...`) ve un aviso arriba del calendario:
  1. guardar copia;
  2. abrir la dirección nueva;
  3. importar la copia.
- Los datos de una web van ligados a su dirección: no se mudan solos.

## 4. Hacer privado el repositorio
**Cuándo:** cuando todos los testers estén en Play. A partir de ese momento, el APK descargado a mano deja de recibir avisos de versión nueva: la consulta a GitHub falla en silencio.

1. **Settings › General › Danger Zone › Change visibility › Private**.
2. GitHub retira la web antigua de GitHub Pages, que en el plan gratuito solo funciona con repositorios públicos.
3. En **Settings › Emails** de tu cuenta, marca **«Keep my email addresses private»**. Los commits nuevos usarán una dirección `@users.noreply.github.com`.

## Qué cambia y qué no
- **Acciones de GitHub:** el plan gratuito da 2.000 minutos al mes a los repositorios privados. Cada PR gasta unos 15 (pruebas y APK).
- **Lo que ya se haya copiado o indexado** del repositorio público no se borra.
- **Más adelante:** una versión de la app sin el canal del APK, sin el aviso de versiones de GitHub ni el aviso de mudanza.
