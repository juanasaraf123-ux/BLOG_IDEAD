# Manual de administración — Panel privado del IDEAD

Acceso: `https://<dominio>/admin` (enlace «Funcionarios» del portal). El menú lateral muestra solo las opciones permitidas para su rol.

## 1. Acceso y seguridad de la cuenta

- **Iniciar sesión** con correo y contraseña. Tras 5 intentos fallidos la cuenta se bloquea 15 minutos.
- **Verificación en dos pasos**: *Mi cuenta → Configurar*. Escanee el código QR con una aplicación autenticadora e ingrese el código de 6 dígitos. Si el IDEAD lo exige, el panel no se habilita hasta configurarla.
- **¿Olvidó su contraseña?** en la pantalla de acceso envía un enlace válido por 60 minutos.
- **Cambiar contraseña** en *Mi cuenta* (mínimo 12 caracteres con mayúsculas, minúsculas, números y símbolos).
- Cierre siempre la sesión con **Salir** en equipos compartidos.

## 2. Usuarios y roles (decisión del 17 de diciembre de 2026)

El panel se usa con **tres inicios de sesión**:

| Usuario | Rol | Qué hace |
|---|---|---|
| **Dirección** | Director del IDEAD | Consulta y descarga los expedientes de presupuesto (sin modificarlos), bases de datos e informes; edita las fichas de CAT, programas y proyectos; configura el sitio, los usuarios y las secciones de expedientes. **No ve** el menú *Portal público* (noticias, carrusel, imágenes de los cuadros, fotos y videos): eso es solo de Comunicaciones. |
| **Comunicaciones** | Comunicaciones | Noticias (con galería de fotos), actividades, fotos y videos, **carrusel del inicio**, **imágenes de los cuadros principales del inicio**, equipo IDEAD, cifras del inicio y páginas. Publica directamente. |
| **Presupuesto** | Presupuesto | Crea los **expedientes** de contratos, proyectos, presupuesto y eventos; sube, mueve y borra sus documentos. |

Los demás roles (coordinador, gestión documental, administrador técnico) siguen existiendo por si se necesitan más adelante; se asignan en *Configuración → Usuarios*.

## 3a. Bases de datos (estudiantes, docentes, graduados, personal)

Menú **Bases de datos**. Cada base tiene una tarjeta con su total y la fecha de la última carga.

1. **Plantilla:** botón «Descargar plantilla». Es un Excel con tres hojas: *Datos* (encabezados; los obligatorios en rojo), *Instrucciones* y *Valores válidos* (programas, CAT, dependencias y opciones). Se envía a la oficina con el correo de solicitud.
2. **Cargar:** pestaña «Cargar archivo» → elegir el semestre (estudiantes, docentes y personal) → arrastrar el archivo (.xlsx o .csv) → «Revisar archivo». Revisar no guarda nada: muestra filas leídas, filas correctas y una tabla con cada error (fila, columna y qué corregir).
3. **Confirmar:** «Cargar N registros». Si ya había datos de ese semestre, se reemplazan. Se pueden cargar solo las filas correctas y pedir a la oficina las demás.
4. **Consultar:** totales por CAT, programa, sexo, vinculación, etc., con filtros. Los nombres y documentos solo se ven con el permiso «Ver datos personales» y cada consulta queda en la auditoría.
5. **Historial:** cada carga con quién la hizo y cuándo; la carga vigente se puede **deshacer**.

Permisos: `records.view` (consultar), `records.import` (cargar y deshacer), `records.view_personal` (ver datos personales). El archivo original no se guarda; los datos personales quedan cifrados y la fecha de nacimiento solo se usa para calcular el rango de edad.

## 3. Registrar datos de un indicador (coordinadores)

1. *Catálogo de indicadores* → abra el indicador (use «Solo mis dependencias»).
2. **Nueva carga de datos**. Opciones:
   - **Manual**: *Agregar fila*, elija período y, si aplica, programa/CAT/departamento/categoría; deje «(total)» para el valor total. *Guardar valores*.
   - **Importar Excel/CSV**: descargue la **Plantilla** (incluye instrucciones y códigos válidos), complétela y use *Importar*. El sistema valida cada fila (período existente, valor numérico, porcentajes ≤ 100, desagregaciones admitidas, filas repetidas) e informa la fila con error.
3. **Enviar a revisión**. El lote queda bloqueado para edición.
4. Si se **devuelve**, aparece el comentario del revisor; corrija y vuelva a enviar.

Para corregir datos ya publicados: en la ficha del indicador use **Corregir** sobre el lote publicado; se crea un lote nuevo que, al publicarse, reemplaza al anterior (el anterior se conserva en el historial).

## 4. Revisar y publicar (Director o revisor)

*Inicio* muestra los pendientes. En *Cargas de datos* abra el lote **Enviado**:
- **Aprobar** o **Devolver** (con comentario obligatorio). Quien registró el lote no puede aprobarlo.
- En el lote **Aprobado**: **Publicar en el portal**. Al publicar se reservan automáticamente las cifras pequeñas (por debajo del umbral *k*) en los indicadores agregados.
- **Retirar del portal** si hay un error grave.

En la ficha técnica del indicador el Director registra la **metodología** (y la marca como *Validada*) y la **autorización de publicación** de indicadores sensibles.

## 5. Contenidos (Comunicaciones)

**Inicio del portal:** *Portal público → Carrusel del inicio* (máximo 6 imágenes visibles, en el orden indicado; para quitar una, ábrala y use «Eliminar» o desmarque «Se muestra en el portal») e *Imágenes de los cuadros* (foto de los cuadros «Noticias Destacadas», «Próximas Actividades» y «Equipo IDEAD»). Las noticias admiten una portada y hasta 12 fotos más que se ven en carrusel.


Noticias, Actividades, Multimedia y Páginas siguen el flujo **Borrador → Enviar a revisión → Aprobar y publicar** (o **Devolver**). Una fecha de publicación futura programa el contenido. *Despublicar* lo retira. El HTML se limpia automáticamente al guardar (no se permiten scripts). Las fotografías solo se publican si se marca la **autorización de uso de imagen**. Cada registro tiene **Historial de cambios**.

*Cifras destacadas* del inicio se conectan a un indicador o a un conteo de registros publicados: nunca se escriben a mano.

## 6. Fichas institucionales

- **CAT**: datos de contacto, horarios, historia, fotografía, sedes, espacios y capacidad, línea de tiempo y municipios atendidos. Las coordenadas aparecen en el mapa solo si se marcan como *verificadas*; el responsable solo si su publicación está *autorizada*. Publica el Director.
- **Programas** y **Oferta por CAT** (por período, cupos y si recibe estudiantes nuevos).
- **Proyectos** y **Avances** (cada reporte actualiza el avance y conserva la serie).
- **Listados institucionales**: grupos y semilleros, plataformas digitales (TuAula, CloudLabs), formación continua, opciones de grado, hitos, servicios de bienestar.
- **Convenios**: solo los marcados como públicos aparecen en el portal.

## 7. Documentos

*Documentos → Cargar documento*: título, categoría, confidencialidad (Público, Interno, Restringido, Financiero), dependencia y archivo (PDF, Word, Excel, PowerPoint, ODF, CSV, JPG, PNG; tamaño máximo configurable). Se rechazan ejecutables y archivos cuyo contenido no coincide con su extensión. **Nueva versión** conserva las anteriores. Toda descarga de documentos no públicos queda en la auditoría. Solo los documentos *Público* y *Vigente* se pueden descargar en el portal.

## 7b. Presupuesto: expedientes (contratos, proyectos, presupuesto, eventos)

Menú **Presupuesto**. Cada sección (Contratos, Proyectos, Presupuesto, Eventos) es una lista de **expedientes**; cada expediente guarda sus documentos **por etapa**:

| Sección | Etapas iniciales (se pueden cambiar) |
|---|---|
| Contratos (tipo inicial: OPS; se agregan más en *Configurar secciones*) | Etapa precontractual · Etapa contractual · Documentación para pagos · Acta de liquidación · Acta de adición (si aplica) |
| Proyectos | Formulación del proyecto · Oficio de radicación |
| Presupuesto | Proyección presupuestal IDEAD · Plan anual de adquisiciones |
| Eventos | Evidencias (fotos, listas de asistencia) · Informe (si aplica) |

1. *Presupuesto → Contratos → Nuevo expediente*: nombre u objeto, número de contrato, tipo de contrato, vigencia, contratista, valor y fechas. Guardar.
2. Dentro del expediente, en cada etapa: **Subir documentos** (o arrastrarlos). Se pueden elegir varios a la vez; se suben de uno en uno con barra de progreso. Formatos: PDF, Word, Excel (también .xls/.doc antiguos), PowerPoint, OpenDocument, CSV, imágenes. Tamaño máximo por archivo: 100 MB (*Configuración*).
3. Un documento subido en la etapa equivocada se **mueve** con el selector que aparece al pasar el cursor; se **borra** con la papelera.
4. La lista muestra cuántas etapas obligatorias tienen documentos (p. ej. 3/4) y permite buscar por número, nombre o contratista y filtrar por tipo, vigencia y estado.

**Nada está fijo en el sistema:** en *Presupuesto → Configurar secciones* se crean o renombran secciones, se agregan etapas (y se marcan como «si aplica»), se agregan tipos (de contrato, de evento…) y se cambian los nombres de los datos que se piden («Número de contrato», «Contratista», «Valor»…). Si un nombre se deja vacío, ese dato no se pide en esa sección.

Los documentos se guardan en el almacenamiento privado (no son públicos). Cada carga, descarga y borrado queda registrado con el usuario y la hora.

## 8. Cargar un lote de documentos existentes

Para pasar al sistema documentos que ya existen (p. ej. contratos de vigencias anteriores), un técnico puede ponerlos en una carpeta junto con un archivo `manifest.json` que dice a qué sección, expediente y etapa va cada uno, y ejecutar `php artisan idead:importar-expedientes <carpeta>`. Se puede repetir sin duplicar. El formato está descrito en `backend/app/Console/Commands/ImportDossiers.php`.

## 9. Informes

*Informes → Informe interno de indicadores*: por módulo, período, CAT o programa, en Excel o CSV. Incluye datos aprobados aún no publicados y respeta su rol (el módulo financiero requiere permiso financiero; los coordinadores solo exportan sus dependencias). Para PDF use «Imprimir / PDF» en el módulo del portal.

## 10. Administración técnica

- **Usuarios**: crear, asignar roles y dependencias, desactivar (no se borran, para conservar la trazabilidad), restablecer 2FA.
- **Roles y permisos**: 35 permisos independientes agrupados.
- **Catálogos**: períodos, dependencias, fuentes (con estado de validación del nombre oficial), clasificadores y categorías («Variable: valor» agrupa distribuciones), territorio, niveles, áreas, categorías documentales.
- **Configuración**: contacto, logotipo oficial, enlaces, tamaño máximo de archivos, umbral *k*, exigir 2FA, revisión obligatoria de contenidos.
- **Auditoría**: filtros por acción y fechas (`auth.login`, `auth.failed`, `indicator.publish`, `document.download`, `user.roles_changed`, `report.export`…).
