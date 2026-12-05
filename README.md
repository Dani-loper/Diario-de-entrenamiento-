# Tarima: diario de fuerza

PWA (app web instalable) para registrar sesiones de musculación y fitness desde el móvil. Sin dependencias ni compilación; funciona sin conexión.

## Funciones
- **En el PC** (navegador o «Instalar app» en Chrome o Edge): a partir de 1024 px, menú lateral y dos columnas en Calendario, Progreso y la ficha de cada ejercicio, pensado para que el entrenador analice y prepare tablas o mesociclos. Intro pasa a la casilla siguiente al anotar series. Los datos de cada navegador son independientes: se pasan con los archivos de exportar e importar.
- **Tabla personal de RM** (modo avanzado, ficha de cada ejercicio): RM reales (1RM, 4RM, 8RM o los que se tengan) que sustituyen a la tabla general en todos los cálculos de ese ejercicio; reparto lineal entre pruebas, propuesta de series al fallo del historial y tabla completa en kg (repeticiones × RPE).
- **Elegir la serie / Objetivo por % del 1RM** (modo avanzado): en el menú ⋯ de una serie, eliges % y RIR y la app pone el peso (redondeado a tus discos) y las repeticiones que corresponden según la tabla RTS. El **1RM de referencia** de cada ejercicio puede ser el estimado o uno fijado a mano (máximo probado o «training max»); también lo usan las tablas con %.
- **Volver a la sesión**: con una sesión abierta de hoy, en las demás pantallas aparece un botón flotante con el último ejercicio tocado que lleva directamente a él.
- **Fase de prueba**: aviso único (en la bienvenida o, a quien ya la usaba, en una ventana): hoy todo es gratis; lo básico será siempre gratis y quienes la usen ahora son **fundadores** (marca guardada con los perfiles y en las copias). Ajustes › Acerca de: «Enviar comentarios» a tarima.app@proton.me.
- **Informe de error** (Ajustes › Acerca de): la app guarda los últimos 30 errores en el dispositivo; «Copiar informe» o «Enviar…» manda la versión, el dispositivo, recuentos y los errores, sin nombres ni datos de entrenamiento.
- **Recorrido de primeros pasos**: la primera vez, explicaciones breves sobre el calendario, cómo empezar una sesión y cómo registrar una serie (peso, repeticiones, RIR, ✓, tipo de serie). Se puede saltar y repetir en Ajustes › Acerca de.
- **Modo de atleta** (Ajustes, por usuario): *Sencillo* (series, peso, repeticiones, RIR y descansos) o *Avanzado* (todo lo demás: RPE, material, sensaciones, índice de estrés, %1RM, fatiga, análisis). Cambiar de modo no borra nada.
- **Evolución por ejercicio**: gráfica de la mejor serie de cada sesión (1RM estimado, reps, tiempo o distancia) con eje de fechas real, periodo de 3 M, 6 M, 1 año o todo, línea de récord vigente, récords marcados y detalle al tocar un punto.
- **Series efectivas por músculo** (pantalla Progreso): series de trabajo con RIR ≤ 4 (configurable a ≤ 3) de la semana o microciclo en curso (con ‹ › para los anteriores, «Últimos N días» como alternativa y una marca de lo hecho en el anterior), en recuento fraccionado (principal 1, secundario 0,5), comparadas con las referencias de volumen de Israetel de cada músculo (MV, MEV, MAV, MRV; aproximadas y editables por atleta en Ajustes › Avanzado); las series sin RIR se muestran aparte. Al tocar un músculo, su evolución en 12 semanas.
- **Constancia**: mapa de días entrenados (26 semanas), sesiones por semana y racha de semanas seguidas.
- **Peso corporal y fuerza relativa**: evolución del peso (de las sesiones o anotado en Progreso) y gráfica de cada ejercicio en kg o en × peso corporal.
- **Resumen de ejercicios**: minigráfica y cambio en el periodo (media de las 3 primeras sesiones frente a las 3 últimas) en la lista de Progreso.
- **Con el mismo peso**: en la ficha de cada ejercicio, repeticiones posibles (reps + RIR) con un peso concreto a lo largo del tiempo, para los pesos usados en al menos 2 sesiones.
- **Favoritos**: estrella ☆ en la ficha del ejercicio y en Récords; aparecen primero y se puede filtrar el Salón de la fama por favoritos y/o con vídeo. La lista de Progreso muestra solo los ejercicios usados (y favoritos), con opción de ver todos.
- **Microciclo** (Ajustes › Microciclo, modo avanzado): día de inicio de la semana o microciclos de 5 a 14 días con fecha de inicio. Por defecto, lunes a domingo.
- **Datos del día** (opcionales, en el calendario bajo la fecha y al final de cada sesión): pasos, calorías consumidas y peso corporal. En Progreso, medias por semana y **mantenimiento calórico estimado** (calorías medias de 28 días corregidas por la tendencia del peso, ≈ 7700 kcal/kg); en el análisis de factores, pasos y calorías del día anterior frente al rendimiento; en el informe, pasos y calorías medios del periodo.
- **Peso sugerido**: en cada serie sin peso, el peso (y las repeticiones) propuestos en gris a partir del 1RM estimado (de las series de hoy, de la última sesión o reciente) y del objetivo de reps y RIR; «Rellenar» los escribe.
- **Calentamiento y discos**: un botón pequeño bajo el peso de la siguiente serie abre la rampa de calentamiento y los discos por lado (barra, discos e incremento mínimo configurables); se pueden añadir como series de calentamiento.
- **Superseries**: «Superserie con el siguiente» entre dos ejercicios (en la sesión y en las tablas); el descanso arranca al terminar el último del grupo, con el más largo de ellos.
- **Aviso de posible descarga** (Progreso y calendario): rendimiento de los últimos 14 días frente a las mejores marcas del mes anterior, caídas entre series y semanas seguidas sin una semana suave. Es una ayuda, no un diagnóstico.
- **Entrenador y atleta por archivo**: «Enviar mis datos al entrenador» / «Enviar datos» de un perfil y «Importar datos de un atleta». La primera importación crea el perfil enlazado; las siguientes combinan sin borrar nada (sesiones nuevas + actualizadas, ejercicios con el mismo nombre unificados, tablas). Copia automática antes de combinar.
- **Mesociclos** (en Tablas): días = tablas, 2-6 semanas de carga con el RIR bajando (p. ej. 3 → 1) y, opcionalmente, una serie más por ejercicio cada semana o cada dos; semana de descarga (mitad de series, RIR 4, 90 % de la carga). Plan semana a semana de series por músculo coloreado con las referencias de Israetel. El calendario muestra qué día toca y lo empieza con un botón.
- **Bienvenida**: la primera vez que se abre la app pide nombre, fecha de nacimiento, sexo, altura, peso, experiencia, objetivo y qué se quiere registrar (modo sencillo o avanzado). Todo opcional salvo el nombre; se edita en Usuarios.
- **Sesiones olvidadas**: si una sesión lleva 2 h (configurable) sin actividad, la app pregunta si se cierra; la hora de fin es la de la última serie marcada, para que la duración sea real. Opción de cerrarlas automáticamente.
- **Almacenamiento en IndexedDB** (sin el límite de ~5 MB de localStorage), con diario de escrituras para no perder el último cambio si la app se cierra de golpe; migración automática desde versiones anteriores.
- **App Android**: muestra su versión y avisa cuando hay una nueva en GitHub Releases (los APK instalados a mano no se actualizan solos). La versión de Google Play (el AAB que compila GitHub Actions) no lo hace: se actualiza desde la tienda. Ficha, gráficos y pasos para publicar en [docs/google-play](docs/google-play/pasos.md).
- **Salón de la fama** (pestaña Récords): récord de cada ejercicio y máximos reales por repeticiones (1-12 RM), con acceso directo al vídeo de la serie y filtro «con vídeo».
- **Tablas de ejercicios** (plantillas de sesión, comunes a todos los usuarios del dispositivo): ejercicios con series prescritas (tipo, repeticiones o rango, RIR, %1RM), descanso objetivo e indicaciones. Se cargan al crear una sesión o dentro de una sesión: los campos se rellenan y el peso se calcula con el 1RM estimado de cada atleta (sin %, a partir de reps + RIR con la tabla RTS). Las series cargadas no cuentan en estadísticas hasta marcarlas con ✓. También se puede guardar una sesión como tabla. Se incluyen en las copias de seguridad.
- **Descansos entre series**: campo «⏱ Descanso» editable bajo cada serie (m:ss o segundos). Al marcar ✓ arranca un cronómetro (o, en modo manual —Ajustes › Descansos—, con el botón «Iniciar» de la última serie hecha; en el modo «de una serie a la siguiente», el tiempo entre dos ✓ se guarda solo como descanso, incluida la ejecución); «⏹ Parar» rellena el campo con el tiempo transcurrido y ✕ lo descarta. La app no calcula descansos por su cuenta. Descanso objetivo por ejercicio (avanzado), descanso medio en el resumen y en el CSV.
- **Usuarios** (perfiles locales, pensados para entrenadores): cada usuario tiene sus propias sesiones, catálogo, material y ajustes. La pantalla de usuarios permite crear, editar, cambiar y borrar (confirmando con el nombre), y el usuario activo está siempre visible arriba. Se puede exportar e importar la copia de todos los usuarios en un solo archivo. Los datos de versiones anteriores se migran al usuario «Yo».
- **Calendario** como pantalla de inicio: puntos en los días con sesión, crear sesión en el día seleccionado (hoy por defecto) y **buscador** (ejercicio, notas, material, sensaciones; sin importar tildes).
- **Antes de empezar** (opcional): peso corporal, sueño, energía, estrés, factores rápidos (dormí mal, estrés, molestias, cafeína…), sensaciones y observaciones.
- **Datos en el registro de series**: 1RM/volumen de hoy frente a la vez anterior, récord previo y gráfica desplegable (📈).
- **Resumen de sesión**: volumen, series, reps, RPE medio, récords, barras por ejercicio y grupo, y tendencia frente a sesiones con el mismo nombre.
- **Intensidad por ejercicio con RPE, RIR o ambos**: la app recuerda el modo de cada ejercicio. En modo combinado propone uno a partir del otro (RPE ≈ 10 − RIR) y avisa si no cuadran. El 1RM estimado usa el RIR con prioridad.
- **Intensidad relativa (%1RM)** por serie con la tabla RTS de Tuchscherer (repeticiones + RIR). Solo de 1 a 12 repeticiones y RIR 0–3,5; fuera de ese rango no se calcula. El 1RM estimado sale de la misma tabla.
- **Índice de estrés (Stress Index)** como sistema de cuantificación de cada sesión (o por defecto en Ajustes): multiarticular 1,4 − 0,2·RIR y monoarticular 1,3 − 0,2·RIR (RIR 0–5), con el índice por serie, ejercicio y grupo muscular.
- **Análisis** con pestañas: factores y rendimiento; carga semanal (índice de estrés por semana y por grupo); intensidad (zonas de %1RM y %1RM medio semanal).
- **Informe de evolución en PDF** (Progreso → Informe): periodo de 1, 3, 6 o 12 meses; resumen con comparación frente al periodo anterior; evolución por ejercicio (media de las 2 primeras frente a las 2 últimas sesiones, con gráfica); carga semanal (solo semanas completas); reparto por grupo y por zona de %1RM; volumen por músculo con la figura del cuerpo (media semanal del periodo); bienestar, peso corporal y comentarios del entrenador. El PDF se genera en el propio móvil con jsPDF (también en iPhone) y se comparte o descarga; queda además la opción de imprimir.
- **Vídeo por serie** (icono de cámara junto al descanso, o menú ⋯ de la serie): grabar con la cámara o elegir de la galería un vídeo, que se guarda en el almacenamiento interno de la app (IndexedDB) y se puede reproducir, cambiar, borrar o «Guardar en el móvil». Los vídeos no entran en la copia de seguridad JSON; Ajustes muestra el espacio usado.
- **Compartir una serie** (no incluye el nombre del atleta):
  - **vídeo con los datos superpuestos**: se genera en el móvil fotograma a fotograma con [Mediabunny](https://mediabunny.dev) y WebCodecs, en MP4 H.264 + AAC con el índice al principio (compatible con WhatsApp);
  - **vídeo original + imagen con los datos**, en un solo envío;
  - **imagen 4:5** con los datos (con un fotograma del vídeo si lo hay);
  - **texto**.
- **Técnica en YouTube**: búsqueda del ejercicio en YouTube y un vídeo de referencia guardado para cada ejercicio (solo enlaces https).
- **Copias de seguridad locales** (sin nube):
  - *Copias automáticas dentro de la app*: una al día y otra antes de restaurar, importar o borrar; se conservan las últimas 14 y se pueden restaurar o guardar. Sirven para deshacer errores, no protegen si se borran los datos del navegador o se pierde el móvil.
  - *Guardar copia en el móvil*: archivo con todos los usuarios mediante el menú de compartir (iPhone: «Guardar en Archivos») o descarga (Android: carpeta Descargas). Todas las exportaciones usan este mismo sistema.
  - *Copia automática en el móvil* (solo app Android, activada por defecto): cada día que cambian los datos se guarda una copia completa en *Documentos/DiarioEntreno* (últimos 10 días). Sobrevive a desinstalar la app; para no perderla con el móvil, sincroniza esa carpeta con Drive o pásala al ordenador.
  - *Aviso* en el calendario si hace más de 14 días que no se guarda una copia fuera de la app (la copia automática en el móvil cuenta).
- **Cómo se calcula cada cifra**: [docs/como-se-calcula.md](docs/como-se-calcula.md), con un ejemplo comprobado por la prueba 34.
- **¿RIR bien anotado?**: si una serie rinde un 5 % más (1RM estimado) que una anterior del mismo ejercicio, se avisa de que en la anterior probablemente quedaban más repeticiones y se sugiere el RIR que encaja (también en modo sencillo).
- **Fatiga**: aviso de caída de rendimiento entre series (1RM estimado ≥10% por debajo de la mejor serie del día) y recuento de series al fallo, con RIR 0 o RPE ≥ 9,5.
- **Carga interna** de la sesión (sRPE × minutos, método de Foster).
- **Ayuda ⓘ** junto a los términos técnicos (RPE, RIR, 1RM estimado, volumen, carga interna, error estándar, correlación…), que abre una explicación.
- **Factores y rendimiento** (Progreso → 🔬): rendimiento relativo de cada sesión frente a la mediana de ±6 semanas de cada ejercicio, comparado por factor marcado, sueño, energía y estrés, con un criterio de ±2 errores estándar.
- **Ejercicios manuales**: crear/editar desde Progreso o Ajustes, además del catálogo por defecto.
- **Sesiones**: fecha, nombre, peso corporal, energía (1-5), horas de sueño, notas, RPE de sesión y duración automática.
- **Ejercicios** con catálogo editable. Catálogo base de **155 ejercicios** de gimnasio comercial y doméstico (barra, mancuernas, máquina, polea, peso corporal, kettlebell, bandas; filtrables por material). Cada ejercicio tiene un **músculo principal** (pectoral, espalda, trapecio, deltoides anterior, lateral y posterior, bíceps, tríceps, antebrazo, abdomen, glúteos, aductores, cuádriceps, femoral, gemelos, o ninguno en cardio) y **varios secundarios con su peso** (¾, ½ o ¼ según la evidencia; ver [docs/volumen-por-musculo.md](docs/volumen-por-musculo.md)). Cuatro tipos de registro: peso×reps, peso corporal (+lastre), tiempo y distancia.
- **Figura del cuerpo** (frontal y posterior) coloreada según el volumen por músculo, en el resumen de cada sesión y en la carga semanal. Conteo fraccionado: cada serie cuenta 1 para el principal y 0,5 para cada secundario (Pelland et al., 2024); en sesiones con índice de estrés se reparte el IE con los mismos pesos.
- **Series**: kg, reps, RPE (6–10), tipo (efectiva, calentamiento, drop set, al fallo) y marca de hecha.
- **Material por ejercicio** (straps, zapatillas de halterofilia, cinturón, rodilleras…), editable en Ajustes.
- **Notas** por ejercicio y por sesión.
- Muestra lo que hiciste **la vez anterior** y rellena las cargas de partida.
- **Repetir/duplicar** una sesión anterior.
- **Temporizador de descanso** al marcar una serie (vibración + pitido).
- **Progreso**: 1RM estimado (Epley corregido por RPE), récords, volumen, gráfica, tabla de cargas e historial **filtrable por material** (p. ej. peso muerto con/sin straps).
- **Exportar/importar** JSON y exportar CSV (para Excel/Sheets).

## Uso
La app web sirve para desarrollar y probar (`npm test`); no hay versión web pública. El sitio público (https://tarima-app.github.io/: portada y política de privacidad) lo genera `node scripts/build-site.js` y lo publica `.github/workflows/sitio.yml`. Pasos en [docs/web-y-repositorio-privado.md](docs/web-y-repositorio-privado.md).
En local: `python3 -m http.server` y abre http://localhost:8000.

Los datos se guardan solo en el navegador del dispositivo: **exporta copias de seguridad con regularidad** (Ajustes → Exportar todos los usuarios). No hay sincronización entre dispositivos: el usuario no puede apuntar desde su propio móvil.

## Privacidad

Los datos se guardan solo en el dispositivo (sin servidor, cuentas, publicidad ni analítica). Texto completo: [docs/privacidad.md](docs/privacidad.md) y en la app (Ajustes › Privacidad).

## Pruebas

`npm test` ejecuta las pruebas de extremo a extremo (Playwright). Detalles en [tests/README.md](tests/README.md). GitHub las pasa en cada pull request.

## Base científica
- Zourdos et al. (2016): escala RPE basada en repeticiones en reserva (RPE ≈ 10 − RIR).
- Precisión del RIR: mejor cerca del fallo y con pocas repeticiones; se suele infraestimar lejos del fallo (Helms, Zourdos y colaboradores).
- Foster et al. (2001): sRPE × duración como carga interna.
- Tabla RTS (M. Tuchscherer, Reactive Training Systems): %1RM según reps + RIR. Celdas contrastadas: 1@10=100, 1@9,5=97,8, 1@9=95,5, 2@10=95,5, 3@10=92,2, 5@10=86,3, 5@8=81,1.
- Índice de estrés: concepto de M. Tuchscherer; valores difundidos por PowerExplosive y Vitónica. No está validado en literatura revisada por pares.

## Dependencias incluidas
- [jsPDF](https://github.com/parallax/jsPDF) 4.2.1 (MIT), en `vendor/`, cargado solo al generar un PDF. Licencia en `vendor/jspdf.LICENSE`.
