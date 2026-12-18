# rtl-lint

Static linter for catching common Arabic and RTL issues in CSS, SCSS, Tailwind CSS, React, and React Native projects. Zero runtime dependencies.

## Features

- Detects directional CSS properties (`margin-left`, `padding-right`, `left`, `text-align: left`)
- Detects directional React Native style properties (`marginLeft`, `paddingRight`, `left`)
- Detects directional Tailwind utility classes (`ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`)
- Flags hardcoded Arabic text inside JSX elements
- Flags mixed Arabic and currency/symbolic Latin runs without direction isolation
- Supports terminal and JSON output modes, rule ignoring, and `.rtllintrc.json`
- Ships with a composite GitHub Action (`action.yml`)

## Usage

Run directly on a repository or folder:

```bash
node dist/cli.js .
```

After publishing to npm:

```bash
npx rtl-lint .
```

Options:

```bash
rtl-lint [path] [--json] [--ignore-rules RTL007,RTL008] [--config .rtllintrc.json]
```

## Rules

| ID | Severity | Scope | Description |
| --- | --- | --- | --- |
| `RTL001` | error | CSS, SCSS | Use `margin-inline-start` / `margin-inline-end` instead of `margin-left` / `margin-right`. |
| `RTL002` | error | CSS, SCSS | Use `padding-inline-start` / `padding-inline-end` instead of `padding-left` / `padding-right`. |
| `RTL003` | warning | CSS, SCSS | Use `inset-inline-start` / `inset-inline-end` instead of `left` / `right`. |
| `RTL004` | error | CSS, SCSS | Use `text-align: start` / `end` instead of `text-align: left` / `right`. |
| `RTL005` | error | JS, JSX, TS, TSX | Use `marginStart`, `marginEnd`, `paddingStart`, `paddingEnd`, `start`, `end` in React Native styles. |
| `RTL006` | error | JS, JSX, TS, TSX | Use logical Tailwind classes (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`). |
| `RTL007` | warning | JSX, TSX | Hardcoded Arabic text detected in JSX without an i18n helper. |
| `RTL008` | warning | JSX, TSX | Mixed Arabic and currency/numeric/Latin text detected without `dir="auto"` or `<bdi>`. |

## Configuration

Copy `.rtllintrc.example.json` to `.rtllintrc.json` in your project root:

```json
{
  "ignore": ["node_modules", "dist", "build", ".git", "coverage"],
  "extensions": [".css", ".scss", ".js", ".jsx", ".ts", ".tsx"],
  "ignoreRules": ["RTL007"]
}
```

## GitHub Action

```yaml
- uses: your-username/rtl-lint@main
  with:
    path: src
    ignore-rules: RTL007
```

## Development

```bash
npm install
npm run build
npm test
npm run lint:sample
```

## License

MIT
