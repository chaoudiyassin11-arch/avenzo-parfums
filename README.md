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

## Optional assistant catalog automation

The **Manage product catalog** GitHub Actions workflow provides a limited integration for
catalog-only reads, additions, updates, and deletions. It does not use a Supabase
service-role key and cannot change users, settings, or other tables. Only people with
write access to this GitHub repository can dispatch the workflow.

1. Run `supabase/migrations/20261226010000_catalog_automation.sql` in the Supabase SQL Editor.
2. Generate a private token in the SQL Editor:

   ```sql
   select encode(extensions.gen_random_bytes(32), 'hex') as token;
   ```

3. Copy the result directly into a new GitHub Actions repository secret named
   `SUPABASE_CATALOG_AUTOMATION_TOKEN`. Do not send the token in chat or commit it to the
   repository.
4. In the Supabase SQL Editor, store only the token's hash. Replace the placeholder with
   the same token, run the statement, then clear the token from your clipboard:

   ```sql
   insert into private.catalog_automation_keys (key_name, token_hash, active)
   values (
     'default',
     encode(extensions.digest(convert_to('PASTE-TOKEN-HERE', 'UTF8'), 'sha256'), 'hex'),
     true
   )
   on conflict (key_name) do update
     set token_hash = excluded.token_hash,
         active = true,
         updated_at = now();
   ```

After setup, a catalog request can be executed through the workflow. Use `list` to retrieve
product IDs, `upsert` with product JSON to add or edit, and `delete` with a product UUID to
remove. Product JSON requires `name` and `notes` translations for `en`, `fr`, and `ar`, plus
a positive `price_mad`; optional fields are `id`, `color`, `image_url` (public HTTP/HTTPS
URL), and `is_active`. Keep product additions and edits explicit; confirm before deletions.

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
