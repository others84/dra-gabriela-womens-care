# Dra Gabriela Womens Care

crea la pagina web utilizando esta plantilla. Gabriela es un médico ginecoobstetra. Las paginas que quiero INICIO, SOBRE MI, SERVICIOS, PREGUNTAS FRECUENTES, CONTACTO. Aqui las fotos. Los datos tomalos de la pagina HTML que te adjunto. El formulario de contacto dejalo pendiente. Quita la seccion de Empleos.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c6153b86-cf05-4236-ab5a-ebac302b9d09).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Avisos por correo en el VPS

Las solicitudes de Contacto se guardan primero en `appointment_requests` y después se envía un aviso a **Ventas@sgcopuebla.com.mx**. Si SMTP falla, la solicitud se conserva: no vuelvas a enviarla para probar el correo. La vista previa de Lovable conserva el formulario sin SMTP; este envío se activa exclusivamente en tu VPS.

### Configuración inicial (Node 22 o posterior)

En `/var/www/dra`, después de descargar los cambios:

```sh
cp .env.smtp.example .env.smtp.local
chmod 600 .env.smtp.local
nano .env.smtp.local
```

Completa `SMTP_HOST`, `SMTP_PORT` (465 con TLS o 587 con STARTTLS), `SMTP_USER` y `SMTP_PASS` con los datos de tu proveedor. `SMTP_FROM` debe ser un remitente autorizado; si queda vacío se usa `SMTP_USER`. No se presupone que `mail.sgcopuebla.com.mx` sea tu servidor SMTP: confírmalo con el proveedor. Contraseñas con `#` o espacios deben ir entre comillas. Los archivos `*.local` están excluidos de Git.

El `.env` existente debe conservar `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` (o sus equivalentes `VITE_`). No necesitas una clave privada de la base de datos. No reemplaces ese archivo por `.env.smtp.local`.

Inicia el servicio de correo y vuelve a registrar el proceso del sitio con ambos archivos de entorno. El ejemplo conserva el puerto **3002**, usado por esta web en Apache; si tu proceso actual usa otro puerto, conserva ese valor.

```sh
cd /var/www/dra
npm install --legacy-peer-deps
NITRO_PRESET=node-server npm run build
pm2 start scripts/smtp-service.mjs --name dra-correo --cwd /var/www/dra --node-args="--env-file=/var/www/dra/.env.smtp.local"
# Solo la primera vez: recrear este proceso para cargar los archivos de entorno.
pm2 delete dra-puig
PORT=3002 pm2 start .output/server/index.mjs --name dra-puig --cwd /var/www/dra --node-args="--env-file=/var/www/dra/.env --env-file=/var/www/dra/.env.smtp.local"
pm2 save
```

El puerto 3103 escucha únicamente en `127.0.0.1`: **no lo publiques en Apache ni abras el firewall**. No se modifica el certificado HTTPS de la web. El proveedor debe permitir conexiones SMTP salientes desde tu VPS y tener SPF/DKIM configurados para el remitente.

### Actualizaciones posteriores

Tu tarea de actualización existente debe instalar dependencias, compilar y reiniciar **los dos** procesos:

```sh
cd /var/www/dra
git pull
npm install --legacy-peer-deps
NITRO_PRESET=node-server npm run build
pm2 restart dra-correo
pm2 restart dra-puig --update-env
pm2 save
```

No se configura aquí un acceso remoto ni una tarea automática en el VPS. La sincronización Git entrega el código; tu automatización ejecuta estos pasos.

### Comprobación real

Envía una solicitud de prueba desde Contacto y revisa **Ventas@sgcopuebla.com.mx**, incluida la carpeta de spam. `pm2 logs dra-correo --lines 30` y `pm2 logs dra-puig --lines 30` permiten detectar fallos sin imprimir los datos de pacientes ni las credenciales. La aceptación SMTP no garantiza llegada a la bandeja: hay que comprobar el buzón. No hay reintentos automáticos; las solicitudes con fallos siguen disponibles en More → Database → `appointment_requests`.

Pruebas locales: `node --test scripts/smtp-service.test.mjs` y `npm test -- --maxWorkers=2`.
