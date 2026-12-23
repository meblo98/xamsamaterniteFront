# Contribuer au frontend

- Lire `AGENTS.md` et garder `VITE_API_URL` configurable.
- Utiliser le client Axios existant; ne pas appeler FastAPI ou Ollama depuis
  le navigateur.
- Les photos privées doivent passer par `profilePhotoService` et l’API
  authentifiée. Ne pas construire de lien public vers un fichier de profil.
- Ne pas ajouter de données santé réelles, captures contenant des dossiers ou
  journaux d’erreurs Axios.
- Conserver des choix de consentement distincts; ne pas activer de contenu ou
  fonction sanitaire non validés.
- Vérifier le changement avec `npm run build -- --outDir
  /tmp/samasante-front-build` et `git diff --check`. Une suite unitaire
  frontend reste à mettre en place.
- Créer une branche `type/description`, puis ouvrir une pull request vers la
  branche convenue avec résumé, tests et impacts. Garder les changements
  existants du dépôt.

Les documents transversaux sont dans
`../xamsamaterniteBack/docs/TEAM-ONBOARDING.md` lorsque les trois dépôts sont
clonés côte à côte.
