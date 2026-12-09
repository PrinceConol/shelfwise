<p align="center">
  <img src="logo.png" alt="ShelfWise logo" width="110">
</p>

<h1 align="center">ShelfWise</h1>

<p align="center">
  A simple, web-based record-keeping system for <b>libraries</b> and <b>small businesses</b>.<br>
  No installation. Works on any phone, tablet or computer.
</p>

<p align="center">
  <a href="https://princeconol.github.io/shelfwise/"><b>Open the live system →</b></a>
</p>

---

## About

ShelfWise replaces paper logbooks and scattered spreadsheets with one organized system. Each organization signs in with its own account and chooses either a **Library** or a **Small business** account. Records are saved online, so the same data is available on every device you sign in on.

ShelfWise is currently in **beta testing** (December 30, 2026 to June 30, 2027) and is free to use during this period.

## Features

### 📚 Library account
- Book catalog with title, author, ISBN, category and number of copies
- Member records
- Borrow and return books with due dates
- Automatic overdue detection and a daily fine rate you set
- Dashboard: total titles, available copies, books on loan, overdue books, fines collected

### 🏪 Small business account
- Product list with SKU, category, cost price, selling price and quantity
- Record sales, stock-in deliveries and losses or damages, with an undo option
- Low-stock alerts at a level you choose
- Dashboard: stock value, today's sales, total sales, total profit

### For everyone
- Sign in with email and password, with data synced across devices
- Export a JSON backup (and import it back) or export items as CSV
- Changeable currency symbol (₱ by default)
- Responsive design with automatic light and dark mode

## Account types and data separation

When an account is created, the owner chooses **Library** or **Small business**. This choice is permanent.

- Library data and business data are stored in separate Firestore collections (`libraries` and `businesses`).
- Firestore security rules allow an account to read and write only its own record, and only in the collection that matches its account type.
- A library account cannot open business features or data, and the other way around. An organization that needs both uses two accounts.

## Built with

- HTML, CSS and vanilla JavaScript (no frameworks or build step)
- [Firebase Authentication](https://firebase.google.com/docs/auth) (email and password)
- [Cloud Firestore](https://firebase.google.com/docs/firestore) for online storage
- [GitHub Pages](https://pages.github.com/) for hosting

## Project structure

```
shelfwise/
├── index.html          Page shell and script loading
├── style.css           All styling (light and dark themes)
├── app.js              The system: Library and Business modes, local storage
├── cloud.js            Firebase sign-in, account type and sync
├── firebase-config.js  Your Firebase project keys
├── logo.png            App logo
├── favicon.png         Browser tab icon
└── FIREBASE-SETUP.md   Firebase setup steps and security rules
```

## Running your own copy

1. **Fork or download** this repository.
2. **Create a Firebase project** at [console.firebase.google.com](https://console.firebase.google.com). The free Spark plan is enough.
3. **Enable sign-in:** Authentication → Sign-in method → Email/Password.
4. **Create a Firestore database** and publish the security rules from [`FIREBASE-SETUP.md`](FIREBASE-SETUP.md).
5. **Add your keys:** register a Web app in Project settings and paste its config into `firebase-config.js`.
6. **Authorize your domain:** Authentication → Settings → Authorized domains → add `yourusername.github.io`.
7. **Publish:** in your repository, go to Settings → Pages, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.

Until `firebase-config.js` has real keys, the system runs in **local mode**: no sign-in, and data stays in that browser only.

> The Firebase web config is not a secret. Access to the data is protected by the sign-in and the Firestore security rules, so make sure you publish the rules from `FIREBASE-SETUP.md`.

## Data and privacy

- Records are stored under your own account on Google's Firebase platform and are not shared with other users.
- ShelfWise stores only what you enter. Please enter only the member or customer details you need, and handle them in line with the [Data Privacy Act of 2012](https://www.privacy.gov.ph/data-privacy-act/) (Philippines).
- Export a backup regularly. Because ShelfWise is in beta, errors can occur.

## Known limitations

- Each account's data is stored as a single Firestore document (1 MB limit), which suits small libraries and shops but not very large collections.
- An organization shares one login. Separate staff accounts and roles are not available yet.
- If two devices save at the same moment, the last save wins.
- An internet connection is needed to sign in and sync.

## Roadmap

- Separate staff logins with admin and staff roles
- Installable app (PWA) with offline support
- Printable overdue lists and sales reports
- Barcode scanning

## Feedback

Beta testers: please send what works, what is confusing and what is missing to **princemichaelconol@gmail.com**.

## Author

**Prince Michael Conol**, BSIT student at the National College of Science and Technology, Philippines.

---

© 2026 Prince Michael Conol. All rights reserved.
