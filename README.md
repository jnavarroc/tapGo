# TapGo 🎮

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React Native](https://img.shields.io/badge/React%20Native-0.76-61DAFB?logo=react)](https://reactnative.dev/)
[![PHP](https://img.shields.io/badge/PHP-8.2-777BB4?logo=php)](https://www.php.net/)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)

Juego móvil **tap-and-go** desarrollado con **React Native CLI** y **LittleJS**. Toca la pantalla para avanzar por un entorno 3D con cielo cartoon que rota aleatoriamente, esquiva obstáculos y llega lo más lejos posible. ¡Compite en el ranking global!

---

## 🎯 ¿En qué consiste?

El jugador avanza por un escenario 3D tocando la pantalla. El entorno gira aleatoriamente mostrando distintas zonas de un cielo estilo cartoon. En el camino aparecen obstáculos — bloques, picos y otros objetos — que el jugador debe esquivar. A medida que avanza, la velocidad aumenta progresivamente, haciendo la partida cada vez más desafiante.

**Objetivo**: recorrer la mayor distancia posible sin chocar con ningún obstáculo.

## 🚀 Flujo de usuario

### 1. Acceso rápido (Login)
- Al abrir la app se muestra la **pantalla de login**.
- El jugador inicia sesión con su cuenta de **Google** o **Facebook** (OAuth).
- El proceso es rápido: un solo toque para autenticarse.
- En el primer acceso se le pide elegir un **nick** (nombre público en el ranking).

### 2. Menú principal
Tras el login se accede al menú con las siguientes opciones:
- **▶ Jugar** — inicia una nueva partida.
- **🏆 Ranking** — consulta el leaderboard global.
- **👤 Perfil** — ver y editar nick, estadísticas personales.

### 3. Partida (Game)
- La pantalla de juego carga el motor **LittleJS** dentro de un WebView.
- El jugador **toca la pantalla** para avanzar y esquivar obstáculos.
- El **fondo 3D** (cielo cartoon) rota aleatoriamente con transiciones suaves.
- Los **obstáculos** aparecen con frecuencia y velocidad creciente según la distancia recorrida.
- **Distinción visual clara**: el jugador tiene formas suaves y tonos cálidos (pastel); los obstáculos son angulosos y en tonos fríos.
- **Sonidos** generados automáticamente de forma procedural durante la partida.
- Al chocar con un obstáculo: **Game Over** → se guarda la puntuación en el servidor.

### 4. Resultado y puntuación
- Al terminar la partida se muestra la puntuación obtenida.
- La puntuación se envía automáticamente al backend y se persiste en la base de datos.
- Se puede ver la posición alcanzada en el ranking global.
- Opciones: **volver a jugar** o **ir al menú**.

### 5. Ranking global (Leaderboard)
- Muestra los **50 mejores jugadores** del mundo con su nick y puntuación.
- La posición del jugador actual aparece destacada.
- Actualización en tiempo real desde el servidor.

### 6. Perfil
- **Nick**: editable en cualquier momento.
- **Estadísticas**: mejor puntuación, partidas jugadas, puntuación media, posición en el ranking global.

---

## 🛠 Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| App móvil | React Native CLI (sin Expo) |
| Navegación | React Navigation (stack navigator) |
| Motor de juego | [LittleJS](https://github.com/KilledByAPixel/LittleJS) vía WebView |
| Renderizado 3D | Canvas/WebGL + polígonos generados por código |
| Autenticación | OAuth — Google Sign-In + Facebook Login |
| Backend / API | PHP (REST) + MySQL |
| Assets gráficos | SVG en tonos pastel; fondos generados con IA |
| Sonido | Generación procedural (`zzfx` / AudioContext); formato AAC (.m4a) |

## 📁 Estructura del proyecto

```
src/
  app/
    navigation.js           # Stack navigator (React Navigation)
    screens/
      LoginScreen.js        # OAuth Google / Facebook
      MenuScreen.js         # Menú principal
      GameScreen.js         # Partida (WebView + LittleJS)
      LeaderboardScreen.js  # Ranking global
      ProfileScreen.js      # Nick + estadísticas
  game/
    engine.js               # Inicialización LittleJS y game loop
    player.js               # Estado y movimiento del jugador
    obstacles.js            # Spawner y tipos de obstáculos
    sky.js                  # Fondo 3D cartoon con rotación aleatoria
    scoring.js              # Puntuación y dificultad progresiva
    geometry.js             # Generación de polígonos 3D
    sound.js                # Sonidos procedurales (zzfx)
  components/               # Componentes reutilizables (HUD, botones)
  api/
    auth.js                 # Login social, gestión de tokens JWT
    scores.js               # Envío de puntuaciones y consulta de leaderboard
  assets/
    icons/                  # Iconos SVG (jugador, obstáculos, UI)
    backgrounds/            # Fondos generados con IA
    sounds/                 # Sonidos pregenerados (.m4a)
  utils/                    # Helpers compartidos
backend/
  api/
    auth.php                # Validación OAuth, registro/login, JWT
    scores.php              # CRUD puntuaciones
    leaderboard.php         # Ranking global (top 50)
    profile.php             # Perfil (nick, stats)
  db/                       # Esquema y migraciones MySQL
```

## 🗄 Base de datos

```sql
-- Jugadores
players (id, oauth_provider, oauth_id, nick, created_at)

-- Puntuaciones
scores (id, player_id, score, played_at)
```

## 🔌 API Backend (PHP)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/api/auth` | Recibe token OAuth, valida, crea/recupera usuario, devuelve JWT |
| `GET` | `/api/profile` | Estadísticas del jugador actual |
| `PUT` | `/api/profile` | Actualizar nick |
| `POST` | `/api/scores` | Guardar puntuación de una partida |
| `GET` | `/api/leaderboard?top=50` | Top 50 ranking global |

Todas las requests autenticadas llevan `Authorization: Bearer <JWT>`.

## 🎨 Estilo visual

- **Paleta de colores**: tonos pastel — rosa suave, celeste, lavanda, menta, amarillo claro.
- **Jugador**: formas redondeadas, tonos cálidos → fácil de identificar.
- **Obstáculos**: formas angulosas/afiladas, tonos fríos → claramente peligrosos.
- **Elementos 3D**: polígonos simples generados por código (prismas, pirámides, esferas low-poly).
- **Fondos**: generados con IA de Copilot, estilo cartoon.
- **Iconos**: SVG sencillos en tonos pastel.

## ⚡ Desarrollo local

### Requisitos previos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado
- Node.js 18+
- React Native CLI configurado (Xcode para iOS, Android Studio para Android)

### Backend con Docker (recomendado)

```bash
# Levantar backend (API + MySQL + esquema auto-importado)
docker compose up -d

# Ver logs de la API en tiempo real
docker compose logs -f api

# Verificar que funciona
curl http://localhost:8000/api/health

# Cargar datos de prueba (10 jugadores, 30 puntuaciones)
docker compose exec api bash /var/www/html/db/seed.sh

# Abrir phpMyAdmin (opcional, requiere profile tools)
docker compose --profile tools up -d
# → http://localhost:8080

# Parar todo
docker compose down

# Parar y borrar datos de MySQL
docker compose down -v
```

**Endpoints locales:**

| Servicio | URL |
|----------|-----|
| API Backend | http://localhost:8000/api/ |
| Health check | http://localhost:8000/api/health |
| phpMyAdmin | http://localhost:8080 (profile `tools`) |

### Backend sin Docker (PHP nativo)

```bash
# Copiar configuración
cp backend/config/.env.example.php backend/config/.env.php
# Editar backend/config/.env.php con datos de tu MySQL local

# Importar esquema
mysql -u root tapgo < backend/db/schema.sql

# Iniciar servidor PHP
cd backend && php -S localhost:8000
```

### App React Native

```bash
# Instalar dependencias
npm install

# iOS
npx react-native run-ios

# Android
npx react-native run-android
```

### Probar la API manualmente

```bash
# Health check
curl http://localhost:8000/api/health

# Login (simular — necesita token OAuth real)
curl -X POST http://localhost:8000/api/auth \
  -H "Content-Type: application/json" \
  -d '{"provider":"google","token":"<GOOGLE_ID_TOKEN>"}'

# Guardar puntuación (requiere JWT)
curl -X POST http://localhost:8000/api/scores \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT>" \
  -d '{"score":4200,"distance":11000}'

# Ver leaderboard (público)
curl http://localhost:8000/api/leaderboard?top=10

# Ver perfil (requiere JWT)
curl -H "Authorization: Bearer <JWT>" http://localhost:8000/api/profile

# Cambiar nick (requiere JWT)
curl -X PUT http://localhost:8000/api/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT>" \
  -d '{"nick":"NuevoNick"}'
```

## 📱 Comunicación App ↔ Motor de juego

La app React Native y el motor LittleJS se comunican vía `postMessage` / `onMessage` en el WebView:

| Mensaje | Dirección | Descripción |
|---------|-----------|-------------|
| `{ type: 'TAP' }` | RN → LittleJS | El jugador toca la pantalla |
| `{ type: 'SCORE', value: n }` | LittleJS → RN | Actualización de puntuación en tiempo real |
| `{ type: 'GAME_OVER', score: n }` | LittleJS → RN | Fin de partida, enviar score al backend |

## 🧪 Testing

El proyecto incluye una suite completa de tests automatizados:

```bash
# Ejecutar todos los tests JavaScript
npm test

# Tests con cobertura
npm run test:coverage

# Tests en modo watch
npm run test:watch

# Tests del backend PHP
php backend/tests/run_tests.php
```

**Cobertura de tests:**

| Área | Tests | Estado |
|------|-------|--------|
| Utils (helpers, constants, storage) | 42 | ✅ |
| API client (client, auth, scores) | 27 | ✅ |
| Game modules (engine, player, obstacles, scoring, sky, geometry) | 43 | ✅ |
| Componentes React Native | 12 | ✅ |
| Integración: pantallas | 16 | ✅ |
| Integración: estructura del proyecto | 82 | ✅ |
| Validación de assets SVG | 107 | ✅ |
| Backend PHP (JWT, helpers, schema, endpoints, seguridad) | 66 | ✅ |
| **Total** | **395** | **✅ 100%** |

---

## ✍️ Autoría

Desarrollado por **Javier Navarro** ([@jnavarroc](https://github.com/jnavarroc)).

Creado con la asistencia de **GitHub Copilot** (Claude) para la generación de código, assets y tests.

## 🤝 Contribución

¡Las contribuciones son bienvenidas! Para contribuir:

1. Haz un **fork** del repositorio.
2. Crea una rama para tu feature o fix:
   ```bash
   git checkout -b feature/mi-nueva-feature
   ```
3. Realiza tus cambios siguiendo las convenciones del proyecto:
   - Código y variables en **inglés**.
   - Funciones puras y composición sobre clases.
   - Hooks de React para estado en la capa RN.
   - Toda lógica de juego dentro del ciclo de LittleJS.
   - Assets SVG en tonos pastel, naming en kebab-case.
   - Backend PHP con PDO y prepared statements.
4. Asegúrate de que todos los tests pasen:
   ```bash
   npm test
   php backend/tests/run_tests.php
   ```
5. Haz commit con un mensaje descriptivo:
   ```bash
   git commit -m "feat: descripción del cambio"
   ```
6. Envía un **Pull Request** con una descripción clara del cambio.

### Tipos de contribución aceptados

- 🐛 **Bug fixes** — correcciones de errores.
- ✨ **Features** — nuevas mecánicas, pantallas o mejoras de UX.
- 🎨 **Assets** — nuevos iconos SVG, fondos o sonidos (respetar paleta pastel).
- 📖 **Docs** — mejoras en documentación.
- 🧪 **Tests** — más cobertura de testing.

## 📄 Licencia

Este proyecto está bajo la licencia **MIT**. Consulta el archivo [LICENSE](LICENSE) para más información.