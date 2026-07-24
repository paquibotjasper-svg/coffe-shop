# Ember & Oak Coffee Co. — website

A multi-page coffee shop website: separate HTML files for each section (no single-page overload), shared CSS/JS, and a PHP-powered contact form that emails you on Gmail.

## File structure

```
coffee-site/
├── index.html              Home page
├── menu.html                Beans + drinks, with images & prices
├── about.html                Story / values / timeline
├── contact.html               Contact form
├── css/style.css              All styling (shared across pages)
├── js/script.js                All interactivity (shared across pages)
├── images/                     SVG placeholder illustrations — swap for your own photos
└── php/
    ├── contact-handler.php          Main mailer (PHPMailer + Gmail SMTP) — recommended
    ├── contact-handler-simple.php     Fallback mailer (PHP mail(), no install needed)
    ├── config.example.php              Copy this to config.php with your Gmail details
    └── composer.json                    PHPMailer dependency
```

## 1. Swap in your own coffee photos

Every product card and hero image currently uses a hand-drawn SVG placeholder in `/images`. To use your own photos:

1. Drop your image files into `/images` (e.g. `finca-roja.jpg`).
2. In `index.html` / `menu.html`, find the matching `<img src="images/....svg">` tag and change the `src` to your file, e.g.:
   ```html
   <img src="images/finca-roja.jpg" alt="Bag of Finca Roja coffee beans">
   ```
3. Photos work best around a **4:3 ratio** (that's what the card frames are built for).

## 2. Editing prices, products, and pages

Each product is a `<article class="card">...</article>" block in `index.html` or `menu.html`. Copy/paste a block to add a product, or edit the `<h3>`, description, and `<span class="price">` text directly. The nav bar, footer, and general layout are plain HTML, so no build step is needed — just edit and save.

## 3. Setting up the contact form (sends to your Gmail)

The form on `contact.html` submits via JavaScript to `php/contact-handler.php`, which uses **PHPMailer** to send through Gmail's SMTP server. This requires a real PHP server — it will **not** work by just double-clicking the HTML file, and it will **not** work on static hosting like GitHub Pages. You need hosting that runs PHP (most shared hosting — Hostinger, GoDaddy, Bluehost, cPanel hosts — supports this), or you can test locally.

### Step-by-step

**a) Create a Gmail App Password** (Gmail blocks your normal password over SMTP)
1. Turn on 2-Step Verification on the Gmail account you want to send *from*: https://myaccount.google.com/security
2. Go to https://myaccount.google.com/apppasswords
3. Create an app password (name it something like "Coffee site contact form")
4. Copy the 16-character password it gives you — you'll only see it once

**b) Configure the site**
1. In the `php/` folder, copy `config.example.php` to a new file named `config.php`
2. Open `config.php` and fill in:
   ```php
   'GMAIL_USER'         => 'youraddress@gmail.com',
   'GMAIL_APP_PASSWORD' => 'the16charapppassword',
   'TO_EMAIL'            => 'youraddress@gmail.com', // where messages should land
   ```
3. **Never** upload `config.php` to a public GitHub repo — it holds a secret. (`config.example.php` is safe to share since it has no real credentials.)

**c) Install PHPMailer**

From inside the `php/` folder, run:
```bash
composer require phpmailer/phpmailer
```
This downloads PHPMailer into a `vendor/` folder that `contact-handler.php` expects. If you don't have Composer, install it from https://getcomposer.org, or ask your host — many cPanel hosts have Composer built in.

**d) Upload everything to your PHP host**

Upload the whole `coffee-site` folder (including `php/vendor/` and your new `php/config.php`) to your web host, keeping the folder structure intact.

**e) Test it**

Open `contact.html` on your live site, fill out the form, and submit. You should get an email in the inbox you set as `TO_EMAIL`, with "Reply-To" already set to the visitor's email — so you can just hit reply.

### Don't want to install Composer/PHPMailer?

Use `php/contact-handler-simple.php` instead — it uses PHP's built-in `mail()` function, no libraries needed. It's less reliable (more likely to land in spam, and depends on your host already having mail sending configured), but works out of the box on most shared hosting. To switch to it:

- Open `js/script.js`, find the line:
  ```js
  const response = await fetch('php/contact-handler.php', {
  ```
  and change it to:
  ```js
  const response = await fetch('php/contact-handler-simple.php', {
  ```
- Open `php/contact-handler-simple.php` and set `$toEmail` near the top to your address.

### Testing locally

If you have PHP installed on your computer, you can test the form locally:
```bash
cd coffee-site
php -S localhost:8000
```
Then open `http://localhost:8000/contact.html` in your browser. Note: `mail()` (the simple handler) usually won't actually send from a local machine unless you've configured a local mail relay — the PHPMailer + Gmail SMTP version works locally too, since it connects out to Gmail directly, as long as your network allows outbound SMTP (port 587).

## 4. What's interactive already

- Mobile hamburger nav (collapses to a slide-in panel under ~860px width)
- Active-page highlighting in the nav
- Scroll-reveal animations on section content
- "Roast dial" rings that fill in as you scroll to them
- Menu page filter tabs (All / Beans / Drinks)
- "Ask about this" buttons on every product — jump to the contact page with the message pre-filled
- Contact form: client-side validation with inline error messages, then an AJAX submit to PHP (no page reload), with a success/error status message
- Basic spam honeypot field on the contact form
