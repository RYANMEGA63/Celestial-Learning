# 🌟 Celestial Learning

Application mobile React Native / Expo pour la gestion académique complète.

## 📱 Fonctionnalités

### Onglet Moyennes (Performances)
- ➕ Saisie de notes avec matière, type, coefficient et base (/10, /20, /100)
- 📊 Calcul automatique de la moyenne générale pondérée
- 📈 Graphique d'évolution (LineChart via react-native-chart-kit)
- 🎯 Objectif de moyenne personnalisable avec jauge de progression
- 🧮 Simulateur : "Quelle note pour atteindre X ?"
- 🗑️ Suppression de notes avec confirmation

### Onglet Matières (Bibliothèque)
- 🎨 Création de matières avec couleur et icône personnalisables
- 📋 Gestion des chapitres avec cases à cocher (maîtrisé / non maîtrisé)
- 🔢 Formules LaTeX avec rendu via MathJax (WebView)
- 🖼️ Galerie d'images (appareil photo + galerie du téléphone)
- 🔍 Barre de recherche globale
- 📊 Barre de progression par matière

### Onglet Agenda (Rappels)
- ⏰ Création de rappels avec titre, description, date/heure
- 🔔 Notifications push locales (expo-notifications)
- 🔁 Répétition (une fois, quotidien, hebdomadaire)
- 🚨 Priorités (haute, normale, faible)
- ✅ Marquer comme terminé
- 🔴 Badge sur l'onglet si rappels dans les 24h
- ⚠️ Section "En retard" pour les rappels passés

## 🚀 Installation & Lancement

### Prérequis
- Node.js >= 18
- npm ou yarn
- Expo CLI : `npm install -g expo-cli`
- Application **Expo Go** sur votre téléphone

### Étapes

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer l'application
npx expo start

# 3. Scanner le QR code avec Expo Go (iOS/Android)
#    ou appuyer sur 'a' pour Android emulator, 'i' pour iOS simulator
```

### Si des erreurs apparaissent

```bash
# Nettoyer le cache
npx expo start --clear

# Réinstaller les dépendances
rm -rf node_modules
npm install
```

## 📦 Dépendances principales

| Package | Rôle |
|---|---|
| `expo-sqlite` | Base de données locale SQLite |
| `expo-notifications` | Notifications push locales |
| `expo-image-picker` | Accès caméra et galerie |
| `react-native-chart-kit` | Graphiques (LineChart) |
| `react-native-webview` | Rendu LaTeX via MathJax |
| `@react-navigation/bottom-tabs` | Navigation par onglets |
| `@expo/vector-icons` | Icônes Ionicons |

## 🗂️ Structure du projet

```
CelestialLearning/
├── App.tsx                          # Point d'entrée
├── app.json                         # Config Expo
├── package.json
├── tsconfig.json
└── src/
    ├── theme/
    │   └── index.ts                 # Couleurs, espacements, typographie
    ├── utils/
    │   ├── database.ts              # SQLite : tables, CRUD
    │   ├── gradeUtils.ts            # Calculs de moyennes
    │   └── notifications.ts        # Gestion notifications
    ├── components/
    │   ├── UI.tsx                   # Composants réutilisables
    │   └── LatexView.tsx            # Rendu formules LaTeX
    ├── navigation/
    │   └── AppNavigator.tsx         # Navigation Bottom Tabs
    └── screens/
        ├── averages/
        │   └── AveragesScreen.tsx   # Onglet Moyennes
        ├── library/
        │   ├── LibraryScreen.tsx    # Liste des matières
        │   └── SubjectDetailScreen.tsx # Détail matière
        └── reminders/
            └── RemindersScreen.tsx  # Agenda & Rappels
```

## 🗃️ Base de données SQLite

6 tables :
- **subjects** : matières (nom, couleur, icône, coefficient)
- **grades** : notes (matière, type, valeur, base, coefficient, date)
- **chapters** : chapitres par matière (titre, maîtrisé)
- **formulas** : formules LaTeX par matière
- **subject_images** : images par matière
- **reminders** : rappels (titre, date/heure, répétition, priorité)

## 🎨 Design

- Thème sombre ("space/cosmos") avec dégradés violets
- Palette de couleurs cohérente dans `src/theme/index.ts`
- Support du safe area (iPhone notch, Android punch-hole)
- Animations et retours visuels sur toutes les interactions

## 📌 Notes

- Le rendu LaTeX requiert une connexion internet (CDN MathJax)
- Les notifications fonctionnent sur appareil physique (pas simulateur iOS)
- Les images sont stockées par URI locale (galerie du téléphone)
