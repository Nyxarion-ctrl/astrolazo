# Astrolazo
Juego de un botón. Módulos ES sin compilación: súbelo tal cual a GitHub Pages, itch.io o un portal.
En tu PC necesita servidor (`python3 -m http.server` en esta carpeta); no abre con doble clic.

- `js/config/`   números, naves, cielos, misiones, textos (4 idiomas), publicación
- `js/game/`     reglas y progreso (`director` = apertura, eventos y titán · `specials` = estrellas especiales), sin DOM (es lo que ejecutan las pruebas)
- Dificultad: las fases, el inicio suave y la presión final se ajustan en `js/config/balance.js` (`phases`, `warm`, `late`, `special`)
- `js/render/`   pintores (paint, shipart, enemyart, starart, space), taller de sprites, partida y efectos.
  Estilo: ilustración 2D con profundidad (contorno, tonos, canto oscuro y capas a distinta velocidad).
  Todo lo detallado se pinta una vez al cargar; en partida solo se copian imágenes
- `js/audio/`    motor, música generativa y efectos
- `js/platform/` CrazyGames, Poki, itch.io y web, detectados solos
- `js/ui/`       pantallas

Pruebas: `node tools/test.mjs` · bots: `node tools/bot.mjs 30 pc|movil|diario`
En el navegador: `?lang=en` · `?platform=poki` · `?adtest=1` (anuncios simulados)

## Publicar
1. Sube el contenido de esta carpeta con `index.html` en la raíz del zip (sin `tools/`).
2. CrazyGames y Poki: el SDK se carga solo al detectar su dominio. Prueba en su visor antes de enviar.
3. Portadas para CrazyGames: carpeta `portadas` del envío. Piden además un video de muestra.
4. Si quieres enlace en "Copiar resultado", ponlo en `js/config/edition.js` (en portales, déjalo vacío).
