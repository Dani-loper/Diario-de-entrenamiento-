# Pruebas

Pruebas de extremo a extremo con [Playwright](https://playwright.dev): abren la app en un Chromium sin ventana,
la usan como un usuario (tocar, escribir, elegir) y comprueban el resultado.

```bash
npm install                          # instala Playwright (solo la primera vez)
npx playwright install chromium      # descarga el navegador (solo la primera vez)
npm test                             # todas
npm test -- 13 18                    # solo las que empiezan por 13 y 18
npm run lint                         # revisión estática del código
```

`npm run lint` pasa ESLint y además falla si dos archivos de la app declaran el mismo nombre de primer nivel
(los archivos comparten el ámbito global: en el navegador, el segundo no cargaría). GitHub lo ejecuta antes de las pruebas.

- `run.js` sirve la app en `http://localhost:8123`, ejecuta cada archivo de `e2e/` y resume el resultado.
  Una prueba falla si imprime `FAIL:`, si termina con error o si la página lanza un error de JavaScript.
- `support/fixed-clock.js` da por vista la ventana de bienvenida (salvo con `newContext({ welcome: true })`) y arranca el reloj del navegador el **domingo 22/11/2026 a las 10:00** (y luego avanza con normalidad),
  porque muchas comprobaciones usan fechas concretas. Se puede cambiar con `TEST_NOW=2027-01-15T10:00:00`.
- Las capturas que hacen las pruebas se guardan en `tests/out/` (no se suben al repositorio).
- GitHub las ejecuta en cada pull request (`.github/workflows/tests.yml`); si fallan, las capturas quedan como artefacto.

| Archivo | Qué comprueba |
|---|---|
| 01-sesion-y-graficas | Flujo básico: crear sesión, series, gráficas (prueba de humo) |
| 02-factores | Factores frente a rendimiento con datos sintéticos (humo) |
| 03-analisis | Pantallas de análisis (humo) |
| 04-rpe-rir | Intensidad por RPE, RIR o ambos y su sinergia |
| 05-rts-y-estres | Tabla RTS de %1RM y índice de estrés |
| 06-usuarios | Usuarios: migración, crear, cambiar, borrar |
| 07-informe | Informe de evolución y su PDF |
| 08-video-y-compartir | Vídeo por serie y compartir con datos superpuestos |
| 10-copias | Copias de seguridad locales y avisos |
| 11-musculos | Músculos principal/secundarios, recuento fraccionado, figura |
| 12-modo-y-descansos | Modo sencillo/avanzado y registro de descansos |
| 13-tablas | Tablas de ejercicios (plantillas) |
| 14-coma-decimal | Coma decimal en los campos numéricos |
| 15-evolucion-y-records | Gráfica de evolución del 1RM y Salón de la fama |
| 16-series-por-musculo | Series efectivas, constancia, peso corporal, fuerza relativa |
| 17-favoritos-y-semana | Favoritos, «con el mismo peso», semana del atleta |
| 18-datos-del-dia | Pasos, calorías, mantenimiento estimado |
| 19-referencias-israetel | Zonas MV/MEV/MAV/MRV y editor |
| 20-deltoides | División de hombros en tres deltoides y su migración |
| 21-solapes | Ningún control visible se solapa, a 320/375/390/430 px |
| 22-aviso-ios | Aviso de instalar la app en iPhone |
| 23-peso-sugerido-y-calentamiento | Peso sugerido (y su ajuste con las series de hoy), calentamiento y discos |
| 24-superseries | Superseries: enlazar, descanso tras el último del grupo, tablas |
| 25-aviso-descarga | Aviso de descarga: sin aviso al progresar, aviso por caída de rendimiento y por muchas semanas sin descargar |
| 26-entrenador-atleta | Intercambio por archivo entre dos móviles: crear perfil enlazado, combinar sin perder datos, unificar ejercicios |
| 27-mesociclos | Mesociclos: progresión de RIR y series, descarga, plan por músculo, sesión que toca desde el calendario |
| 28-bienvenida | Ventana de bienvenida del primer arranque y datos del atleta en Usuarios |
| 29-sesiones-abiertas | Aviso de sesiones olvidadas, cierre con la hora de la última serie, cierre automático |
| 30-app-android | Dentro de la app Android (puente simulado): archivos por la hoja de compartir nativa, sin service worker |
| 31-catalogo-y-pesos | Catálogo de 154 ejercicios y músculos nuevos (aductores, trapecio, antebrazo), pesos por músculo secundario, migración desde la versión anterior, editor de pesos, filtro por material |
| 32-almacenamiento-y-version | Datos en IndexedDB, migración desde localStorage, recuperación de cambios pendientes, más de 5 MB, sin IndexedDB, aviso de versión nueva |
| 33-pantallas-sencillas | Avisos tras la campana, calendario plegable, botón «Repetir o tabla», resumen plegado y sin comparar en la sesión abierta, historial de 5, tarjetas vacías ocultas, Ajustes en tres grupos |
| 34-calculos-documentados | Las cifras del ejemplo de `docs/como-se-calcula.md` (1RM, volumen, series por músculo, peso sugerido, calentamiento…) |
| 35-copia-automatica | Copia automática en Documentos/DiarioEntreno (app Android simulada): cuándo escribe, últimos 10 días, permisos, Ajustes |
| 36-rir-dudoso-y-crear-ejercicio | Aviso de RIR dudoso (una serie posterior rinde ≥ 5 % más) y crear un ejercicio desde el buscador con la ficha completa |
| 37-lumbar | Lumbar separado de espalda: migración desde la v3 (catálogo, ejercicios cambiados y propios), barra sin referencia, figura del cuerpo y referencia propia |
| 38-series-por-microciclo | Series por músculo de la semana o microciclo en curso, ‹ › a los anteriores, «Últimos N días» y marca del anterior |
| 39-recorrido | Recorrido de primeros pasos: tras la bienvenida, sesión vacía y primera serie (RIR); saltar, Esc, repetir desde Ajustes; no sale solo a quien ya usa la app |
| 40-cronometro-manual | Cronómetro de descanso automático (al marcar ✓) o manual (botón «Iniciar» en la serie), con calentamientos y superseries |
| 41-descanso-entre-series | Cronómetro «de una serie a la siguiente»: guarda solo el tiempo entre ✓ (no sobrescribe, máx. 20 min, entre ejercicios, tras recargar, superseries) |
| 42-rendimiento | 3 años de datos: récords del informe y memoria del historial iguales al cálculo directo; tiempos de pintado con límites holgados |
| 43-informe-de-error | Registro de errores (también promesas y fallos al guardar), límite de 30, informe sin datos personales, copiar, enviar en Android y borrar |
| 44-escritorio | Pantallas grandes: menú lateral, dos columnas (calendario, Progreso, ficha), sesión a 840 px, Intro avanza de casilla, móvil sin cambios |
| 45-video-con-datos | Vídeo con los datos encima (Mediabunny): MP4 H.264 con el índice al principio, mismos fotogramas y duración, vídeos verticales; «Vídeo original + imagen» en un envío |
| 46-volver-a-la-sesion | Botón flotante «Volver a…»: sesión abierta de hoy, último ejercicio tocado (o el de la última serie), lleva y resalta, encima del cronómetro |
| 47-porcentaje-1rm | Objetivo por %1RM en una serie (peso y repeticiones según RTS), 1RM de referencia fijable a mano, tablas con %, solo en modo avanzado |
| 48-tabla-personal-rm | Tabla personal de RM con los datos de la calculadora (190/160/120): curva, medias RPE, 1RM estimado, series al fallo detectadas, tabla completa, elegir la serie y peso sugerido |
| 49-fase-de-prueba | Aviso de fase de prueba (en la bienvenida o una vez a quien ya la usaba), marca de fundador en las copias, «Enviar comentarios» y contacto |
