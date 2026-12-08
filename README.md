# Road trip Île du Sud

Carte MapLibre (PWA) de l'itinéraire Christchurch → Picton.

## Publier
Déposer tout le dossier à la racine d'un dépôt GitHub, puis Settings → Pages → branche `main`, dossier `/ (root)`.

## Partage de position
1. Créer un jeton : GitHub → Settings → Developer settings → Fine-grained tokens, accès à ce seul dépôt, permission *Contents : Read and write*, expiration à la fin du voyage.
2. Sur le téléphone, ouvrir la carte → ⚙️ → *Partager ma position* → coller le jeton → *Activer*.
3. La position est écrite dans `position.json` sur la branche `location` (créée automatiquement). Elle n'est pas dans `main`, donc pas de redéploiement de Pages.
4. Les visiteurs voient 🚐 sans jeton. Le dépôt doit être public pour cela, donc la position est publique.

## Mise à jour des données
- `data.js` : itinéraire, étapes, réservations, profils d'altitude.
- `layers.js` : spots gratuits, stations, eau, vidange (extraits d'OpenStreetMap).
