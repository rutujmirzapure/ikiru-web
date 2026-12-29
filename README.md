# IKIRU 生きる

Plan a day, run a focus session, and review your week. IKIRU is an English and Japanese web app that keeps your records in your browser. It runs without an account, backend, API key, or package install.

[Contribute](CONTRIBUTING.md) · [Report a bug or suggest a feature](https://github.com/rutujmirzapure/ikiru-web/issues/new/choose) · [MIT license](LICENSE)

## Try it locally

Clone the repository and serve the checked-in web app with Python 3.

```sh
git clone https://github.com/rutujmirzapure/ikiru-web.git
cd ikiru-web
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

On Windows, use `py -3 -m http.server 8080 --bind 127.0.0.1 --directory dist` for the last command.

Open [the landing page](http://127.0.0.1:8080/) and select **Open IKIRU**, or go straight to [Today](http://127.0.0.1:8080/dashboard.html). Try checking off a routine block, starting a Study or Work timer, and setting your wake time under Sleep.

## Features

Tap the XP badge to see seven levels, from Wanderer to Legend. Completed routine blocks earn 10 XP and finished Study or Work sessions earn 20 XP. Levels reflect current lifetime XP. Undoing a block reverses the points, and rest days never subtract XP.

Today highlights a running timer or the next unfinished block. The header opens the timer and soundtrack. Progress shows the annual activity grid and seven-day totals. Weekly completion averages scheduled days since tracking began. Days without a schedule are excluded.

- Schedule recurring or one-off blocks and check for overlaps.
- Run Study, Work and break timers with an optional soundtrack or local audio.
- Set a bedtime goal and review seven days of manually logged time in bed.
- Explore a year of activity and weekly progress.
- Switch between English and Japanese. Turn off motion or choose 2D on supported views.

## Develop and deploy

Use Node.js 22 or newer. The scripts only use built-in modules.

```sh
node build.cjs
node check.cjs
node standalone.cjs IKIRU-Offline.html
```

The first command rebuilds the entry pages. The last creates an optional standalone file for personal use. See [the source map and review checklist](CONTRIBUTING.md) before opening a pull request. To self-host, publish only the contents of `dist/` on a static host. Keep the directory structure intact and review the [media notice](NOTICE.md) before redistributing assets.

## Keep your records safe

Your data belongs to the current browser profile and site origin. A different host, port, browser or downloaded copy can have separate storage. Export a JSON backup in Settings before changing devices or clearing site data. Import replaces current records after confirmation. Never attach a real backup to a public issue. See [security reporting](SECURITY.md).

## License

Original IKIRU code and documentation are available under the [MIT License](LICENSE). [Three.js](dist/vendor/LICENSE) has its own MIT notice. The code license excludes bundled photos, illustrations, branding and audio. See [NOTICE.md](NOTICE.md).
