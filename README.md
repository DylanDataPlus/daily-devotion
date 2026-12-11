# Better Husband

Prototipo móvil web en español e inglés, sin compilación ni dependencias. Ejecutar `node server.mjs` desde esta carpeta y abrir http://127.0.0.1:4187.

## Funciones

- Dos acciones diarias que rotan entre 16 propuestas, incluido «Procura coquetearle más». La selección se conserva durante el día y las acciones completadas se pueden desmarcar.
- Seguimiento opcional a los 14 días y recordatorios con repetición diaria, semanal o quincenal.
- Sugerencias espontáneas según el historial real de flores, regalos, citas y mensajes de hace 10–45 días. Se considera solo el gesto más reciente de cada tipo; se omiten los que ya tienen seguimiento pendiente. Dos momentos diarios a las 09:00 y 17:00 en la hora local del dispositivo, editables en ajustes. Cada momento se entrega una sola vez con contenido distinto, con la app abierta y sin interrumpir formularios. No se acumulan avisos perdidos. Se pueden desactivar o descartar por el día.
- Exportación iCalendar con alarma y recurrencia; importa el archivo en el calendario del teléfono.
- Perfil de pareja y ciclo opcional con consentimiento explícito, estimación orientativa y recordatorio discreto. Se elimina al desactivarlo.
- Ubicación puntual, no persistida, y lugares de OpenStreetMap dentro de 5 o 10 km. Distancia Haversine en línea recta. En caso de fallo, búsqueda en Google Maps claramente identificada como alternativa sin radio garantizado.
- Datos locales en el navegador y descarga de copia sin datos del ciclo. No hay cuentas ni sincronización.

## Experiencia premium

- Bienvenida opcional de tres pasos: idioma, nombre, intereses, antojo favorito y horarios. Se puede reabrir desde Ajustes.
- Las dos acciones consideran intereses, diversidad y repetición reciente; conservan sus identificadores y las acciones completadas.
- Preparación de una fecha especial próxima y exportación anual al calendario.
- Planificador de citas con presupuesto y notas, guardado como recordatorio; no hace reservas ni afirma precios de negocios.
- Acciones rápidas en avisos internos: confirmar, posponer una hora y cambiar de idea.
- Importación de copias JSON revisable y aditiva: evita duplicados, conserva datos existentes y omite información del ciclo.
- Interfaz y mensajes ES/EN; las notas y nombres personales no se traducen.
- Fotografía editorial aprobada reutilizada en portada, bienvenida, planificación y tarjetas; controles y texto adaptados a móvil.
- Vistas de conexión entre cuentas y Gratis / Plus identificadas como próximas. No envían invitaciones, cobran ni muestran anuncios.

## Verificación

Ejecutar `node tests/app.test.mjs`: 35 comprobaciones de comportamiento. Se revisan además los flujos en navegador y tamaños de teléfono y escritorio. El inventario de recursos está en `ASSET-INVENTORY.json`; los permisos y pendientes de lanzamiento se documentan en `GO-LIVE-REVIEW.md`.

## Límites de esta versión

Las notificaciones del sistema requieren permiso y un navegador compatible. El programador local solo se ejecuta mientras la página puede ejecutar JavaScript; no garantiza avisos en segundo plano. El service worker muestra avisos y permite abrir la aplicación al pulsarlos. No hay servidor push ni geofencing. Los eventos importados en calendarios son independientes de la app y se editan o eliminan allí.

Para producción nativa se necesita implementar notificaciones locales/push, almacenamiento seguro, consentimiento de pareja verificable y revocable entre dispositivos, cuentas, sincronización, integración con mapas y revisión/publicación en App Store y Google Play. La versión actual guarda el consentimiento indicado por el usuario, no verifica la participación de su pareja.

Referencias de implementación: https://wiki.openstreetmap.org/wiki/Overpass_API/Overpass_QL y https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API/Using_the_Notifications_API
