# Contributing to IKIRU

First contributions are welcome. You can help by reproducing a bug, improving Japanese copy, testing keyboard navigation, or adding a small regression test. For a larger change, open an issue first so contributors can agree on the behavior.

## From fork to pull request

1. Fork [ikiru-web](https://github.com/rutujmirzapure/ikiru-web/fork) and clone your fork.
2. Create a branch with `git switch -c fix/sleep-label`. Use a name that describes your change.
3. Follow the [local setup](README.md#try-it-locally). Make one focused change. Keep English and Japanese labels in sync.
4. Run the checks below and review `git diff`. Stage only intended files. Include regenerated pages when their source changes.
5. Commit, push your branch to your fork and open a pull request against `rutujmirzapure/ikiru-web:main`. Describe how to reproduce and verify the change.

## Where to edit

| Area | Source |
| --- | --- |
| Landing page and katana | landing.html, dist/ink.css, dist/ink.js, dist/blade.js |
| Dashboard markup, navigation and appearance | dist/app.html, dist/route.js, dist/style.css |
| Today, current activity and weekly summaries | dist/journey.js |
| State, translations, backups and local audio | dist/app.js, dist/studio.js |
| Scheduling, timer, heatmap and sleep | dist/routine.js, dist/focus.js, dist/activity.js, dist/sleep.js |
| Three.js background | dist/city.js, dist/skyline.js |

Edit the sources above. Running `node build.cjs` writes `dist/index.html`, `dist/dashboard.html` and `dist/startup.js`. Do not hand-edit those outputs. Avoid changing vendored code.

## Before review

```sh
node build.cjs
node check.cjs
git diff --check
```

- Test both Open IKIRU and the direct dashboard link. Check that the logo returns to the landing page.
- For UI changes, check a narrow phone width, desktop, keyboard focus, and both languages.
- For state changes, cover the edge case in check.cjs. Preserve existing browser records and backup compatibility.
- Use fictional data. Exclude backups, credentials, personal screenshots, private media and generated offline copies. Review [media rights](NOTICE.md).

By submitting original code or documentation, you agree to contribute it under the project's MIT license. Be respectful, explain decisions and focus feedback on the change. Maintainers review and merge pull requests.
