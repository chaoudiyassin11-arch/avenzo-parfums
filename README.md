# Avenzo Parfums

A multilingual perfume storefront built with Expo for Android and the web.

The public website is deployed with GitHub Pages at
https://chaoudiyassin11-arch.github.io/avenzo-parfums/.

## Run locally

```sh
npm install
npm run start
```

Press `w` in the Expo terminal to open the website, or scan the QR code with Expo Go on an Android phone.

## Before launch

- Replace the sample products, descriptions, and MAD prices in `App.tsx` with the real catalog.
- Confirm the WhatsApp order number in `App.tsx`.
- The provided Avenzo logo is displayed in the storefront header. Add square Android launcher artwork before publishing to the Play Store.
- Test the Arabic layout and the WhatsApp order link on a real device.

Orders are sent to WhatsApp; this preview does not take online payments or store orders.

Pushes to `main` automatically rebuild and deploy the website.

On the website, use **Manage catalog** to add, edit, or delete products. Catalog edits are
stored in that browser only; they do not sync to customers, other browsers, or the Android
app. The manager is intentionally web-only.
