# Changes

Read this before moving to a newer version. Every entry is newest first and says:

1. **What is new or changed**
2. **What it replaces**: names to search for in an app
3. **How to move**: a before and an after
4. **What may look different**
5. **What to check**

## 0.5.0

- **What is new:** `Card` (`northernlights-ui/card`: `Card`, `CardSize`), `Segment` (`northernlights-ui/segment`:
  `Segment`, `SegmentOption`), `Choice` (`northernlights-ui/choice`: `Choice`, `Filter`, `Choices`, `Option`,
  `ChipTone`, `GroupName`), `Setting` (`northernlights-ui/setting`: `Setting`), `Switch` (`northernlights-ui/switch`:
  `Switch`) and `RouteLines` (`northernlights-ui/route-lines`: `RouteLines`, `PlayingLines`, `madeUpLines`,
  `MADE_UP_BOX`, `Line`). `Switch` is now a React button with `role="switch"` and `aria-checked` (no custom element,
  no `lit`, no `rv-change` event). The provider's `words` gains required `all`, `on` and `off`. `Card` opens links
  with the provider's `navigate` and draws its icon and arrow with `Mark` / `PartIcon`. `RouteLines` requires
  `lines` and `viewBox`; `PlayingLines` takes `colors` (three CSS colors), and `madeUpLines(colors)` builds the
  three made-up shapes for callers without their own lines. `northernlights-ui/eslint` adds the opt-in rule
  `no-raw-control`, which refuses raw `<button>`, `<select>` and replaceable `<input>` elements in app JSX (exempting
  the package's own `src/`, `<textarea>` used inside `Field`, and `<input>` of type `checkbox`, `file` or `hidden`,
  for which no part exists yet). `Card.css`, `Choice.css`, `Segment.css`, `Setting.css`, `Switch.css` and `RouteLines.css`
  load through `northernlights-ui/styles`. Shared tokens lose the `rv-` prefix: `--control-r-in`, `--check-w`,
  `--check-h`, `--touch-reach`, `--switch-gap`, `--switch-pad`, `--switch-state-gap`, `--switch-track-w`,
  `--switch-track-h`, `--switch-thumb`, `--switch-thumb-inset`, `--switch-thumb-travel`, `--switch-focus-gap`,
  `--card-pad-s`, `--card-gap-s`, `--card-pad-m`, `--card-gap-m`, `--card-pad-l`, `--card-gap-l`,
  `--card-pad-narrow`, `--card-mark` and `--card-stripe` move to `src/parts.css`; `--line-route`, `--route-draw`,
  `--route-delay-1..3`, `--route-play`, `--route-play-gap`, `--route-o` and `--route-o-welcome` move to `theme/`.
- **What it replaces:**
  - `Card`: Revisit's `web/src/components/Card.tsx`, the `.card` block in `web/components/shared.css` and the
    `.card::before` / `.card::after` transitions (and reduced-motion entries) in `web/components/motion.css` (keep
    `web/src/components/cards.css`, which is Revisit's activity card `.acard`).
  - `Segment`: Revisit's `web/src/components/Segment.tsx` and the `.seg` rules in `shared.css` (keep `.views`).
  - `Choice`: Revisit's `web/src/components/Choice.tsx` and the `.chip` / `.chips` rules in `shared.css` (keep
    `.pill`, `.metric.is-opens` and `.row-actions` from the split hover/touch/forced-colors selectors).
  - `Setting`: Revisit's `web/src/components/Setting.tsx` and `.setting` in `features/settings/settings.css` (keep
    `.setting.your-data-filter`).
  - `Switch`: `Switch` in `web/components/react.tsx`, `web/components/rv-switch.ts`, `rv-switch` rules in
    `shared.css` and switch tokens in `components/tokens.css`. Keep `lit` for `rv-meter`.
  - `RouteLines`: Revisit's `web/src/components/RouteLines.tsx` and `web/src/components/route-lines.css` (keep
    `.own-lines` in Revisit's `features/year/year.css`), plus the route tokens in `web/theme/app.ts`.
  - `no-own-part`: now refuses an app's own top-level `Card`, `Choice`, `Choices`, `Filter`, `Segment`, `Setting`,
    `Switch` and `RouteLines` (rename it or move over).
- **How to move:** add `all: 'All'`, `on: 'On'` and `off: 'Off'` to the provider's `words`:
  ```tsx
  const words: Words = {
    // ...the other words...
    all: 'All',
    on: 'On',
    off: 'Off',
  };
  ```
  - **Card:** import `{ Card, type CardSize }` from `northernlights-ui/card`. Links use the provider's `navigate`.
  - **Segment:** import `{ Segment, type SegmentOption }` from `northernlights-ui/segment`.
  - **Choice:** import `{ Choice, Filter, Choices, type Option, type ChipTone, type GroupName }` from
    `northernlights-ui/choice`. `Filter` reads `words.all` unless overridden by `all`.
  - **Setting:** import `{ Setting }` from `northernlights-ui/setting`.
  - **Switch:** import `{ Switch }` from `northernlights-ui/switch`. Before and after:
    ```tsx
    // before: <rv-switch> listening for rv-change
    import { Switch } from '../components/react.tsx';
    <Switch label="Metric" checked={on} onChange={setOn} />

    // after: React button with role="switch", aria-checked and aria-describedby for hint
    import { Switch } from 'northernlights-ui/switch';
    <Switch label="Metric" checked={on} onChange={setOn} />
    ```
    Update any selector naming `rv-switch`: the button `.sw` sits directly in the parent's layout and has
    `width: 100%`, so inside a flex row or an `align-items: flex-start` column a short switch can be wider than
    `<rv-switch>` was. Replace `--rv-switch-*` with `--switch-*`.
  - **RouteLines:** import `{ RouteLines, PlayingLines, madeUpLines, MADE_UP_BOX, type Line }` from
    `northernlights-ui/route-lines`. `RouteLines` fills a positioned parent; `PlayingLines` does not place itself,
    so the app must position `.play-lines` and isolate its host. Pass `lines={madeUpLines([c1, c2, c3])}
    viewBox={MADE_UP_BOX}` where no custom lines were given, and pass `colors={[c1, c2, c3]}` to `PlayingLines`.
  - Remove the moved tokens from the app's theme file and `tokens.css` so theme generation does not report
    `redefines`. Optionally enable `'northernlights-ui/no-raw-control': 'error'` in ESLint flat config (lets
    `<textarea>` and `<input>` of type `checkbox`, `file` and `hidden` through).
- **What may look different:** `<rv-switch>` wrapper is gone, so `.sw` (`width: 100%`) takes the parent's flex/grid
  slot directly; check Settings rows and any CSS targeting `rv-switch`. `Switch`'s hint is now read aloud via
  `aria-describedby`, and in forced colors the thumb stays distinct from the track (on, off and disabled). `Card` and `Chip`/`Segment` icons accept `PartIcon` (every
  app `IconName` still works); `Card`'s arrow uses the package's `next` drawing. Ensure `northernlights-ui/styles`
  is imported before the app's own sheets (package CSS is unlayered).
- **What to check:** the gallery's Cards, Choices, Settings and Route lines sections; `Card` link, `target="title"`
  (clicks on inner controls and text selections do not navigate) and selectable `aria-pressed`; `Segment` radio
  group names, arrows and icon labels; `Filter` toggling back to `All`; `Switch` role, `aria-checked`, disabled
  no-op and Settings layout without `<rv-switch>`; `RouteLines` and `PlayingLines` under reduced motion and forced
  colors; `northernlights-ui/eslint`'s `no-raw-control` when enabled; unused-token checks reading package `src/`.

## 0.4.1

- **What is new:** a license (AGPL-3.0-only), a list of the work of others in `THIRD_PARTY.md`, and releases on
  GitHub: the packed file hangs on each release. No part changed.
- **What it replaces:** nothing.
- **How to move:** name the release's file in the app's `package.json`.
- **What may look different:** nothing.
- **What to check:** that `npm install` fetches it.

## 0.4.0

- **What is new:** `Popover` (`northernlights-ui/popover`: `Popover`, `PopoverRole`, `Place`, `TriggerProps`),
  `Menu` (`northernlights-ui/menu`: `Menu`, `MenuItem`), `Combobox` (`northernlights-ui/combobox`: `Combobox`,
  `ComboboxState`), `Tag` (`northernlights-ui/tag`), `ListRow` (`northernlights-ui/list-row`: `ListRow`, `RowAction`),
  `Answer` (`northernlights-ui/answer`: `Answer`, `ReadFailed`, `Stale`, `useFailure`, `useHeldFailure`, `isGone`,
  type `Read`) and `Missing` (`northernlights-ui/missing`). The provider's `words` gains required `readRefused`,
  `readUnreachable` and `readStale` (each `(what: string) => string`), and `SharedProvider` gains required
  `home: { label: string; to: string }`: where `Missing`'s button leads and what it says. `Answer` and
  `useFailure` hold a failure across a retry and ask again every 5 s while shown and the tab is visible, never
  after a 4xx; an error's numeric `status` of 0 (a request that never arrived) or no status is unreachable and is
  asked again, 403 is refused and 404 is gone. `FailureInfo` is `northernlights-ui/state-panel`'s type (no second
  one). The parts' own icons gain `menu` (`more_vert`), `backTo` (`arrow_back`) and `missing` (`search_off`).
  `Popover.css`, `Menu.css`, `Combobox.css`, `ListRow.css` and `Tag.css` load through `northernlights-ui/styles`
  after Button's and Field's; `motion.css` has the menu's entry and reduced-motion rule; `Field.css` widens
  `.field-row:has(.secret, .combobox)`; `ListRow.css` styles the row's progress as `.listrow :where(progress)`;
  `--undone` (`0.55`) is the new part token. `ListRow`'s tag is `Tag`, its action and `Menu`'s own button are
  `Button`, and `Answer` uses `FailurePanel`.
- **What it replaces:** Revisit's `web/src/components/Popover.tsx`, `Menu.tsx`, `menu.css`, `Combobox.tsx`,
  `combobox.css`, `ListRow.tsx`, `listrow.css`, `Answer.tsx`, `useFailure.ts`, `httpStatus.ts`, `Missing.tsx`; the
  `.menu`, `.is-scroll`, `.is-flush`, `.tag`, `.is-warning` (tag part) and menu/tag rules in `shared.css`
  (keep your bare `progress` rules: the package styles only a row's bar), the `.menu` rules in `motion.css`, the
  `.field-row:has(.combobox)` rule in `field.css`, and the
  `components.answer.refused`, `components.answer.unreachable`, `components.answer.stale` and
  `components.backToActivities` keys. Revisit keeps `.airport-picked`, the account menu's inside, `RangePicker`,
  `Choice`, `Select` and `DatePicker`.
- **How to move:** import `Popover` from `northernlights-ui/popover`, `Menu` from `northernlights-ui/menu`,
  `Combobox` from `northernlights-ui/combobox`, `Tag` from `northernlights-ui/tag`, `ListRow` from
  `northernlights-ui/list-row`, `Answer`, `ReadFailed`, `Stale`, `useFailure`, `useHeldFailure`, `isGone` and
  `Read` from `northernlights-ui/answer`, and `Missing` from `northernlights-ui/missing`. Add the three words and
  `home` to the provider (keep `home` a constant outside the component: an inline object is new at each render and
  renders every part again):
  ```tsx
  const home = { label: 'Back to Activities', to: '/activities' };

  const words: Words = {
    // ...the other words...
    readRefused: (what) => `${what} could not be loaded: the server refused it. Reload the page.`,
    readUnreachable: (what) => `${what} could not be loaded because the server can’t be reached. We keep trying.`,
    readStale: (what) => `${what} could not be refreshed. You see what was there before.`,
  };

  <SharedProvider navigate={navigate} explain={explain} words={words} home={home}>…</SharedProvider>;
  ```
  An error's `status` property stays numeric as before: `0` (or no `status`) means unreachable and is asked again;
  give each error the server status when it has one. Remove the app's copies of those components and sheets. These
  package class names are refused by `no-own-look` when a rule is only them (and `is-*` state classes beside them):
  `.menu`, `.popover`, `.menu-item`, `.menu-item-text`, `.combobox`, `.combobox-list`, `.combobox-option`,
  `.combobox-line`, `.tag`, `.listrows`, `.listrow`, `.listrow-open`, `.listrow-arrow`, `.listrow-note`,
  `.listrow-below`, `.listrow-link`, `.listrow-what`, `.btn.is-truncate`, and a row's state classes with `.listrow`
  (`.listrow.is-undone` and the like). Search for these by hand: state classes on their own (`.is-scroll`,
  `.is-flush`, `.is-truncate`, `.is-link`, `.is-large`, `.is-compact`, `.is-flat`, `.is-stacked`, `.is-quiet`,
  `.is-sub`, `.is-chosen`, `.is-undone`), `.menu-label`, `.combobox-panel`, `.combobox-status`, `.listrow-lead`,
  `.listrow-name`, `.listrow-caption`, `.listrow-tag`, `.listrow-end` and `.grow` (in a combobox option);
  `no-own-look` allows them on their own because the package has no rule on the class alone. Replace the app's
  `--rv-touch` with `--touch`, `--rv-layer-hover` with `--layer-hover`, `--rv-raised` with `--raised`, and
  `--rv-undone-alpha` with `--undone`; `ListRow` uses `--sp-1` for its bar's height. Remove the
  `.field-row:has(.combobox)` rule from the app's field sheet (keep `.airport-picked`). An app's own `Tag` or
  `ListRow` tag look comes from `northernlights-ui/tag` now.
- **What may look different:** a menu's button is the package's `Button` (`tonal`, or `quiet` icon only) with the
  package's own `menu`/`expand` drawings and `ListRow`'s chevron is the package's `next`; a row's `<progress>` is
  styled only inside `.listrow`, so other bars are unchanged (keep your bare `progress` rules and their
  indeterminate sweep, which the package does not provide); `Tag` keeps the `.tag` look and `is-warning` tint; a
  menu enters from its starting style and stays still under reduced motion; a read whose request never arrived
  (`status: 0`) now shows the unreachable line and is asked again by itself, and `isGone` is true for a 404 on a
  refresh over an old answer. A failure still holds across a retry, so its line or panel stays the same element.
- **What to check:** the gallery's Menus (list, icon only, truncated, off, four places, plain dialog popover),
  Suggestions (found, none found, failed), Rows (open with tag/action, progress, sub, chosen, quiet, undone, flat,
  end/below, link rows large and compact, tags) and Reads (waiting, refused, unreachable, failed, page, stale,
  Missing); `Menu` keyboard movement and focus, Tab and click closing, Ctrl-click leaves the page to the browser;
  `Combobox` on a phone and with anchor positioning; `Answer`/`Stale` asking every 5 s, status 0 and 404 gone;
  `Missing` leads to `home`; both themes and 390 and 1280 widths; the check app.

## 0.3.0

- **What is new:** the parts of a form, in `northernlights-ui/field`: `Field`, `FieldGroup`, `TextField`,
  `SecretField`, `FieldRow`, `Fieldset`, `FormRow` and the types `ControlProps`, `FieldProps`, `GroupProps`, `GroupIds`;
  `Stepper` with `Way` (`northernlights-ui/stepper`) and `NumberField` with `NumberFieldProps`
  (`northernlights-ui/number-field`); `useSubmit`, `missing` and the types `Fault` and `OwnWords`
  (`northernlights-ui/api`). `Failure` gains `code?: string` (the server's name for the error, when it has one);
  `useSubmit` reads `explain`'s `Failure.code` to blame a field or use the form's own words, keeping the detail,
  and an error without a code is the form's own. A form gone before its refusal says it in a snack with the
  package's warning icon. The provider's `words` gains required `optional`, `unfinished`, `show`, `hide`, `saved`,
  `oneLess` and `oneMore`. `Confirm`'s typed word is drawn by `TextField`. The parts' own icons gain `back`,
  `next`, `less`, `more` and `check`; a field's `icon` is a `PartIcon` drawn by `Mark` (an app icon name still works).
  `Field.css` and `NumberField.css` load through `northernlights-ui/styles` after Button's, and `motion.css` has
  the field line's open/shut transitions.
- **What it replaces:** Revisit's `web/src/components/Field.tsx` (`Field`, `FieldGroup`), `TextField.tsx`,
  `SecretField.tsx`, `FieldRow.tsx`, `Fieldset.tsx`, `FormRow.tsx`, `Stepper.tsx`, `NumberField.tsx`,
  `numberfield.css`, `useSubmit.ts`, the field rules in `shared.css` (the disabled box, field and control, field
  line, form row, field row, fieldset, secret) and the `.field-line` rules in `motion.css`, the `components.numberField`
  and `common.optional`, `common.unfinished`, `common.show`, `common.hide`, `common.saved` keys, the `ApiError`
  handling inside `useSubmit`, and `.dlg-typed` in `dialog.css`. Revisit keeps its `Choice`, `Segment`, `TickList`,
  `Select`, `Combobox`, `DatePicker`, `PasswordForm` and `SettingField`, and its bare `select`, `.sel-btn` and
  `.field-row:has(.combobox, .airport-picked)` rules.
- **How to move:** before:
  `<SecretField label="Password" name="password" value={v} onChange={…} />`, `useSubmit(values, { send, fallback, blame, words, vars })`
  with `words` keyed by `ApiError.code`, `import { Field } from '../components/Field.tsx'`; after:
  `import { Field, FieldGroup, TextField, SecretField, FieldRow, Fieldset, FormRow } from 'northernlights-ui/field'`,
  `import { Stepper } from 'northernlights-ui/stepper'`, `import { NumberField } from 'northernlights-ui/number-field'`,
  `import { useSubmit, missing } from 'northernlights-ui/api'`; add `optional`, `unfinished`, `show`, `hide`, `saved`,
  `oneLess`, `oneMore` to the provider's `words`; make the app's `explain` return `code` for a server error (for
  example `{ text, detail, code: error.code }`), and keep `blame` and `words` keyed by the server's code; `fallback`
  is now a `WordKey`. Remove the app's copies of those components, their sheets and `.dlg-typed`; remove the
  `.field-line` rules from its own motion sheet. The type `Words` that `useSubmit` exported is now `OwnWords`
  (`Words` in `northernlights-ui/provider` is the provider's type), so import `OwnWords` from `northernlights-ui/api`.
  A field `icon` is a `PartIcon` (`{ own: '…' }` draws the package's own). A `select` inside a `Field` still gets
  the package's box look through `.field :where(select)`; a rule with a class in it (`.sel select`) wins, while a
  bare `select` rule does not reach into a `Field`.
- **What may look different:** `northernlights-ui/styles` now styles the plain names `.field`, `.control`, `.secret`,
  `.fieldset`, `.field-row` and `.form-row`: an app with its own class of that name is restyled and `no-own-look`
  refuses its rule, so search your sheets for these names first. Field boxes and controls get `box-sizing: border-box`; disabled boxes use
  `--state-disabled` and `--disabled-edge`; a row holding a secret widens to `--size-l` only for `.secret`; the
  stepper's arrows, the number field, a field's error and its Saved check are the package's own drawings. Confirm's
  typed box looks the same, now through `TextField`. A refusal that arrives after a form unmounts uses the
  package's warning icon. No new tokens (`--field-h`, `--control-r`, `--touch-gap` and `--type-body` are used).
- **What to check:** a field with hint, optional, icon, error and a disabled box in both themes and on a phone;
  `FieldGroup`, `FieldRow` (two fields, and one with a `SecretField`), `Fieldset`, `FormRow`; `SecretField` Show/Hide
  keeping the text and never submitting; `Stepper` with an off arrow and a held arrow keeping focus; `NumberField`
  typing, paste, arrows, stepping and Saved; `useSubmit` blaming a code at a box, own words keeping the detail, an
  error without a code as the form's, an unfinished box, a closed fold-out opening with focus, and an unmounted form
  speaking in a snack; Confirm's typed word in the question; the gallery's Forms section and the check app.

## 0.2.0

- **What is new:** `Snacks` (`northernlights-ui/snacks`: `<Snacks />`, `snack`, `dismiss`, `current`, `subscribe`),
  `useAct` and `useAttempt()` (`northernlights-ui/api`). `Actions`, with `phone="stacked" | "halves"`, and `FormActions`
  (`northernlights-ui/actions`, `northernlights-ui/form-actions`); `Copy` with `useCopy` and `copySaid` (`northernlights-ui/copy`);
  `Callout`, `Details`, `Problem` and `LoadError` (`northernlights-ui/callout`), and `Disclosure` (`northernlights-ui/disclosure`);
  `Nudge` (`northernlights-ui/nudge`); `StatePanel`, `FailurePanel` (with `FailureInfo`), `SkeletonRows` and
  `SkeletonTiles`, and `Ring` (`northernlights-ui/state-panel`); `installSentience`
  (`northernlights-ui/motion`). `Confirm` (`northernlights-ui/confirm`), `Sheet` (`northernlights-ui/sheet`) and
  `useDialog` (`northernlights-ui/dialog`). `Loading` (`northernlights-ui/loader`) is the box a read waits in: named at
  once, the circle after 400 ms. `Button` takes the class `is-off`: not available, still focusable (the class is only
  the look; also set `aria-disabled` and give no `onClick`). `Ring` takes
  `around` for the 12-tick ring round a point (no `is-wait`). `Disclosure` takes `lead`, `end`, `open` and a node
  `summary`; `Details` takes a node `summary`; `Callout` takes `retrying` (Retry says Trying… and keeps focus) and
  `action` (in Retry's place). `Mark` and `PartIcon` (`northernlights-ui/icon`) draw an app icon or one of the
  package's own. `SharedProvider` now takes required `words` and `explain`; parts read them through the package's
  internal `useShared()` (not a package export); `AppKeys`
  in `northernlights-ui/provider` narrows `WordKey` (string until then), and the package's own `FAILED_KEY`
  (`'northernlights-ui.failed'`) is always a `WordKey`. `Words` gains `copyName(name)`, `selected`, `couldNotLoad(what)`,
  `couldNotLoadTitle(what)`, `retrying`, `refused`, `unreachable`, `serverError`, `tryAgain` and `typeToConfirm(word)`;
  a sentence with a name or a number is a function. The parts' own icons are the package's drawings, and `--floor`
  (default `0`) lifts fixed snacks and the corner sheet above an app's bottom chrome. Two lint plugins are included:
  `northernlights-ui/eslint` (rule `no-own-part`) and `northernlights-ui/stylelint` (rule `northernlights-ui/no-own-look`),
  with `stylelint` and `postcss-selector-parser` as optional peers.
- **What it replaces:** Revisit's `web/src/components/snacks.ts`, `Snacks.tsx`, `Actions.tsx`, `FormActions.tsx`,
  `Copy.tsx`, `useCopy.ts`, `Callout.tsx`, `Disclosure.tsx` (now `northernlights-ui/disclosure`), `Nudge.tsx`,
  `StatePanel.tsx` (including `FailurePanel`), `Ring` from `Ambient.tsx` (now exported from
  `northernlights-ui/state-panel`), `Loader.tsx` (including `Loading`), `useAct.ts`, `attempt.ts`, `Confirm.tsx`,
  `Sheet.tsx`, `useDialog.ts`, `dialog.css`, the parts' rules in `shared.css`, and the i18n/API-client `failure` and 502
  rule inside `useAct`, plus Revisit's `components.copy`, `components.callout`, `components.confirm`,
  `components.sheet`, `components.statePanel` and `common.details` keys. Revisit keeps `web/components/ambient.*`,
  `motion.*`, its own `installSentience` (it also watches cards and tiles; the package's watches `[data-live]` only)
  and `Pulse`. `SnackIcon` and `StateIcon` are now `PartIcon`. `attempt` and `attemptOn` are now methods of
  `useAttempt()` and take a `Say` object (`{ failed, unreachable?, values? }`) instead of `failed, values`. `Problem`
  takes the package's `Failure`. The app supplies `explain(error, say): Failure` (with its status rules), the provider's
  `words`, and the `FailureInfo` a failed read gets — `FailurePanel` never compares a status code; it prints
  `failure.status` as the refusal's meta. `Confirm`'s `cancel` defaults to `words.cancel`, its type-to-confirm label
  is `words.typeToConfirm(DELETE)`, and a send that throws goes through `explain` with `FAILED_KEY`.
- **How to move:** before:
  `<SharedProvider navigate={navigate}>`, `attemptOn(act, key, send, failed, values)`, app imports of the components;
  after:
  `<SharedProvider navigate={navigate} explain={explain} words={words}>`, mount `<Snacks />` once inside it, call
  `installSentience()` once at start, `import { snack } from 'northernlights-ui/snacks'`, import each part from its
  entry (`northernlights-ui/callout`, `northernlights-ui/disclosure`, etc.), and give the provider the new words
  (functions for `copyName`, `couldNotLoad`, `couldNotLoadTitle`, `typeToConfirm(word)`; add `retrying`, `refused`,
  `unreachable`, `serverError`; add a sentence for `FAILED_KEY` in
  `explain`). For a failed read pass
  `<FailurePanel failure={{ kind, status }} what={what} onRetry={retry} secondary={back} compact={compact} />`, where
  `kind` is `'refused'`, `'unreachable'` or `'failed'`, decided by the app's own status rules (a refusal shows the
  server's status as meta and no Retry). Add `"node"` to `tsconfig`'s `types`
  (`["vite/client", "node"]`) and `@types/node` to devDependencies: without it `theme/partTokens.ts` cannot find
  `node:fs`. Add lightningcss with
  `css: { transformer: 'lightningcss', lightningcss: { drafts: { customMedia: true } } }` to `vite.config.ts` (and
  `lightningcss` to devDependencies): every part sheet now uses `@custom-media`, and without it the build ships
  unexpanded `@media (--narrow)` blocks without a warning. Remove the app's snack box rules (`.snack`, `.snacks`) and its
  corner-sheet rules (`dialog.dialog.is-corner`), but set `--floor` for its bottom chrome (Revisit: `--dock-h`, the compact
  `--bar-h` rule, and the `body:has(.selbar)` rule), or snacks and the corner sheet sit at `--sp-6` over it. Remove the
  moved part sheets' rules and the 502 branch from `useAct`. To turn on the lint rules:
  `import northernlights from 'northernlights-ui/eslint'` in the ESLint flat config's `plugins` and
  `'northernlights-ui/no-own-part': 'error'`; `plugins: ['northernlights-ui/stylelint']` and
  `'northernlights-ui/no-own-look': true` in the Stylelint config (install `stylelint` and `postcss-selector-parser`,
  both optional peers).
- **What may look different:** snacks and the corner sheet sit `var(--sp-6)` plus `--floor` above the bottom; `--floor`
  defaults to `0`, so an app that does not set it sees them at `--sp-6` and over its dock, navigation bar or bulk bar.
  A snack failure icon comes from the package rather than the app's icon set. Callout and StatePanel default icons and
  `Copy`'s copy icon are the package's own drawings; an app `icon` still wins. `Button` with `is-off` looks disabled
  and keeps its focus (the class is only the look; also set `aria-disabled` and give no `onClick`). `Loading` is a
  padded, centred box that stays empty for 400 ms before the circle appears.
  `Disclosure`'s name is a flex line aligned on the baseline, so a `lead` or a second line sits beside the name.
  Confirm's typed box uses its own `dlg-typed` class instead of an app's `.field` rules. The parts' phase-token names
  lost `rv-` (`--state-w`, `--state-tile`, `--info`, `--info-wash`, `--tone-edge`, `--touch-gap`, `--field-h`,
  `--dialog-w`, `--backdrop`).
- **What to check:** every part under a provider; failure text, snack action and close over the dock, navigation bar
  and bulk bar, Copy over https and plain http, Callout Retry (plain and `retrying`, focus kept), `action`, Details and
  `Disclosure` (`lead`, `end`, `open`, a node `summary`), Nudge and StatePanel actions, `FailurePanel` refused on a
  403 (status meta, no Retry), unreachable and failed, `Actions` phone shapes, Confirm's refusal, typed word, Escape
  while sending and focus returning to its opener, Sheet's three places, `fit` and `roomy` on a phone and a wide
  screen, a busy state panel (ring turns on screen, rests off screen and under reduced motion), `Ring around` (12
  ticks), `Button className="is-off"`, `Loading` (named box at once, circle after 400 ms), the two lint rules refusing
  an own `Button.tsx` and `.btn { }` in the app, both themes and a phone width.

## 0.1.0

- **What is new:** the first version, taken from Revisit, the app these parts were made for. `Button`, `Loader`, `Icon`, `Link`, `SharedProvider`
  (`northernlights-ui/<name>`), their sheets (`northernlights-ui/styles`), the theme and its builder
  (`northernlights-theme`), the icon set tool (`northernlights-icons`).
- **What it replaces:** an app's own `Button`, `Loader`, `Icon` and their rules (`.btn`, `.loader`, `.icon`,
  `@keyframes ld-rotate`, `ld-arc`), its shared theme tokens and theme builder, its hand-written `icons.ts`.
- **How to move:** install the `.tgz` from `web/vendor/`; keep only the app's own tokens in its theme file; import
  `tokens.css` and `northernlights-ui/styles` before the app's sheets; wrap the root in `SharedProvider`.
  Component tokens lost the `rv-` in their name (`--rv-control` is `--control`, `--rv-loader` is `--loader-size`).
  `size` is spelled `"s" | "m"` on every part: `<Icon size="sm">` is `size="s"`, `"md"` is `"m"`, `<Loader small>` is
  `<Loader size="s">`. The heart-rate tokens (`series-hr`, `series-zone-1..5`, `series-zone-fill-1..5`,
  `series-zone-guide`, `series-heart`, `series-heart-fill`, `ribbon-h`) are not the package's: the app that draws
  them keeps them in its theme file.
- **What may look different:** nothing in Revisit. Icons are Material Symbols weight 500; an app that drew them at
  400 (Revisit Frame) gets them a little bolder.
- **What to check:** a button in a message or a selection bar (the app's own rules still place it), light and dark.
