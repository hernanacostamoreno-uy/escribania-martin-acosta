# Escribanía Martín Acosta

Sitio web profesional para un escribano público de Rocha, Uruguay. Proyecto de portfolio de Hernán Acosta Moreno, desarrollado con asistencia de IA.

**Sitio en funcionamiento:** [martin acosta — escribano público](https://escribano-martin-acosta-rocha.copperibis8192.chatgpt.site/)

## Funcionalidades

- Diseño responsive con identidad visual propia, retrato profesional, ilustración de fachada y pluma animada que dibuja el monograma MA con trazos caligráficos.
- Siete servicios notariales con consultas por WhatsApp y correo.
- Asistente de trámites en tres pasos con orientación preliminar y mensaje editable, sin envío automático.
- Indicador de atención en tiempo real con zona horaria America/Montevideo, horarios de verano e invierno y pausa de mediodía.
- Solicitud de entrevista desde el asistente con motivo editable, fecha y hora de preferencia. Martín confirma la disponibilidad.
- Mapa orientativo integrado, controles de zoom y enlace a Google Maps.
- Tarjeta digital vCard y código QR.
- Carrusel de reseñas de Google con pausa, gestos táctiles y navegación por teclado. Las cuatro opiniones y la calificación son estáticas.
- Navegación por teclado, enlaces accesibles y respeto a la preferencia de movimiento reducido.

## Tecnologías y estructura

HTML5, CSS3 y JavaScript sin frameworks ni dependencias de ejecución.

```
dist/
  index.html       # Contenido y estructura
  styles.css       # Diseño y versiones responsive
  hours.js         # Horarios y estado de atención
  app.js           # Formularios e interacciones
  assistant.js     # Asistente de trámites
  reviews.js       # Carrusel de reseñas
  assets/         # Imágenes, logotipo y QR
  martin-acosta.vcf
  robots.txt
  sitemap.xml
tests/
  hours.test.cjs   # Pruebas de reglas de horario
  assistant.test.cjs # Combinaciones de consultas y enlaces
  reviews.test.cjs   # Rotación, controles y gestos del carrusel
```

## Ejecución local

Requiere Python 3 para el servidor estático y Node.js 18 o superior para ejecutar las pruebas.

```bash
python -m http.server 8000 --directory dist
```

Abrir http://localhost:8000.

```bash
node --test tests/*.test.cjs
```

## Calidad y próximos pasos

- Validar accesibilidad y rendimiento con Lighthouse en escritorio y móvil.
- Ampliar las pruebas a navegación, formularios y enlaces.
- Configurar fechas excepcionales confirmadas por el escritorio.
- Preparar el dominio propio y la optimización local para buscadores después de la aprobación del profesional.

El estado de atención se calcula según el horario habitual; no verifica presencia física ni feriados especiales. Las solicitudes abren aplicaciones de comunicación y no reservan turnos automáticamente. El mapa integrado es orientativo. El código de este repositorio corresponde a la versión 17 publicada; los cambios futuros del repositorio no se despliegan automáticamente en el sitio.

Los elementos gráficos y la identidad profesional están destinados a este proyecto. No se concede una licencia abierta de reutilización.

## Cartografía

Los contornos de Uruguay y Rocha se trazaron con datos de [Natural Earth](https://www.naturalearthdata.com/) distribuidos en [Highcharts Map Collection](https://github.com/highcharts/map-collection-dist/blob/master/countries/uy/uy-all.geo.json) (UY 2.3.3, © 2026 Highsoft AS). La marca de la capital es orientativa.
