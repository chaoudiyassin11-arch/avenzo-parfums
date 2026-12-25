# Avenzo Parfums

The storefront runs on Expo for Android and the web. Both clients use the same Supabase product catalog. Only users explicitly added to `public.admin_users` can manage products.

## Supabase setup

1. Create a Supabase project and open **SQL Editor**.
2. Run the SQL in `supabase/migrations/20261225190000_store_catalog.sql`. It creates the products table, security policies, and sample catalog.
3. In **Authentication → Users**, choose **Add user** and create your owner account with an email and strong password. Copy its user UUID.
4. In SQL Editor, authorize only that account:

   ```sql
   insert into public.admin_users (user_id)
   values ('PASTE-YOUR-USER-UUID-HERE');
   ```

5. In **Project Settings → API**, copy the Project URL and the `anon`/publishable client key. Never use or share the `service_role` key.
6. In **Authentication → URL Configuration**, set the Site URL to `https://chaoudiyassin11-arch.github.io/avenzo-parfums/` and add that same address to the Redirect URLs list.
7. For local development, copy `.env.example` to `.env.local` and fill in the URL and client key.
8. For the public website, add repository Actions secrets named `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in [repository Actions secrets](https://github.com/chaoudiyassin11-arch/avenzo-parfums/settings/secrets/actions). Use the Project URL and the anon/publishable key—not a service-role or secret key.
9. Re-run the latest **Deploy website to GitHub Pages** workflow from the repository’s Actions tab.

The database uses row-level security: visitors can read active products, but only authorized admin accounts can add, edit, or delete products. Catalog changes are shared with the website and Android app; connected storefronts refresh when the catalog changes. Never enable public sign-ups for admin access; create and authorize admin accounts yourself.

## Run locally

```sh
npm install
npm run start
```

Press `w` for the website or scan the QR code with Expo Go on Android. Orders are sent to WhatsApp; online payments and inventory management are not included.

## Catalog manager

The customer storefront is `https://chaoudiyassin11-arch.github.io/avenzo-parfums/`.
The separate backoffice entry is
`https://chaoudiyassin11-arch.github.io/avenzo-parfums/backoffice.html`. Sign in with an
authorized admin account to add, edit, or delete products with English, French, and Arabic
names and descriptions, MAD prices, and an optional public photo URL. The separate URL is
only an entry point, not a security control: Supabase authentication and the database admin
allowlist protect product changes.
