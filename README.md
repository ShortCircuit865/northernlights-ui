# northernlights-ui

Shared React parts, a theme and icons for a family of self-hosted apps: buttons, forms, menus, dialogs, messages and
list rows, with light and dark themes whose text contrast is checked at build time. Shipped as source, for React 19 and Vite.

- What each part is for, and how an app is set up: [web/README.md](web/README.md)
- What changed in each version, and how to move: [web/CHANGES.md](web/CHANGES.md)

## Install

Name the file of a release in `package.json`:

```json
"northernlights-ui": "https://github.com/ShortCircuit865/northernlights-ui/releases/download/v0.4.1/northernlights-ui-0.4.1.tgz"
```

## Work on it

Node 22.22 or newer. `make tools` installs, `make gallery` shows every part, `make ci` is the whole check.

## License

AGPL-3.0-only, see [LICENSE](LICENSE). The work of others it uses: [THIRD_PARTY.md](THIRD_PARTY.md).
