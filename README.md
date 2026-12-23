# SamaSanté Front

Application Vue 3 de la plateforme SamaSanté. Elle fournit des interfaces
distinctes pour les administrateurs, sages-femmes, patientes et badiène gox,
avec une interface d'assistant sanitaire.

## Stack

- Vue 3
- Vite 5
- Vue Router
- Axios
- Bootstrap 5
- Chart.js / CanvasJS
- FullCalendar
- Font Awesome / Iconify
- PWA via `vite-plugin-pwa`

## Prérequis

- Node.js 20 recommandé
- npm
- API Laravel `xamsamaterniteBack` démarrée

## Installation

```bash
npm ci
npm run dev
```

Vite écoute sur `http://localhost:5173` sans exposer le serveur de
développement au réseau local. Dans Compose, le port du conteneur est publié
uniquement sur `127.0.0.1`.

## Configuration de l'API

La base URL est configurable avec `VITE_API_URL` (par exemple
`http://127.0.0.1:8000/api` en développement local) :

```js
baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
```

Copiez `.env.example` vers `.env.local` et modifiez cette valeur pour pointer
vers l’API Laravel. Le client Axios relit le JWT stocké sous `token` au début
de chaque requête.

Le service d'assistant appelle `POST /api/ai/chat` via le même client Axios.
Les photos privées utilisent ce client pour obtenir une réponse blob de la
route Laravel authentifiée; le frontend ne construit pas de lien photo public.

## Comptes et rôles

Le routeur protège les pages avec le jeton `token` et le rôle stocké dans
`localStorage` sous la clé `role`.

- `admin`
- `sage-femme`
- `patiente`
- `badiene-gox`

La page `/` affiche la connexion. Les routes d'administration, sages-femmes,
patientes et badiène gox sont séparées dans `src/router/index.js`.
Les parcours compte incluent `/activate-account`, `/forgot-password` et
`/reset-password`.

## Assistant sanitaire

La page `/assistant-patiente` (alias `/assistant`) propose :

- sélection de langue ;
- saisie texte et reconnaissance vocale selon le navigateur ;
- lecture vocale de la réponse ;
- consentement au traitement IA distinct de la conservation facultative de
  l'historique local ;
- affichage des sources et des réponses urgentes.

Le frontend envoie les données à l'API Laravel, qui relaie la requête vers le
service IA. Il ne contacte pas Ollama directement.

## Scripts

```bash
npm run dev      # serveur de développement Vite
npm run build    # build de production dans dist/
npm run preview  # prévisualisation du build
```

Le script `serve` est déclaré mais utilise `vue-cli-service`, qui n'est pas
nécessaire au flux Vite principal.

Le build est le contrôle frontend automatisé disponible; une suite de tests
unitaires reste à installer. Utilisez une sortie temporaire pour ne pas
écraser `dist/` pendant les vérifications.

## Docker

```bash
docker compose up --build
```

Le service expose le port `5173` et monte le dossier courant dans le conteneur.
La configuration Compose définit `VITE_BASE_URL=/`, mais cette variable n'est
pas utilisée pour changer l'URL de l'API.

## PWA

La configuration PWA se trouve dans `vite.config.js`. Elle génère un manifeste
et met en cache les ressources statiques. Les réponses `/api` ne sont pas mises
en cache. Le mode PWA est désactivé en développement.

## Structure

```text
src/
  assets/          Styles et ressources
  components/      Composants réutilisés et layouts
  router/          Routes et garde d'authentification
  services/        Client Axios et service IA
  views/
    auth/          Connexion
    admin/         Interfaces administrateur
    sageFemme/     Interfaces sage-femme
    patiente/      Interfaces patiente
    badieneGox/    Interfaces badiène gox
    Assistant.vue  Interface d'assistance sanitaire
vite.config.js
package.json
```

Les consignes de contribution se trouvent dans [`CONTRIBUTING.md`](CONTRIBUTING.md).
La documentation transversale est dans `../xamsamaterniteBack/docs/` lorsque
les trois dépôts sont clonés côte à côte.
