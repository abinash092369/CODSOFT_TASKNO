# Basecamp — Outdoor Gear E-Commerce

A full-stack e-commerce site: React (Vite) frontend, Node/Express + MongoDB backend,
JWT authentication, product filtering, and Stripe (test mode) checkout.

```
basecamp/
├── backend/     Express API + MongoDB models + Stripe payment intents
└── frontend/    React SPA (Vite) with cart, auth, checkout
```

## 1. Prerequisites

- Node.js 18+
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster (or local MongoDB)
- A free [Stripe](https://dashboard.stripe.com/register) account (test mode — no real charges)

## 2. Local setup

### Backend

```bash
cd backend
cp .env.example .env
# edit .env: paste your MongoDB Atlas connection string, a random JWT_SECRET,
# and your Stripe secret key (sk_test_...)
npm install
npm run seed     # loads 36 sample products across 6 categories
npm run dev       # starts API on http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.example .env
# edit .env: set VITE_API_URL to your backend URL, and VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...)
npm install
npm run dev       # starts app on http://localhost:5173
```

Open http://localhost:5173, register an account, browse products, add to cart,
and check out with Stripe's test card: **4242 4242 4242 4242**, any future
expiry, any CVC, any postal code.

## 3. Getting your Stripe keys

1. Sign up at https://dashboard.stripe.com/register (no business details needed for test mode).
2. Make sure the dashboard toggle says **Test mode**.
3. Go to **Developers → API keys**.
4. Copy the **Publishable key** (`pk_test_...`) into the frontend `.env`.
5. Copy the **Secret key** (`sk_test_...`) into the backend `.env`.

## 4. Deploying

### MongoDB Atlas (database)
1. Create a free M0 cluster.
2. Add a database user (username/password).
3. Under Network Access, allow access from anywhere (`0.0.0.0/0`) for simplicity, or your host's IPs.
4. Copy the connection string into `MONGO_URI`.

### Backend → Render (or Railway/Heroku)
1. Push this repo to GitHub.
2. On [Render](https://render.com), create a **New Web Service** pointing at the `backend` folder.
   - Build command: `npm install`
   - Start command: `npm start`
   - Add environment variables: `MONGO_URI`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `PORT` (Render sets this automatically, you can omit it), `CLIENT_ORIGIN` (your Netlify URL, added after step below).
3. Once deployed, run the seed script once via Render's shell tab: `npm run seed`.
4. Note your backend URL, e.g. `https://basecamp-api.onrender.com`.

### Frontend → Netlify (or Vercel)
1. On [Netlify](https://app.netlify.com), create a **New site from Git**, pointing at the `frontend` folder.
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Add environment variables: `VITE_API_URL` (your Render backend URL + `/api`), `VITE_STRIPE_PUBLISHABLE_KEY`.
2. Deploy. Note your site URL, e.g. `https://basecamp-gear.netlify.app`.
3. Go back to Render and set `CLIENT_ORIGIN` to that Netlify URL, then redeploy the backend so CORS allows it.

### Optional: GitHub Pages / 000webhost
Any static host works for the frontend `dist` folder after `npm run build`, and
any Node-friendly host (Render, Railway, Fly.io, a VPS) works for the backend —
just make sure `MONGO_URI`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, and `CLIENT_ORIGIN`
are set as environment variables there.

## 5. Features implemented

- **Auth**: register/login with JWT, hashed passwords (bcrypt), protected routes
- **Products**: category filter, price range, text search, sorting, pagination
- **Cart**: persisted in localStorage, quantity controls
- **Checkout**: Stripe PaymentElement (test mode), server-side price re-validation, stock decrement
- **Orders**: order history and confirmation pages, per-user order lookup
- **Admin dashboard** (`/admin`): add/edit/delete products, view every order placed,
  and update each order's fulfillment status (processing/shipped/delivered/cancelled)

### Admin login

Running `npm run seed` creates (or promotes) an admin account you can sign in
with immediately:

- **Email**: `admin@basecamp.gear`
- **Password**: `basecamp-admin-1`

Once signed in as this user, an **Admin** link appears in the navbar. Change
this password (or create your own admin user and demote/delete this one)
before deploying somewhere public.

## 6. Notes

- Product images are placeholder photos from picsum.photos — swap `image` URLs
  in `backend/seed/seedProducts.js` for real product photography before going live.
- This uses Stripe **test mode** only. Going to real payments requires switching
  to live keys and completing Stripe's account verification — do this only once
  you're ready to charge real cards.
