# VASL Designer Lounge

A responsive brand, menswear catalogue, address, and contact website for VASL
Designer Lounge. The **Our Outlets** page showcases products available at the
outlets; it is not an outlet-location list or a shopping page. There is no cart,
checkout, or online payment.

## Run locally

Install frontend dependencies once from this folder:

```bash
npm install
```

Configure and start the Django API from the parent `vasld` folder:

```bash
cd ..\backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py import_db_json
python manage.py runserver
```

Set the MySQL database name, user, and password in `backend\.env` before
migrating. In a second terminal, start the Vite website:

```bash
npm run dev
```

Users can sign up and log in from the website. Admins must be created with
`python manage.py createsuperuser`; only staff users see the Dashboard link.
The dashboard manages products, categories, slides, branches, business details,
and review approval/rejection. Reviews stay private until staff approve them;
users can submit reviews but cannot edit or delete them. Enquiries require
login and appear in the signed-in user’s inbox; staff can reply, and users can
follow up. Product images are uploaded as files.

## Browser notifications

Signed-in users and staff can enable browser notifications from the Enquiries
page. Foreground alerts appear in the site and as a browser notification;
background alerts are handled by the service worker. Production sites must use
HTTPS. iPhone web push requires the site to be installed as a Home Screen web
app and supported by the iOS version.

Set `FIREBASE_SERVICE_ACCOUNT_JSON` on the Django service in Render to the
Firebase project's service-account JSON. Keep this private key on the backend
only. Apply the new database migration with `python manage.py migrate` before
deploying. Enquiry and reply messages remain available in the existing inbox
even if browser push is not enabled.

The website runs at `http://localhost:5173`, and the local API runs at
`http://localhost:8000/api`. During development, Vite proxies `/api` requests
to Django at `http://127.0.0.1:8000`; set `VITE_DJANGO_URL` if Django runs on a
different local host or port. For a separately hosted API, set `VITE_API_URL`
to its full `/api` URL.

## Content in `db.json`

- `products` holds two display-only example products for each clothing
  category. Replace these examples and image URLs with VASL's actual products.
- `business` holds the phone, WhatsApp, email, address, opening hours, Google
  Maps URL, and social links. Replace the blank values with VASL's real
  information before sharing the site with customers.
- `enquiries` receives messages submitted through the contact form.
- `business`, `branches`, `slides`, `categories`, `products`, and `enquiries`
  are imported into MySQL by `python manage.py import_db_json`.

Product examples do not represent confirmed stock or inventory. All categories
are for display only.

## Production build

```bash
npm run build
```

Set `VITE_API_URL` to your deployed DRF API URL when building for a
different environment.
