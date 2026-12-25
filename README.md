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
6. Import this GitHub repository into Vercel. Use the project name `avenzo-parfums` if available.
7. Vercel should use the included `vercel.json` build settings. Add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` under the Vercel project’s **Settings → Environment Variables**. Use only the anon/publishable key, never the service-role key.
8. In **Authentication → URL Configuration**, set the Site URL to the Vercel production URL and add that exact URL to the Redirect URLs list.
9. Redeploy the Vercel project after setting its environment variables.

The database uses row-level security: visitors can read active products, but only authorized admin accounts can add, edit, or delete products. Catalog changes are shared with the website and Android app; connected storefronts refresh when the catalog changes. Never enable public sign-ups for admin access; create and authorize admin accounts yourself.

## Run locally

```sh
npm install
npm run start
```

Press `w` for the website or scan the QR code with Expo Go on Android. Orders are sent to WhatsApp; online payments and inventory management are not included.

## Catalog manager

The customer storefront is the Vercel production URL.
The separate backoffice entry is the same URL with `/backoffice.html`. Sign in with an
authorized admin account to add, edit, or delete products with English, French, and Arabic
names and descriptions, MAD prices, and an optional public photo URL. The separate URL is
only an entry point, not a security control: Supabase authentication and the database admin
allowlist protect product changes.
