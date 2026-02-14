# Copilot Instructions — TapGo

## Visión general

Juego móvil **tap-and-go** construido con **React Native CLI** + **LittleJS** (motor de juegos JS ligero). El jugador toca la pantalla para avanzar por un entorno 3D con cielo estilo cartoon que rota aleatoriamente, esquivando obstáculos (bloques, picos, etc.). La velocidad aumenta progresivamente. Incluye tabla de puntuaciones persistida en backend.

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| App shell / navegación | React Native CLI (sin Expo), **React Navigation** |
| Motor de juego | [LittleJS](https://github.com/KilledByAPixel/LittleJS) integrado vía WebView o bridge |
| Renderizado 3D | Canvas/WebGL dentro de LittleJS; polígonos generados por código para elementos 3D |
| Estado del juego | Lógica en JS puro gestionada por LittleJS |
| Autenticación | OAuth social — Google Sign-In + Facebook Login |
| Backend / API | PHP + MySQL (usuarios, puntuaciones, leaderboard global) |
| Assets gráficos | SVG — iconos sencillos en **tonos pastel**; fondos generados con IA de Copilot |
| Sonido | Generado automáticamente (LittleJS `zzfx` / procedural); formato **AAC (.m4a)** para máxima compatibilidad iOS/Android |

## Arquitectura esperada

```
src/
  app/              # Pantallas React Native (menú, game, leaderboard, profile)
    navigation.js    # React Navigation: stack navigator con rutas
    screens/
      MenuScreen.js
      GameScreen.js
      LeaderboardScreen.js
      ProfileScreen.js   # Nick, estadísticas, ranking personal
      LoginScreen.js     # OAuth Google / Facebook
  game/             # Lógica LittleJS: game loop, obstáculos, input
    engine.js        # Inicialización de LittleJS y game loop
    obstacles.js     # Spawner y tipos de obstáculos
    player.js        # Estado y movimiento del jugador
    sky.js           # Fondo 3D cartoon con rotación aleatoria
    scoring.js       # Sistema de puntuación y dificultad progresiva
    geometry.js      # Funciones para generar polígonos 3D de elementos del juego
    sound.js         # Generación procedural de sonidos (zzfx / AudioContext)
  components/       # Componentes React Native reutilizables (HUD, botones)
  utils/            # Helpers compartidos
  api/              # Cliente HTTP para la API PHP (scores, auth)
    auth.js          # Login social, gestión de tokens
    scores.js        # CRUD puntuaciones y leaderboard
  assets/           # SVGs, sonidos, fuentes
    icons/           # Iconos SVG del jugador y obstáculos
    backgrounds/     # Fondos generados con IA
    sounds/          # Sonidos pregenerados (.m4a) si se cachean
backend/
  api/              # Endpoints PHP (REST)
    auth.php         # Validación token OAuth, registro/login
    scores.php       # CRUD puntuaciones
    leaderboard.php  # Ranking global
    profile.php      # Perfil de usuario (nick, stats)
  db/               # Migraciones y esquema MySQL
```

## Navegación (React Navigation)

- Usar **@react-navigation/native** + **@react-navigation/stack** (o native-stack).
- Stack principal: `Login → Menu → Game → Leaderboard / Profile`.
- La pantalla `Game` monta el `WebView` con LittleJS; al recibir `GAME_OVER` navega a resultado/leaderboard.
- Transiciones simples (fade o slide) para no interferir con el rendimiento del juego.

## Autenticación social

- **Google Sign-In**: `@react-native-google-signin/google-signin`.
- **Facebook Login**: `react-native-fbsdk-next`.
- Flujo: el SDK nativo obtiene un token OAuth → se envía a `POST /api/auth` → el backend valida el token con la API del proveedor, crea o recupera el usuario en MySQL, y devuelve un token de sesión (JWT).
- **Perfil mínimo**: solo se almacena el **nick** (editable por el usuario) y el ID del proveedor OAuth. No se guarda email ni datos sensibles más allá de lo necesario.
- El token JWT se almacena en `@react-native-async-storage/async-storage` y se envía como `Authorization: Bearer <token>` en cada request al backend.

## Perfil y estadísticas

- **ProfileScreen**: muestra nick editable, mejor puntuación personal, partidas jugadas, puntuación media, y posición en el ranking global.
- **Leaderboard global**: `GET /api/leaderboard?top=50` — ranking mundial. Mostrar posición del jugador actual destacada.
- Tablas MySQL: `players (id, oauth_provider, oauth_id, nick, created_at)`, `scores (id, player_id, score, played_at)`.

## Identidad visual y assets

- **Paleta**: tonos **pastel** (rosa suave, celeste, lavanda, menta, amarillo claro).
- **Formato**: todos los iconos y elementos gráficos 2D en **SVG**. Usar `react-native-svg` para renderizar en RN.
- **Distinción jugador vs. obstáculos**: el jugador debe diferenciarse claramente de los objetos dañinos mediante color, forma y/o animación (ej: jugador redondeado en tono cálido vs. obstáculos angulosos en tono frío).
- **Elementos 3D**: se generan como polígonos por código en `game/geometry.js` — no usar modelos 3D externos. Las formas deben ser simples (prismas, pirámides, esferas low-poly) para mantener rendimiento.
- **Fondos y assets decorativos**: generados mediante IA de Copilot. Almacenar en `src/assets/backgrounds/`.
- **Sonido**: generado de forma procedural usando `zzfx` (incluido en LittleJS) o `AudioContext` en `game/sound.js`. Si se pre-generan archivos, usar formato **AAC (.m4a)** por compatibilidad iOS/Android. Almacenar en `src/assets/sounds/`.

## Convenciones de código

- **Idioma**: código y nombres de variables en **inglés**; documentación y UI pueden estar en español.
- **Estilo**: funciones puras y composición sobre clases; hooks de React para estado en la capa RN.
- **Game loop**: toda lógica de juego va dentro del ciclo de LittleJS (`gameUpdate`, `gameRender`, `gameInit`). No mezclar lógica de juego en componentes React.
- **Input**: el tap se captura en la capa React Native y se envía al motor vía bridge/postMessage; la lógica de respuesta vive en `game/`.
- **Obstáculos**: cada tipo de obstáculo es una función factory que devuelve un objeto con `{ update, render, bounds }`.

## Flujos de desarrollo

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npx react-native run-ios
npx react-native run-android

# Backend local (PHP built-in server)
cd backend && php -S localhost:8000 -t api/
```

## Backend API (PHP/MySQL)

- **Endpoints REST** en `backend/api/`: JSON in/out, verbos HTTP estándar.
- **Esquema MySQL** en `backend/db/`: tablas `players (id, oauth_provider, oauth_id, nick, created_at)` y `scores (id, player_id, score, played_at)`.
- **Auth**: `POST /api/auth` — recibe token OAuth del proveedor, valida contra la API de Google/Facebook, crea o recupera usuario, devuelve JWT.
- **Flujo de puntuaciones**: al terminar partida, el motor envía `{ type: 'GAME_OVER', score }` a RN → RN llama a `POST /api/scores` (con JWT) → el backend persiste en MySQL.
- **Leaderboard global**: `GET /api/leaderboard?top=50` devuelve los mejores puntajes con nick y posición.
- **Perfil**: `GET /api/profile` (stats del jugador actual), `PUT /api/profile` (actualizar nick).
- Usar prepared statements (PDO) para todas las queries — nunca concatenar input del usuario.

## Puntos de integración clave

- **React Native ↔ LittleJS**: comunicación mediante `WebView` con `postMessage`/`onMessage`. Protocolo de mensajes: `{ type: 'TAP' }`, `{ type: 'SCORE', value: n }`, `{ type: 'GAME_OVER', score: n }`.
- **React Native ↔ Backend PHP**: cliente HTTP en `src/api/` usando `fetch` nativo. Configurar `baseURL` por entorno. Todas las requests autenticadas llevan `Authorization: Bearer <JWT>`.
- **Dificultad progresiva**: la velocidad y frecuencia de obstáculos se controlan desde `game/scoring.js` en función de la distancia recorrida.
- **Rotación del cielo**: `game/sky.js` maneja transiciones suaves de la cámara/fondo 3D con interpolación.

## Reglas para agentes IA

1. Antes de añadir dependencias nuevas, verificar si LittleJS ya ofrece la funcionalidad (sprites, colisiones, sonido, particles).
2. No duplicar estado entre React Native y el motor de juego — la fuente de verdad del estado en partida es LittleJS.
3. Los assets van en `src/assets/` con nombres descriptivos en kebab-case (`sky-cloud-01.svg`, `player-idle.svg`).
4. Cualquier cambio en la mecánica de juego debe probarse con diferentes velocidades de dificultad.
5. Los elementos 3D se generan con polígonos en código (`game/geometry.js`), no importar modelos externos.
6. Mantener la distinción visual clara entre jugador (formas suaves, tonos cálidos) y obstáculos (formas afiladas, tonos fríos) en todos los assets.
7. El backend PHP debe usar PDO con prepared statements — no concatenar SQL.
8. Los fondos y assets decorativos se generan con IA de Copilot y se guardan en `src/assets/backgrounds/`.
9. Los sonidos del juego se generan proceduralmente con `zzfx` en `game/sound.js`. Si se pre-generan, usar formato AAC (.m4a).
10. La autenticación OAuth se maneja en la capa RN — el motor de juego no conoce al usuario.
11. Usar React Navigation para toda la navegación entre pantallas — no implementar navegación manual.
