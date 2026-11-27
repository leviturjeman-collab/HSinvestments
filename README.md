# HS Investments

Web inmobiliaria estática de HS Investments, con catálogo de 11 activos, fotografías, vídeo de Villa Lario y documentos PDF.

## Ejecutar en local

Requiere Node.js. No necesita instalar dependencias.

```sh
node server.mjs
```

Abrir http://127.0.0.1:4198/.

## Páginas

- `dist/index.html`: portada y selección de cuatro propiedades.
- `dist/servicios.html`: servicios y detalle de cada especialidad.
- `dist/activos.html`: catálogo, filtros y favoritos.
- `dist/propiedad.html?id=HS-LARIO`: ficha individual; admite cualquier referencia del catálogo.

Los archivos publicables están en `dist/`. Se pueden servir con cualquier alojamiento estático. El servidor incluido escucha únicamente en localhost.

El formulario prepara un correo para que el visitante lo revise y envíe desde su aplicación. No hay un backend de envío. Incluye contacto por WhatsApp y teléfono.

Las imágenes de los servicios son ilustrativas. Los datos, fotografías y documentos de los activos proceden del material facilitado por la empresa. Los precios desconocidos se muestran a consultar.
