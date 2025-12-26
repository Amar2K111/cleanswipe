# Guide de démarrage - CleanSwipe

## Prérequis

- Node.js (version 18 ou supérieure)
- npm ou yarn
- Expo CLI (installé globalement ou via npx)
- Expo Go app sur votre téléphone (iOS ou Android)

## Installation

1. **Installer les dépendances** :
```bash
npm install
```

2. **Démarrer le serveur de développement** :
```bash
npm start
```

3. **Options de lancement** :
   - Appuyez sur `i` pour ouvrir dans le simulateur iOS
   - Appuyez sur `a` pour ouvrir dans l'émulateur Android
   - Scannez le QR code avec Expo Go sur votre téléphone

## Structure de l'application

### Écrans principaux

1. **Accueil (`app/index.tsx`)**
   - Navigation par mois
   - Section "On This Day"
   - Section "Recents"
   - Section "Random"

2. **Swipe (`app/swipe.tsx`)**
   - Swipe right pour garder
   - Swipe left pour supprimer
   - Affichage des métadonnées
   - Boutons d'action

3. **Révision (`app/review.tsx`)**
   - Aperçu des photos gardées
   - Aperçu des photos à supprimer
   - Confirmation finale

4. **Statistiques (`app/stats.tsx`)**
   - Photos gardées/supprimées
   - Espace libéré
   - Statistiques de la caméra

5. **Albums (`app/albums.tsx`)**
   - Liste des albums
   - Tri et nettoyage par album

6. **Enhance (`app/enhance.tsx`)**
   - Amélioration d'image
   - Comparaison avant/après

## Permissions

L'application demande automatiquement les permissions d'accès à la galerie photo lors du premier lancement.

## Notes importantes

- La suppression réelle des photos peut nécessiter des permissions supplémentaires selon la plateforme
- Certaines fonctionnalités (comme la détection de screenshots) nécessitent des implémentations spécifiques
- Les assets (icônes, splash screen) doivent être ajoutés dans le dossier `assets/`

## Développement

Pour développer de nouvelles fonctionnalités :

1. Les écrans sont dans le dossier `app/`
2. Utilisez TypeScript pour le typage
3. Les animations utilisent `react-native-reanimated`
4. Les gestes utilisent `react-native-gesture-handler`

## Build pour production

Pour créer une build de production :

```bash
# iOS
expo build:ios

# Android
expo build:android
```

Ou utilisez EAS Build :

```bash
npm install -g eas-cli
eas build --platform ios
eas build --platform android
```

