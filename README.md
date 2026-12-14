# Portfolio

A free desktop portfolio tracker for US stocks and ETFs. Import your trades, see your positions and gains, and keep your ledger on your computer. Portfolio works offline with manual prices and can fetch delayed quotes through Alpaca.

| Platform | Download |
| --- | --- |
| **Mac · Apple silicon** | **[Download Mac app (.zip)](https://github.com/surkhayka/portfolio-tracker/releases/latest/download/Portfolio-macOS-Apple-silicon.zip)** |
| **Windows · x64** | **[Download Windows installer (.exe)](https://github.com/surkhayka/portfolio-tracker/releases/latest/download/Portfolio-Windows-x64-setup.exe)** |

[Release notes](https://github.com/surkhayka/portfolio-tracker/releases/latest) · [All releases](https://github.com/surkhayka/portfolio-tracker/releases)

The published v0.1.6 Windows installer passed [desktop tests on Windows Server 2022 x64](https://github.com/surkhayka/portfolio-tracker/actions/runs/44891125445). A manual Windows 11 PC check remains pending.

## Screenshots

These screenshots show the v0.3.0 source build with fictional trades and prices. The download links above point to the latest published release.

![Portfolio Holdings with summary cards, position filters, and a sortable holdings table](docs/screenshots/holdings.png)

<details>
<summary>Show the Transactions and Imports screens</summary>

![Portfolio Transactions with trade history and filters](docs/screenshots/transactions.png)

![Portfolio Imports with the CSV file picker, conversion guide, and import history](docs/screenshots/imports.png)

</details>

## Install

### macOS

1. Download the ZIP above and unzip it.
2. Move **Portfolio.app** to **Applications** and open it. For an update, quit the existing copy before replacing it. Your ledger lives in macOS Application Support.
3. This release is built for Apple silicon and uses ad hoc signing. If macOS prompts you about the download, see [Apple’s guide to opening apps safely](https://support.apple.com/en-us/102445). macOS may also ask Portfolio to reauthorize access to your saved Alpaca credentials after an update.

### Windows x64

Run **Portfolio-Windows-x64-setup.exe**, then open Portfolio from the Start menu. The installer installs for your user account and can download Microsoft WebView2 if it is missing. Close Portfolio before installing an update.

This build is unsigned, so Windows may display a SmartScreen warning. Windows 11 with Smart App Control enabled may block it. Automated Windows tests cover installation, CSV import, trade exclusion, manual holdings, dark mode, and restart persistence. Separate backend tests verify Windows credential storage and backup handling.

## Start tracking

- **Try it with sample data.** Open **Imports** and load the [synthetic example CSV](public/portfolio-example.csv). You can undo that import from **Import history**.
- **Import your own trades.** Use the [CSV template](public/portfolio-template.csv) or follow the [broker PDF-to-CSV guide](public/broker-pdf-to-csv.md). Portfolio previews changes, flags conflicts, and checks for duplicate IDs before import. You can exclude individual trades you do not want counted.
- **Start with current positions.** Choose **Add → Add existing holding** and enter a starting quantity and cost basis. You can add earlier trades later through the import preview.
- **Add automatic prices if you want them.** In **Settings**, connect your own Alpaca key and secret and select the matching Paper or Live account. The app stores credentials in your OS credential store and uses consolidated US prices delayed by at least 15 minutes. Automatic refresh runs about every two minutes while Holdings is active. You can switch it off or enter prices manually from a holding’s details.
- **Show company logos if you want them.** Enable **Settings → Company logos** to load logos from [Elbstream](https://elbstream.com/logos) for visible tickers. This setting is off by default. Initials appear when a logo is unavailable.
- **Choose an appearance.** In **Settings → Appearance**, select Light, Dark, or System. The choice is saved on this device.

## What you can track

| View | What it shows |
| --- | --- |
| **Holdings** | Shares, average cost, market value, allocation, daily price move, and gains. Sort columns and filter by ticker, open or closed positions, gain, or missing prices. |
| **Transactions** | Buys, sells, dividends, splits, and opening balances. Filter by ticker, type, and whether a row is included in your totals. |
| **Imports** | Preview, review, and undo imports. Repeated exports with the same transaction IDs keep duplicate trades out of the ledger. |
| **Settings** | Price connection, display timezone, SQLite backups, restore, and CSV export. |

Portfolio tracks long positions in USD using weighted-average cost. Buy fees add to basis. Realized gain is sale proceeds less fees and the basis released by the sale. Total gain combines realized gain, unrealized gain, and recorded dividends. Return on invested divides total gain by cumulative recorded purchase costs, including buy fees and opening balances. Reinvested proceeds count toward each new purchase. Opening balances only capture gain history from the information you provide. Daily gain % measures the price movement of currently held shares since the previous regular-session close. The portfolio percentage is weighted by the prior-close value of each holding and requires comparable prices for every open position. Broker figures can differ because of rounding, recorded fees, or a different cost method.

## Changes in the v0.3.0 source build

- **Portfolios.** Existing trades belong to Personal. Use the folder button in the top bar to create a portfolio, then switch between it and Combined. Each portfolio calculates weighted cost independently. Quotes and manual prices are shared by symbol. Notes belong to the selected view.
- **Ownership.** Assign new CSV rows during review. Existing IDs retain their owner across reimports. In Transactions, select related trades and move them together. Each ID belongs to one portfolio. Split shared executions into separate rows with distinct stable IDs before import. Record the same split at the same timestamp for each affected portfolio. Import history and batch undo apply across portfolios.
- **Table controls.** Collapse the sidebar, drag names in Columns to reorder them, or turn on compact rows. Use the eye button or Cmd/Ctrl + Shift + H to hide amounts and shares. Symbols, percentages and portfolio names stay visible. Privacy mode is a display preference and does not encrypt data.
- **Performance.** All shows recorded lifetime totals. 1D shows the change on currently held shares. Longer periods compare latest available values with raw closing prices on or before the starting date in New York. YTD starts at the previous year-end close. Historical closes are requested from Alpaca on demand and cached locally. Prices more than five minutes behind the delayed session target or a newer automatic quote are flagged.
- **Period return.** The Modified Dietz calculation divides the change in value less net contributions by starting value plus time-weighted net contributions. Purchases including fees count as inflows. Net sale proceeds and dividend payments count as outflows. Returns are estimates using available quotes, including overrides. A nonpositive denominator suppresses the percentage. Missing prices and opening balances introduced during the period can prevent calculation. The break-even price includes recorded realized gains and net dividends and has a floor of zero.
- **Updates.** Optional GitHub checks run at launch at most once daily. Downloads and installation remain manual. Update checks and external logos are device-specific opt-ins.

## Local data and backups

Opening v0.3.0 creates a pre-migration copy of existing v0.1.6 databases. Older versions cannot open the upgraded database. To downgrade, use the original pre-migration copy. Keep a separate backup before testing.

Settings lists the ten latest automatic backups, created before CSV imports and after the first ledger change each UTC day. These local files share the same disk as the ledger. Full backups include all portfolios, notes and display preferences. CSV exports cover included rows in the selected view and omit ownership. Export each portfolio separately for portability.


The SQLite ledger and cached prices live under `~/Library/Application Support/app.portfolio.local` on macOS and `%APPDATA%\app.portfolio.local` on Windows. **Settings → Create backup** saves a complete SQLite copy. CSV export contains active transactions for portability. Alpaca credentials use Keychain on macOS and Credential Manager on Windows, and are excluded from exports and backups. Portfolio sends the symbols needed for quote requests to Alpaca when refreshing prices.

## Build from source

Install Node.js 22 or later and stable Rust. On macOS, install the Xcode command line tools. On Windows, install the Visual Studio C++ build tools and Microsoft WebView2. The desktop app uses Tauri, Rust, React, TypeScript, and SQLite.

```sh
npm ci
npm run tauri dev
```

```sh
npm test
cargo test --locked --manifest-path src-tauri/Cargo.toml
npm run tauri build -- --bundles app -- --locked
```

By default, the build writes `Portfolio.app` to `src-tauri/target/release/bundle/macos/`. To run the built app against a separate test ledger, set `PORTFOLIO_DATA_DIR` to an absolute scratch directory before launching the executable.

On Windows, use `npm run tauri build -- --bundles nsis -- --locked`. The installer is written to `src-tauri/target/release/bundle/nsis/`. The Windows build workflow runs the Rust and frontend tests and exercises an installed copy using fictional data. When a runner is available, it produces an installer, a screenshot, and test results as a GitHub Actions artifact.

For bugs or feature requests, [open an issue](https://github.com/surkhayka/portfolio-tracker/issues/new). Include your app version and steps to reproduce. Use sample data when attaching CSVs or screenshots.

## License

[MIT](LICENSE)
