# northernlights-ui

Shared React parts and the theme, shipped as source. Each part is one folder under `web/src/` with its
stylesheet and test; a change reaches an app through a new packed version and `CHANGES.md`.

| Part | What for | When not |
|---|---|---|
| `Button` (`northernlights-ui/button`) | An action, or a link that looks like one (`to`, `href`). Looks: `gray` (default), `filled` (one per view), `tonal`, `quiet` (no fill, on an icon button only), `danger`, `danger-filled`; `size="s"`, `float` (icon only: not with the filled looks), `icon`, icon only with `aria-label`. Add the class `is-off` for a button that is not available: the class is only the look (disabled look, keeps its focus), so also set `aria-disabled` and give no `onClick`. | Choosing among options or filtering (a chip or segment shows the choice). |
| `Loader` (`northernlights-ui/loader`) | A short wait; `size="s"` beside words. `Loading` is the named box a read waits in: the box is there at once and the circle comes after 400 ms. | Work whose progress is known. |
| `Icon` (`northernlights-ui/icon`) | A Material Symbol from the app's own set, `size="s"` beside words, `"m"` (default) alone. `Mark` draws either an app icon or one of the package's own (`PartIcon`). | |
| `Link` (`northernlights-ui/link`) | An in-app link; a modified click keeps the browser's behaviour. `stop` also stops the click from propagating, for a link inside something clickable. | An address outside the app (a plain `a`). |
| `Actions` (`northernlights-ui/actions`) | A row of buttons under a dialog, a sheet, a form or a state panel; `align="center"` centres it, `phone="stacked"` puts the main action on top and `phone="halves"` makes two halves on a phone. | One button (`Button`); choosing among options (a chip shows the choice). |
| `FormActions` (`northernlights-ui/form-actions`) | The buttons under a form: they share its width, and on a touch screen are as tall as its boxes. | A row of buttons outside a form (`Actions`). |
| `Field` (`northernlights-ui/field`) | The frame around one box or a group: `Field`, `FieldGroup`, `TextField`, `SecretField`, `FieldRow`, `Fieldset`, `FormRow` and the types `ControlProps`, `FieldProps`, `GroupProps`, `GroupIds`. A field owns its `label`, `hint`, `error`, `optional` and `icon` (a `PartIcon`), and ties them to the box or group for a screen reader; `SecretField` adds a Show/Hide button; `FieldRow` sets fields side by side while each has room. | Choosing among options (`Choice`, `Segment`; TickList is not here yet); a bare select or combobox. |
| `Stepper` (`northernlights-ui/stepper`) | Two icon arrows around one thing: `back` and `next` are `Way` (`{ label, go, held? }`; `go: null` looks off but keeps its focus), `signs` puts minus and plus, with `look` and `size`. | A page's previous/next links (`Link` or `Button`). |
| `NumberField` (`northernlights-ui/number-field`) | One whole number in a box between minus and plus: `label`, `value`, `min`, `max`, `unit`, `saved`, `onChange`. A half-typed or out-of-range draft stays in the box and is never sent. | A decimal or free number (a text box). |
| `Copy` (`northernlights-ui/copy`) | A text with a button that copies it: `Copy`, plus `useCopy()` and `copySaid(did, words)`. Over plain http, when the clipboard refuses, it selects the text and says how to copy it by hand. | A whole dialog or a link. |
| `Callout` (`northernlights-ui/callout`) | A short message inside a page or card: `tone` `note` (default), `info` or `error`, with `onRetry` and raw text behind `Details`; `retrying` says Trying… and keeps the focus, `action` sits in Retry's place. Also `Problem` for a `Failure`, `LoadError` for a failed read. | A decision or a question (use a dialog); a long explanation (a page). |
| `Disclosure` (`northernlights-ui/disclosure`) | A native `<details>` disclosure with one arrow; `summary` is a node, `lead` draws before the name, `end` stays beside the arrow when open, `open` sets a fold the caller opens; closed, `says` tells what it holds. | A whole message box (`Callout`, `Details`). |
| `Nudge` (`northernlights-ui/nudge`) | The small tinted box that asks one thing: `tone` `alert` or `calm`, an app `icon` or a `lead` node, optional `actions`, `heading`. | A message that only informs (`Callout`); a page state (`StatePanel`). |
| `StatePanel` (`northernlights-ui/state-panel`) | What a page or card shows instead of content: tones `neutral`, `progress` (the busy ring), `success`, `warning`, `error`, with primary and secondary actions, optional `detail` behind `Details`, `compact` or `full`. `FailurePanel` shows a failed read from `FailureInfo` (`{ kind: 'refused' \| 'unreachable' \| 'failed'; status: number \| undefined }`, exported here): the app decides the kind and the part prints `status` as the refusal's meta; also `SkeletonRows`, `SkeletonTiles`. | A short message inside a page (`Callout`); a question (`Confirm`). |
| `Ring` (`northernlights-ui/state-panel`) | The busy ring: radial ticks that turn slowly, each tick jittering on its own clock; `around` draws the small 12-tick ring round a chart's point without the busy class. Exported from `northernlights-ui/state-panel`. | A short wait (`Loader`). |
| `Confirm` (`northernlights-ui/confirm`) | The question before a large, bulk or irreversible change: `onConfirm` returns `Failure \| null`; a refusal stays in the question and one that arrives after closing goes to a snack; `danger`, `typed` asks for DELETE in a `TextField`, `disabled`. | A message that only informs (`Callout`, `StatePanel`); a browser `confirm()`. |
| `Sheet` (`northernlights-ui/sheet`) | A native modal `<dialog>` as a side sheet, a bottom sheet on phones: `place` `side`, `center` or `corner`, `fit`, `roomy`, an app `icon`. | A question (`Confirm`); a short message (`Callout`). |
| `useDialog` (`northernlights-ui/dialog`) | Opens and closes a native modal `<dialog>` from `open`, closes on a backdrop press (`backdrop`), reports Escape; the browser returns focus to the opener. | |
| `Popover` (`northernlights-ui/popover`) | One button that opens a popover box, placed by `place` (`below`, `under`, `above`, `beside`): `Popover`, `TriggerProps`, `PopoverRole`, `Place`. It takes `role`, `label`, `trigger(props)`, optional `place`, `className`, `onToggle`, `onKeyDown` and children (a node or `(close) => node`). The browser's popover gives Escape, a press outside, the top layer and focus back on the button. | A list of actions (`Menu`); a modal question (`Confirm`, `Sheet`). |
| `Menu` (`northernlights-ui/menu`) | A list of actions on a `Popover`: `Menu` and `MenuItem` (`key`, `icon` a `PartIcon`, `label`, optional `caption`, `danger`, and `run` or `to`). Arrow keys, Home and End move between items, the first has focus on open, Tab and any click close it. `iconOnly`, `name`, `disabled`, `truncate`, `trigger`, `place`; the button is the package's `Button`. | Choosing among options (`Combobox`); a permanent sidebar. |
| `Combobox` (`northernlights-ui/combobox`) | A text box with a floating list of suggestions: `Combobox` and `ComboboxState` (`idle`, `waiting`, `ready`, `failed`). The caller owns `text`, `options`, `state` and says `listLabel`, `keyOf`, `row`, `onPick`, `emptyText`, `failedText`; it builds on `Field`. Opens on typing, focus, Up or Down; Enter picks only when ready and never sends the form; Escape closes the list first; keys during composing are left to the input. | A fixed list of choices (a select); a search that changes the page by itself. |
| `Tag` (`northernlights-ui/tag`) | A small non-interactive label: `Tag` with `tone` `neutral` (default) or `warning`, optional `className`. | A chip that can be chosen (`Button`, segment); a status message. |
| `Card` (`northernlights-ui/card`) | One card shell for every page (`Card`, `CardSize`): sizes `s`, `m`, `l` (default), `tone`, `icon` (`PartIcon`), `sub`, `action`, `media`, `stripe`, `float`, `to`, `onOpen`, `target` (`card` or `title`), `selected`, `onSelect`. Whole-card links use `Link`; `target="title"` navigates through the provider on body clicks while passing by nested controls. | A plain box with no card edges or selection state. |
| `Segment` (`northernlights-ui/segment`) | A few exclusive choices in one box (`Segment`, `SegmentOption`): a native radio group (`useId()` name), `size="s"`, `block`, `scroll`, `unmarked`, `disabled`, word or icon (`PartIcon`) choices. | Many options (`Combobox`, `Choice`); independent multi-select (`Choices`). |
| `Choice` (`northernlights-ui/choice`) | Chips for picking (`Choice`, `Filter`, `Choices`, `Option`, `ChipTone`, `GroupName`): `Choice` picks one, `Filter` puts the provider's `words.all` chip first (tapping the active chip returns to `null`), `Choices` picks any number. Supports `divided`, `tone`, `inner`, `count`, `hint`, `lead` and `icon` (`PartIcon`). | An action button (`Button`); exclusive control in one box (`Segment`). |
| `Setting` (`northernlights-ui/setting`) | One row in Settings: `label`, control `children`, optional `hint` below. | A form field with validation (`Field`). |
| `Switch` (`northernlights-ui/switch`) | An on/off setting that takes effect at once: a React `<button role="switch" aria-checked>` (no custom element, no `lit`), `label`, `hint` (linked via `aria-describedby`), `checked`, `disabled`, `bare` (hides provider's `words.on`/`words.off`), `onChange`. | Choosing among options (`Choice`, `Segment`); doing an action (`Button`). |
| `RouteLines` (`northernlights-ui/route-lines`) | Decorative SVG route lines (`RouteLines`, `PlayingLines`, `madeUpLines`, `MADE_UP_BOX`, `Line`). `RouteLines` requires `lines` and `viewBox` and fills its positioned parent; `PlayingLines` takes three CSS `colors` and needs the app to position `.play-lines` and isolate its host. | Data maps or interactive route views. |
| `ListRow` (`northernlights-ui/list-row`) | One row of a list; rows stand in `<ul className="listrows">`: `ListRow` and `RowAction`. An open row (`onOpen`), a static row, a `flat="stacked"` row, or a whole link row (`to`, `look` `large` or `compact`); `name`, `caption`, optional `note`, `tag`, `action`, `progress`, `quiet`, `sub`, `chosen`, `details`, `end`, `below`, `undone`. Its tag is `Tag`, its action is `Button`. | A page of content; a single button. |
| `Answer` (`northernlights-ui/answer`) | What a card or page shows around a read: `Answer` (`q`, `what`, `look` `line` or `page`, `loader`, `of`, children), `ReadFailed`, `Stale`; `useFailure`, `useHeldFailure`, `isGone` and type `Read`. A failure is held across retries and asked again every 5 s while shown and the tab is visible, never after a 4xx; with `cancelRefetch: false` a request on its way must be joined, not started again (TanStack does this; your own read has to); an error's numeric `status` of 0 (or none) is unreachable and is asked again, 403 is refused, 404 is gone. | One request outside a read (`useAct`); a whole form (`useSubmit`). |
| `Missing` (`northernlights-ui/missing`) | The full-page state for a thing that is not there: `title` and optional children; its button is the provider's `home` and it draws the package's `search_off` and `arrow_back`. | A card-level failure (`Answer`); an empty list (`StatePanel`). |
| `motion` (`northernlights-ui/motion`) | `installSentience()` once at the app's root: the parts' loops (the state panel's busy ring) run only while on screen and rest in a hidden tab; reduced motion turns them off. | One-off page motion (the app's own). |
| `Snacks` (`northernlights-ui/snacks`) | A short message at the bottom with at most one action and a close button: `snack({ text, icon?, action?, destructive? })`, `dismiss`, `current`, `subscribe`; mount `<Snacks />` once. | A decision or a question (use a dialog); a long explanation (a callout). |
| `useAct` (`northernlights-ui/api`) | Runs a request for one key: `busy(key)` and `failed(key)`, failure to a snack or in place, `latest` keeps only the newest press, `shown` holds the value while it runs. | A press that asks a question (use `useAttempt`). |
| `useSubmit` (`northernlights-ui/api`) | Sending a form: `submit`, `busy`, `error(field)` and `failed`; one send at a time, a fault at the box it is about while the box still holds what was sent, focus to the first box at fault (opening a closed fold-out), an unfinished box refused before sending; `missing(field, value, text)` names a needed field. `send`, `check`, `blame`, `words` and `fallback` (`WordKey`), `vars`; `Fault` and `OwnWords` are the types. A refusal with `Failure.code` is blamed or given the form's own words; one without a code, or for a form that is gone, is the form's own (a snack when gone). | One request outside a form (`useAct`); a question (`useAttempt`). |
| `useAttempt` (`northernlights-ui/api`) | One request of a question: `attempt(send, say)` or `attemptOn(act, key, send, say)` answers `Failure \| null` and puts no snack up. | A press whose failure belongs in a snack (use `useAct`). |
| `SharedProvider` (`northernlights-ui/provider`) | Once, at the app's root: `navigate(to)`, `explain(error, say)`, `words` and `home` (`{ label, to }`: where Missing's button leads and what it says), all required. Without a provider `Link` is a plain link; other parts throw. | |
| `no-own-part` (`northernlights-ui/eslint`) | An ESLint plugin that refuses an app's own top-level component, class or const named like a component or hook the package exports (types and interfaces are free). | |
| `no-raw-control` (`northernlights-ui/eslint`) | Opt-in ESLint rule (off unless enabled) that refuses raw `<button>`, `<select>` and replaceable `<input>` elements in app JSX, naming the package part to use. Exempts package `src/`, `<textarea>` (used inside `Field`), and `<input>` of type `checkbox`, `file` or `hidden`. | |
| `no-own-look` (`northernlights-ui/stylelint`) | A Stylelint plugin that refuses a rule whose selector is only the package's classes, state classes beside them and pseudos (`.btn`, `.callout-title`, `.btn.is-off`, `:is(.btn, .callout)`). | A selector with an ancestor or a class of the app's own, a state class alone (`.is-off`), or a rule that sets only custom properties. |

## Use

```tsx
// main.tsx, in this order: the theme, the parts' sheets, then the app's own
import './theme/tokens.css';
import 'northernlights-ui/styles';
import './app.css';
import './theme/icons.ts'; // registers the app's icons
import { SharedProvider } from 'northernlights-ui/provider';
```

- **Provider.** `SharedProvider` takes `navigate`, `explain(error, say): Failure`, `words` and `home`:
  `close`, `cancel`, `retry`, `copy`, `copyName(name)`,
  `copied`, `selected`, `details`, `loading`, `retrying`, `refused`, `unreachable`, `serverError`, `tryAgain`,
  `couldNotLoad(what)`, `readRefused(what)`, `readUnreachable(what)`, `readStale(what)`,
  `couldNotLoadTitle(what)`, `typeToConfirm(word)`, `optional`, `unfinished`, `show`, `hide`,
  `saved`, `oneLess`, `oneMore`, `all`, `on`, `off`; `home` is `{ label, to }`, where `Missing`'s button leads and what it says.
  The app's `explain` turns any error into `{ text, detail?, code? }`; only the app knows which status means
  `unreachable`, and `say.values` fills the sentence. `code` is the server's name for the error when it has one;
  `useSubmit` looks it up in the form's own words and blame. The package also sends its own key, `FAILED_KEY`
  (`'northernlights-ui.failed'`, from `northernlights-ui/provider`), when `Confirm`'s send throws and no screen named a sentence;
  the app's `explain` gives that key a sentence too. Parts read these through the package's internal `useShared()`, which is not an export an app imports. A word with a name or a number in it
  is a function in `Words`. An app adds its word names to
  `AppKeys` in `northernlights-ui/provider`; until then `WordKey` is `string`. Mount `<Snacks />` once inside the provider, and
  call `installSentience()` once at start for the parts' loops.
- **Lint rules.**
  ```js
  // eslint.config.js (flat config)
  import northernlights from 'northernlights-ui/eslint';
  export default [{ plugins: { 'northernlights-ui': northernlights }, rules: { 'northernlights-ui/no-own-part': 'error', 'northernlights-ui/no-raw-control': 'error' } }]; // no-raw-control is opt-in
  ```
  ```js
  // stylelint.config.js
  export default { plugins: ['northernlights-ui/stylelint'], rules: { 'northernlights-ui/no-own-look': true } };
  ```
  The rules read the names and classes from the package's own files, so a new export or part is covered without a list.
  A class is the package's only when a sheet `northernlights-ui/styles` loads has a rule for that class alone: `.btn` is,
  while `.btn-quiet`, `.loader-sm`, `.dialog` and `.tk` are not (and `base.css` does not count).
  `stylelint` and `postcss-selector-parser` are optional peers of the package.
- **Theme.** An app with tokens of its own writes a theme file (`export default { values, scales, checks } satisfies AppTheme`,
  from `northernlights-ui/theme`) and builds with `northernlights-theme --app theme/app.ts --out src/theme`: one
  `tokens.css`, `tokens.ts` and `media.css`, refused when a text pair is below its contrast floor. An app with none
  imports `northernlights-ui/tokens.css`. A theme file gives each token for both themes, redefines nothing of the
  theme's or of the parts' (`src/parts.css`), and is checked only on colours that are `#rrggbb` or a plain `var()` of
  one. `northernlights-ui/base.css` is for an app without element rules and text
  styles of its own; without it the form parts need the settings in "What an app must set" below.
- **Hues** are `--hue-<name>` and `--hue-<name>-soft`; the app maps its meanings onto them.
- **Accents:** the preset names (`PresetId`) are defined here; the app checks its API against them.
- **Icons:** `northernlights-icons --names icons.json --out src/icons.ts`, run in the app's `web/`. An app lists
  `@material-symbols/svg-500` itself, for its generated file. The parts draw their own icons from their own set.
  `PartIcon` (`northernlights-ui/icon`) is an app icon name or `{ own }`; `Mark` draws either.

### What an app must set

| Where | Setting | Without it |
|---|---|---|
| `vite.config.ts` | `optimizeDeps.exclude: ['northernlights-ui']` | the dev server loads parts of the package twice, and icons go missing |
| `vite.config.ts` | `test.server.deps.inline: ['northernlights-ui', '@material/material-color-utilities']` | tests fail to load |
| test setup | import the app's icons file | a part finds no icon |
| tsconfig | `allowImportingTsExtensions`, `types: ["vite/client", "node"]`, with `@types/node` | type errors inside `node_modules`; without `node`, `theme/partTokens.ts` cannot find `node:fs` |
| tsconfig | the theme file's folder (`theme/`) in `include` | the theme file is never type-checked |
| `vite.config.ts` | for `northernlights-ui/media.css` and every part sheet's `@custom-media` (`--compact`, `--narrow`, `--wide`): `css: { transformer: 'lightningcss', lightningcss: { drafts: { customMedia: true } } }`, with `lightningcss` installed | sheets, actions and nudges keep their wide shape on a phone, without a warning |
| app CSS | `--floor`: how far the app's bottom chrome lifts fixed parts (default `0` in `northernlights-ui/styles`) | snacks and the corner sheet sit over the dock, navigation bar or selection bar |
| app CSS without `northernlights-ui/base.css` | the text classes `.t-label`, `.t-caption`, `.t-body`, `.t-detail`, `.muted`, `.visually-hidden`, a font on `body`, and `color: inherit` on inputs (or import `northernlights-ui/base.css`) | `Field`'s label loses its size and weight; `Menu`'s caption and `ListRow`'s name, caption and detail lose their type; `Combobox`'s status line is not hidden from sight; `NumberField`'s unit loses its grey and falls to the browser's font with Saved, and a box's text takes the browser's colour |
| app CSS | a `<form>` is `display: flex; flex-direction: column` (or holds a `Fieldset`) | fields in a bare `<form>` touch: the package sets only `gap` between them |
| `vite.config.ts` | only when trying a change from `../northernlights-ui/web`: `resolve.dedupe: ['react', 'react-dom']` | two Reacts, and the provider and hooks break |

In the browser, import `northernlights-ui/theme/accent`, `/theme/oklch`, `/theme/themed`, `/theme/layout` and the
preset names from `northernlights-ui/tokens` (`accents`). `northernlights-ui/theme` is for the theme build: in the
browser it adds about 90 kB (types from it cost nothing).

## Develop

- `make ci`: lint, types, tests and the gallery build, then pack and check the tarball, and build the small app in
  `web/check-app/` from the packed file in a temporary folder outside the repo (`tools/check-app.sh`).
- `make theme`: rewrite `web/theme/`'s generated files from the spec.
- `make gallery`: the gallery on http://127.0.0.1:5185, every part in every state (`?theme=light`); its words are
  `web/gallery/en.json`, its icons `web/gallery/icons.json` (`npm run gallery:icons` rebuilds them; the parts' own
  set is `web/src/icon/own.json`, `npm run own-icons`).
- `node web/tools/compare-tokens.mjs web/theme/tokens.css <an app's tokens.css>`: the same values, or which differ.
- `make pack`: `dist/northernlights-ui-<version>.tgz`, ready to be placed in an app's `web/vendor/`.
