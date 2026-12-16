# Graph Report - MeteoAggregator  (2026-12-16)

## Corpus Check
- 67 files · ~55,659 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .example 1)

## Summary
- 469 nodes · 1073 edges · 36 communities (15 shown, 21 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cc657146`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- expo-build-properties@~1.0.10
- ForecastModal.js
- App.js
- Expo App Config
- HomeScreen.js
- Alert Thresholds Settings
- Weather Provider Services
- Stats Trend Charts
- package.json
- dependencies
- expo-location
- build-ios.sh
- CLAUDE.md
- scripts
- expo
- expo-web-browser@~15.0.11
- expo-font@~14.0.12
- react-native-worklets@0.5.1
- react-native-maps@^1.27.2
- expo-background-task
- react-native-gesture-handler
- expo-status-bar
- react-native-pager-view@^8.0.2
- react-native-webview
- react-native-reanimated@~4.1.1
- @sentry/react-native
- climateNormals.js
- @react-navigation/bottom-tabs
- @react-navigation/native
- notifications.js
- @react-navigation/material-top-tabs@^7.4.28
- test.yml
- @react-navigation/stack@^7.9.3
- @react-native-async-storage/async-storage
- generate_snapshot.js

## God Nodes (most connected - your core abstractions)
1. `HomeScreen()` - 51 edges
2. `useTheme()` - 29 edges
3. `react` - 28 edges
4. `react-native` - 27 edges
5. `ForecastModal()` - 21 edges
6. `@expo/vector-icons` - 20 edges
7. `AnimatedGradientBg()` - 17 edges
8. `expo` - 16 edges
9. `AlertSettingsModal()` - 16 edges
10. `react-native-safe-area-context` - 16 edges

## Surprising Connections (you probably didn't know these)
- `AppNavigator()` --calls--> `HomeScreen()`  [EXTRACTED]
  App.js → src/screens/HomeScreen.js
- `AppNavigator()` --calls--> `StatsScreen()`  [EXTRACTED]
  App.js → src/screens/StatsScreen.js
- `App()` --calls--> `WeatherProvider()`  [EXTRACTED]
  App.js → src/context/WeatherContext.js
- `AppNavigator()` --calls--> `ErrorBoundary`  [EXTRACTED]
  App.js → src/components/ErrorBoundary.js
- `AppNavigator()` --calls--> `useTheme()`  [EXTRACTED]
  App.js → src/context/ThemeContext.js

## Import Cycles
- None detected.

## Communities (36 total, 21 thin omitted)

### Community 1 - "ForecastModal.js"
Cohesion: 0.13
Nodes (21): beaufortLabel(), DAYS_IT, fascia(), FASCIA_COLOR_DARK, FASCIA_COLOR_LIGHT, FASCIA_ICON, FASCIA_ORDER, ForecastModal() (+13 more)

### Community 2 - "App.js"
Cohesion: 0.06
Nodes (64): App(), AppNavigator(), beforeBreadcrumb(), beforeSend(), scrubText(), scrubUrl(), Tab, TAB_ICONS (+56 more)

### Community 3 - "Expo App Config"
Cohesion: 0.04
Nodes (45): backgroundColor, foregroundImage, adaptiveIcon, blockedPermissions, edgeToEdgeEnabled, package, projectId, expo (+37 more)

### Community 4 - "HomeScreen.js"
Cohesion: 0.07
Nodes (50): AlertsButton(), ProviderBadge(), styles, ProviderStatusBanner(), styles, WeatherCard(), WeatherIcon(), WeatherContext (+42 more)

### Community 5 - "Alert Thresholds Settings"
Cohesion: 0.15
Nodes (19): AlertSettingsModal(), makeStyles(), NOTIFICATION_OPTIONS, STEPPER_CONFIG, ALERT_TYPES, ANOMALY_DELTA, ANOMALY_TYPES, DEFAULT_OFFICIAL_SEVERITY (+11 more)

### Community 6 - "Weather Provider Services"
Cohesion: 0.12
Nodes (25): axios@^1.16.1, axios, fetchAll(), fetchAllDirect(), fetchMarine, isNetworkError(), APP_SECRET_TOKEN, BACKEND_URL (+17 more)

### Community 7 - "Stats Trend Charts"
Cohesion: 0.18
Nodes (21): cacheKeyFor(), makeStyles(), RANGES, readCache(), startYearFor(), TrendChart(), writeCache(), useWeather() (+13 more)

### Community 8 - "package.json"
Cohesion: 0.22
Nodes (9): react-native-svg@15.12.1, devDependencies, babel-preset-expo@~54.0.10, main, name, private, version, babel-preset-expo (+1 more)

### Community 9 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, expo-linear-gradient@~15.0.8, expo-notifications@~0.32.17, expo-task-manager@~14.0.9, @expo/vector-icons@^15.0.3, react@19.1.0, react-native@0.81.5, react-native-safe-area-context@~5.6.0 (+5 more)

### Community 13 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, android, ios, ios:clean, start, start:clean, test, web

### Community 14 - "expo"
Cohesion: 0.67
Nodes (3): expo, install, exclude

### Community 30 - "notifications.js"
Cohesion: 0.15
Nodes (22): buildNotificationPlan(), countRainSources(), hasForecast(), morningNotifications(), pad(), PROVIDER_KEYS, rainNotification(), sources() (+14 more)

### Community 32 - "test.yml"
Cohesion: 0.12
Nodes (16): runs-on, steps, timeout-minutes, jobs, aggregatore, name, on, pull_request (+8 more)

### Community 35 - "@react-native-async-storage/async-storage"
Cohesion: 0.22
Nodes (15): @react-native-async-storage/async-storage@2.2.0, @react-native-async-storage/async-storage, avg(), cacheKey(), dayOfYear(), fetchRange(), fetchRangeWithRetry(), getClimateNormals() (+7 more)

### Community 36 - "generate_snapshot.js"
Cohesion: 0.11
Nodes (17): fs, path, { withDangerousMod }, fs, path, { withInfoPlist, withDangerousMod }, EXCLUDED_DIR_NAMES, fs (+9 more)

## Knowledge Gaps
- **1 isolated node(s):** `SENTRY_DISABLE_AUTO_UPLOAD`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 149 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `expo` connect `App.js` to `package.json`, `generate_snapshot.js`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **What connects `SENTRY_DISABLE_AUTO_UPLOAD` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ForecastModal.js` be split into smaller, more focused modules?**
  _Cohesion score 0.13043478260869565 - nodes in this community are weakly interconnected._
- **Why does `react-native` connect `App.js` to `ForecastModal.js`, `HomeScreen.js`, `Alert Thresholds Settings`, `Stats Trend Charts`, `package.json`, `dependencies`, `notifications.js`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `App.js` be split into smaller, more focused modules?**
  _Cohesion score 0.056679151061173536 - nodes in this community are weakly interconnected._
- **Should `Expo App Config` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._
- **Should `HomeScreen.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07023705004389816 - nodes in this community are weakly interconnected._