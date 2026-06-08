# ST Counter — Battery Shop ERP

A mobile-first ERP for **Shubham Tradelink**, a battery retailer in Rajkot, Gujarat — replacing a legacy Flask web app with a fast, offline-friendly React Native app on a Supabase backend.

Built to run on a single counter phone: a shopkeeper can ring up a sale, take an exchange (old battery) credit, issue a warranty, raise a purchase order, and check the day's register — without a desktop, and without losing data when the shop's internet drops.

<p align="left">
  <img alt="Expo SDK 54" src="https://img.shields.io/badge/Expo-SDK%2054-000020?logo=expo&logoColor=white">
  <img alt="React Native" src="https://img.shields.io/badge/React%20Native-0.81-61DAFB?logo=react&logoColor=black">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres%2016-3ECF8E?logo=supabase&logoColor=white">
  <img alt="Platform" src="https://img.shields.io/badge/Platform-Android-3DDC84?logo=android&logoColor=white">
</p>

---

## Screenshots

| Home | Sale — exchange credit | Inventory | Reports |
|---|---|---|---|
| ![Home dashboard](docs/screens/home.png) | ![Sale with old-battery exchange credit](docs/screens/sale.png) | ![Inventory with stock levels](docs/screens/inventory.png) | ![Sales reports and analytics](docs/screens/reports.png) |
| Daily revenue, mechanic dues & out-of-stock at a glance | MRP → discount → old-battery value → total, with payment mode | Per-SKU pricing, warranty & live stock badges | 30-day revenue, profit %, and daily/weekly trends |

---

## What it does

| Module | Highlights |
|---|---|
| **Sales** | Guided cart → customer → payment flow; MRP/sell-price with auto-derived discount; **exchange credit** for old batteries; per-line `mrp_snapshot` so old invoices never change |
| **Inventory** | Stock tracking, barcode/serial **scanner**, low-stock visibility |
| **Warranty** | Issue and look up warranties tied to a sale + serial |
| **Purchase Orders** | Raise a PO to a supplier; **receiving adds stock _and_ auto-creates the supplier bill**, closing the loop |
| **Suppliers & Customers** | Master records with soft deletes |
| **Mechanics ledger** | Credit sales to mechanics, statement sharing, manual adjustments, owner-only void with payment cleanup |
| **Register & Reports** | Daily cash register, sales reporting with charts |
| **Invoice** | Shareable invoice generation |
| **Sync** | Cache + offline queue so the counter keeps working through connectivity drops |

---

## Tech stack

| Layer | Choice |
|---|---|
| Mobile | React Native 0.81 + **Expo SDK 54** + TypeScript |
| Navigation | React Navigation (native stack + bottom tabs, custom pill tab bar) |
| Server state | **TanStack Query** with AsyncStorage persistence (24h cache) |
| Client state | **Zustand** (UI/draft only — no Redux) |
| Backend | **Supabase** managed (ap-south-1 / Mumbai) — Postgres 16 + Auth + RLS + Realtime + Storage |
| Local data | `expo-sqlite` |
| Charts / UI | `react-native-gifted-charts`, `react-native-reanimated`, `expo-blur`, `expo-linear-gradient`, `expo-haptics` |
| Build & distribution | EAS Build → APK, sideloaded to the shop phone |

**Data conventions:** UUID keys, IST-local timestamps, soft deletes on master data, **immutable ledger tables**, and **Row-Level Security on every table**.

---

## Architecture notes

- **Offline-first, pragmatically.** MVP uses a cache-and-queue strategy rather than full CRDT sync — chosen deliberately to ship, with PowerSync deferred until real multi-device concurrency becomes a pain.
- **Immutable financial history.** Sales and ledger entries are append-only. Editing a sale is implemented as **void + recreate**, and voiding cascades to clean up linked payments — so the books always reconcile.
- **Snapshots over live joins for money.** Each sale line stores an `mrp_snapshot`, so changing a product's price later never rewrites historical invoices.
- **Edge-to-edge aware.** Safe-area insets drive the floating pill nav and fixed action-bar footers so nothing collides with Android's on-screen navigation bar.
- **Feature-first structure.** Each domain (`sales`, `inventory`, `warranty`, …) owns its screens, components, and logic under `src/features/`.

---

## Project structure

```
src/
├── features/          # one folder per domain
│   ├── sales/         #   cart → customer → payment flow
│   ├── inventory/     #   stock + scanner
│   ├── warranty/
│   ├── purchase-orders/
│   ├── mechanics/     #   credit ledger
│   ├── suppliers/  customers/  dashboard/  register/  reports/  invoice/  sync/  auth/
├── navigation/        # tab bar, stacks
├── design-system/     # shared components & tokens
└── lib/               # supabase client, helpers
```

---

## Running it

This is the mobile client of a full product. It talks to a **Supabase (Postgres 16) backend — schema, RLS policies, and data — which lives in a private repository and is not included here.** As a result, this repo is intended for reading the code and architecture rather than running a live instance: without the backend (and the `EXPO_PUBLIC_SUPABASE_*` environment variables) the app cannot authenticate or load data.

The screenshots above are the best way to see it in action.

---

## Status

Active development. Core sales, inventory, warranty, suppliers, purchase orders, and the mechanics ledger are working; the app is being hardened on real devices ahead of the cutover from the legacy Flask system.

---

## License

This is a portfolio showcase of a private client project. Code is shared for review; it is not licensed for reuse or redistribution.
