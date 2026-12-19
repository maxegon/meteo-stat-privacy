// App esterne consigliate — Solo1Meteo non include mappe vento animate né
// radar ad alta risoluzione; Windy colma quel gap senza essere un'alternativa
// diretta. Il radar della pioggia c'è già nella scheda «Radar», quindi non
// si propongono altre app radar (sarebbero un doppione e creano confusione).
// Il link va scelto per piattaforma: l'App Store non è utilizzabile su Android.
export const EXTERNAL_APPS = [
  {
    name: 'Windy',
    domain: 'windy.com',
    fallback: '🌬️',
    note: 'Mappe interattive vento, pioggia e pressione',
    appStore: 'https://apps.apple.com/app/windy-wind-weather-forecast/id1161387262',
    playStore: 'https://play.google.com/store/apps/details?id=com.windyty.android',
  },
];
