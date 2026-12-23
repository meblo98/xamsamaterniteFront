# Consignes agent — frontend SamaSanté

- Projet Vue 3 avec Vite, Vue Router et Axios. Réutiliser les services et
  composants existants; garder les interfaces des rôles déjà présents.
- Configurer l’API avec `VITE_API_URL`. Ne jamais appeler FastAPI ou Ollama
  directement depuis le navigateur.
- Lire le JWT depuis le stockage au moment de chaque requête; ne pas figer sa
  valeur lors du chargement du module.
- Séparer le consentement au traitement IA, le consentement vocal et la
  conservation locale. L’historique doit rester facultatif et supprimable.
- Ne pas mettre les réponses API en cache PWA. Ne pas ajouter de donnée
  médicale réelle dans les jeux de test ou les captures.
- Ne pas déclarer une langue vocale disponible si le navigateur ne la prend
  pas réellement en charge; fournir un message clair à l’utilisateur.
- Utiliser `npm run build` avec une sortie temporaire si la vérification ne
  doit pas modifier `dist/`.
- Utiliser `profilePhotoService` pour charger les photos via l’API authentifiée;
  ne pas générer de lien vers `public/storage` pour un profil.
- Ne pas journaliser d’erreurs Axios complètes; une configuration peut inclure
  le JWT ou des données de requête.
- Consulter `CONTRIBUTING.md` et la documentation transversale avant d’élargir
  un parcours métier.
