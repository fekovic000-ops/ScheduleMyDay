# Day Planner

A calm day planner built around the five daily prayers.

- **Schedule.** Add activities as *fixed* (always at the same time) or *flexible* (placed automatically in free time). Prayers and sleep are fixed, and everything else is arranged around them.
- **Prayer times.** Choose your country and city. Each month the app downloads the official timetable from [AlAdhan](https://aladhan.com) and keeps it on the phone. If you're offline, it works the times out on the device with the same method.
- **Goals.** Quran hifz (with an optional tafsir chosen from 30 well-known works), reading a book, losing or gaining weight, or any custom goal. The app works out the daily amount and adds the time to your schedule.
- **Habits.** Start a new habit or quit an old one. A tracker counts your streak or your days free.
- **Home.** A small sky that follows the time of day, the athkar for morning, daytime, evening or before sleep, and blessed times: the last third of the night, the last hour of Friday, and the time between adhan and iqamah. On Sunday and Wednesday it also reminds you of the Monday and Thursday fast.
- **Appearance.** Light, Dark or Automatic, in Settings.
- **Dhikr.** A pixel-screen sebha. *Tasbih* plants a palm in a walled garden for every press (from the hadith: whoever says *subḥān Allāh al-ʿaẓīm wa biḥamdih*, a palm is planted for him in Paradise). The garden has no goal; it widens as it fills and follows the real sky. *Istighfar* starts each day with a heap you choose (1,000, 10,000, 100,000 or your own), and every press lifts a stone off the man's back. Streaks unlock a stream, a well, birds and a mosque; miss a whole day and the palms droop until you water them again. To switch mode with one button, hold for a second, let go, then tap 2 times for tasbih, 3 for istighfar or 4 for no mode.

Everything is stored on your own phone. The only thing sent anywhere is your city's coordinates, which go to AlAdhan to get the prayer times.

---

## Try it on iPhone

1. Open **https://YOUR-USERNAME.github.io/day-planner/** in **Safari**.
2. Tap the **Share** button, then **Add to Home Screen**, then **Add**.
3. Open it from the new icon. It runs full screen like an app and works offline.

> It has to be Safari, because other iPhone browsers can't add web apps to the Home Screen.

## Put it online (GitHub Pages)

1. Create a new public repository on GitHub, for example `day-planner`.
2. Upload everything in this folder (`index.html`, `manifest.webmanifest`, `sw.js`, `.nojekyll`, `icons/`, `widget/`), keeping the folders as they are.
3. In the repository go to **Settings → Pages**. Under *Build and deployment* choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After a minute the site is live at `https://YOUR-USERNAME.github.io/day-planner/`. Share that link.

To release an update, replace `index.html`. In `sw.js`, also change `CACHE = 'day-planner-v1'` to `v2`, `v3` and so on, so phones pick up the new version.

---

## Home-screen widget (optional)

iPhone widgets have to come from a native app, so a web app can't add one by itself. The `widget/` folder has a script for the free **[Scriptable](https://apps.apple.com/app/scriptable/id1405459188)** app that gives you a Day Planner widget. It shows the next prayer and a countdown, when the last third of the night begins, Friday's last hour, the Monday and Thursday fast reminders, and a short dhikr for the time of day.

1. Install **Scriptable** from the App Store.
2. In Scriptable tap **+**, paste in the contents of `widget/day-planner-widget.js`, and name it *Day Planner*.
3. On the Home Screen, long-press an empty spot, tap **+** (or **Edit → Add Widget**), choose **Scriptable**, and add a small or medium widget.
4. Long-press the widget, tap **Edit Widget**, set **Script** to *Day Planner*, and set **Parameter** to your location:
   `latitude,longitude,method,school`. For example `30.0444,31.2357,5,0` for Cairo, or `51.5074,-0.1278,3,0` for London.
   The method numbers are listed at the top of the script. For school, use `0` for standard Asr or `1` for Hanafi.

---

## Notes

- Prayer times come from the AlAdhan API, with an on-device fallback based on the PrayTimes.org method.
- Tafsir page counts are approximate and vary between editions. You can type in your own edition's page count when you set the goal.
- Calorie figures are estimates from the Mifflin–St Jeor formula, not medical advice.
