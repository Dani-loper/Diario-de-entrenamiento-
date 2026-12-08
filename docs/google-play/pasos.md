# Publicar Tarima en Google Play — pasos y respuestas de los formularios

Textos de la ficha: [ficha.md](ficha.md). Gráficos: [graficos/](graficos/) (se regeneran con `node scripts/make-store-graphics.js`).

## 1. Cuenta de desarrollador
1. Ve a play.google.com/console y elige una **cuenta personal**.
   - Pago único de 25 USD.
   - Verificación de identidad con DNI.
   - Verificación del teléfono y del correo de contacto.
2. Usa como correo de contacto **tarima.app@proton.me**. Google lo muestra en la ficha.
3. Las cuentas personales nuevas deben hacer una **prueba cerrada** antes de poder publicar en producción:
   - con **al menos 12 testers**;
   - durante **14 días seguidos**.

   Ver el paso 6.

## 2. Crear la app
| Campo | Respuesta |
|---|---|
| Nombre | Tarima: diario de fuerza |
| Nombre del paquete (si lo pide) | `io.github.tarima_app` (permanente; es el del AAB) |
| Idioma predeterminado | Español (España) |
| App o juego | App |
| Gratis o de pago | **Gratis** |

Tarima entra como app **gratuita**. Esta elección no se puede cambiar después, pero **no impide** cobrar más adelante dentro de la app (compra única Pro o suscripción). Es lo que encaja con el plan acordado.

## 3. Firma de la app (importante: decide si las versiones de Play y del APK se instalan una encima de otra)
Ruta en Play Console: **Probar y publicar › Configuración › Integridad de la app › Firma de apps** (el nombre del menú puede variar).

Elige **usar tu propia clave**: «Exportar y subir una clave de un almacén de claves Java», con la herramienta **PEPK**.
- Usa el almacén de claves con el que GitHub firma hoy el APK: tu copia de `release.keystore`, con su contraseña y su alias.
- Play da un comando `java -jar pepk.jar …` con una clave de cifrado:
  1. ejecútalo en tu ordenador;
  2. sube el archivo `.zip` que genera.
- Esa misma clave sirve también como **clave de subida**. No hay que cambiar nada en GitHub: el AAB ya sale firmado con ella.

**Por qué:** si Google genera una clave nueva, la versión de Play y el APK de GitHub tendrán firmas distintas. Entonces, quien tenga el APK instalado no podrá actualizar desde Play sin desinstalar antes, y **perdería sus datos** si no tiene copia. Con tu clave, las dos versiones se instalan una encima de otra y los datos se conservan.

**Riesgos y avisos:**
- Esa clave pasa a ser la única que firma la app en todas partes. Si se pierde o se filtra, el problema es serio. Guarda dos copias fuera del ordenador, por ejemplo en un USB y en un gestor de contraseñas.
- Nunca la subas al repositorio.
- Google ha empezado a ofrecer por defecto una firma «híbrida» con claves que genera él. Si al crear la app solo aparece esa opción, **para y avísame antes de aceptar**.

## 4. Subir el AAB
1. Fusiona en `main`. GitHub compila y publica en **Releases** el `tarima-1.X.apk` y el `tarima-1.X.aab`.
   - El AAB también está en la pestaña **Actions**, como artefacto «aab».
2. Descarga el `.aab` en el ordenador y súbelo en **Prueba cerrada › Crear versión**.
3. Notas de la versión (es-ES): «Primera versión en Google Play. Tarima está en fase de prueba: cuéntanos qué echas en falta desde Ajustes › Acerca de › Enviar comentarios.»

La versión del AAB es la **versión de Play**:
- no consulta GitHub ni avisa de versiones nuevas;
- en Ajustes aparece «Google Play (se actualiza desde la tienda)».

Es obligatorio: **Google Play no permite que una app se actualice fuera de la tienda**. El APK de GitHub sigue avisando como hasta ahora.

## 5. Contenido de la app (Política › Contenido de la app)
| Formulario | Respuesta |
|---|---|
| Política de privacidad | https://tarima-app.github.io/privacidad.html |
| Anuncios | **No** contiene anuncios |
| Acceso a la app | Todas las funciones están disponibles **sin restricciones**: no hay inicio de sesión |
| Público objetivo | **18 años o más** (ver nota) |
| Apps de noticias | No |
| Apps gubernamentales | No |
| Funciones financieras | Ninguna |
| Apps de salud | Marca la categoría de **actividad física / fitness**. No es un producto sanitario: no diagnostica ni trata nada |
| Permisos sensibles | Ninguno que requiera declaración. Solo internet (YouTube) y almacenamiento en Android 10 o anterior |

**Nota sobre el público objetivo:**
- Con «18 o más», la app queda fuera de los requisitos de apps para menores.
- Los menores pueden instalarla igualmente: este dato no la bloquea.
- Si más adelante quieres dirigirte a menores de 16 o 17 años, se puede cambiar.
- Menores de 13 años: no. Exigiría cumplir la política de Familias.

### Clasificación de contenido (cuestionario IARC)
| Pregunta | Respuesta |
|---|---|
| Categoría | «Todos los demás tipos de apps» (no es juego ni red social) |
| Violencia, sexo, lenguaje, drogas, apuestas | No |
| ¿Los usuarios pueden interactuar o intercambiar contenido entre sí **dentro** de la app? | **No**. Compartir con el menú del sistema (WhatsApp, correo) no cuenta |
| ¿Comparte la ubicación del usuario? | No |
| ¿Permite compras digitales? | No (por ahora) |

Resultado esperado: PEGI 3 o equivalente.

**Cuando lleguen las funciones sociales (gymbros, likes), habrá que repetir este cuestionario** y responder que sí hay interacción entre usuarios.

### Seguridad de los datos
| Pregunta | Respuesta |
|---|---|
| ¿Recoge o comparte la app alguno de los tipos de datos de usuario obligatorios? | **No** |

**Por qué «No»:**
- Para Google, «recoger» es transmitir datos **fuera del dispositivo**. Tarima guarda todo en el móvil, sin servidor ni analítica.
- Los envíos que inicia el usuario con el menú de compartir (copias, PDF, vídeos, informe de error) van a la app que él elige. Google los excluye de forma expresa.
- «Enviar comentarios» abre la app de correo del usuario. Tarima no envía nada.
- La versión de Play **no** conecta con GitHub. Por eso se separaron las dos versiones: si conectara, habría que declarar la dirección IP.
- YouTube solo se abre cuando el usuario pulsa «Técnica», en el navegador o en la app de YouTube, no dentro de Tarima.

Con «No», el resto del formulario (cifrado en tránsito, borrado) no se pregunta.

**Cuando haya cuentas o funciones sociales (Supabase), este formulario cambia por completo:** habrá que declarar nombre, correo, contenido del usuario, ubicación aproximada, etc.

### Ficha de la tienda
Copia los textos de [ficha.md](ficha.md) y sube los gráficos:
- icono 512 × 512;
- gráfico de funciones 1024 × 500;
- capturas `captura-1` a `captura-6`.

## 6. Prueba cerrada (12 testers, 14 días)
1. **Probar y publicar › Prueba cerrada › Crear canal**.
2. Testers por **lista de correos**: hasta 12 o más direcciones de cuentas de Google. Un grupo de Google también vale.
3. Comparte el enlace de inscripción («Unirse en la Web»).
   - Cada tester debe aceptar e **instalar desde Play**.
   - Debe **mantenerse inscrito los 14 días**: si se da de baja, deja de contar.
4. Pide a los testers que la usen de verdad: Google pregunta después qué cambiaste a partir de sus comentarios.
5. Pasados los 14 días, **Solicitar acceso a producción** y responde al cuestionario:
   - cómo reclutaste a los testers;
   - qué comentarios recibiste;
   - qué cambiaste.

Testers que ya tienen el APK de GitHub: con la firma del paso 3, la versión de Play se instala encima y conservan sus datos. Si Play da «conflicto de firma», **que no desinstalen**: avísame.

## 7. Producción y obligaciones fiscales
- Mientras sea gratis y sin compras, no hay ingresos que declarar.
- Antes de activar el plan Pro hay que:
  - crear el **perfil de pagos**;
  - revisar el alta como autónomo y la declaración de **comerciante** de la DSA, que ya estudiamos.
- A partir de ahí, Google muestra en la ficha la dirección y el teléfono del comerciante.
