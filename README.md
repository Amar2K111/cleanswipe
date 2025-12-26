# CleanSwipe

Une application React Native avec Expo qui vous aide à nettoyer votre galerie photo de manière simple et intuitive.

## Fonctionnalités

- **Swipe pour nettoyer** : Swipez à droite pour garder une photo, à gauche pour supprimer
- **Navigation par mois** : Parcourez vos photos mois par mois
- **On This Day** : Revisitez vos souvenirs à la même date les années précédentes
- **Statistiques** : Suivez le nombre de photos gardées, supprimées et l'espace libéré
- **Tri par albums** : Organisez et nettoyez vos photos par album
- **Révision finale** : Vérifiez vos choix avant de supprimer définitivement

## Installation

1. Installez les dépendances :
```bash
npm install
```

2. Démarrez l'application :
```bash
npm start
```

3. Scannez le QR code avec l'application Expo Go sur votre téléphone, ou appuyez sur `i` pour iOS ou `a` pour Android.

## Structure du projet

- `app/index.tsx` - Écran d'accueil avec navigation
- `app/swipe.tsx` - Écran principal de swipe
- `app/review.tsx` - Écran de révision finale
- `app/stats.tsx` - Écran des statistiques
- `app/albums.tsx` - Écran de tri par albums

## Permissions

L'application nécessite l'accès à votre galerie photo pour fonctionner. Les permissions sont demandées automatiquement lors du premier lancement.

## Technologies utilisées

- React Native
- Expo (~51.0.0)
- Expo Router
- React Native Gesture Handler
- React Native Reanimated
- Expo Media Library
- TypeScript

## Notes

- La suppression réelle des photos peut nécessiter des permissions supplémentaires selon la plateforme
- Certaines fonctionnalités avancées (comme la détection de screenshots) nécessitent des implémentations spécifiques

