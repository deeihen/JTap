# JTap Dashboard

Admin dashboard and machine simulator for the JTap reverse vending machine. Needs Node 22.6 or newer.

    npm install
    npm run dev      # http://localhost:3000
    npm test

- Without Supabase settings, data lives in `data/db.json`.
- Supabase: run `supabase/schema.sql` in the SQL editor, then set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env.local`. Local data is copied up on first connection. Never commit the secret key.
- Starting point tiers and reward costs come from the written report. Edit them in the dashboard.
- First visit asks you to create the admin account. Forgot the password? Remove the `admin` entry from `data/db.json`.
- The server listens on this computer only. It uses plain HTTP: put it behind HTTPS before opening it to the network for the real hardware.
