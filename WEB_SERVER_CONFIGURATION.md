# Web Server Configuration Guide

## Problem: URLs Include `/public/` in Path

If you're seeing URLs like:
```
https://force.carmensbest.com.ph/it-ticket/customer-portal/public/login
```

This means your web server document root is not pointing to the `public/` directory.

## Solution 1: Configure Document Root (RECOMMENDED)

The **best solution** is to configure your web server (Apache/Nginx) to point the document root to the `public/` directory:

### For Apache (httpd.conf or VirtualHost)

```apache
<VirtualHost *:80>
    ServerName force.carmensbest.com.ph
    DocumentRoot "C:/xampp/htdocs/it-ticket/customer-portal/public"
    
    <Directory "C:/xampp/htdocs/it-ticket/customer-portal/public">
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

### For Nginx

```nginx
server {
    listen 80;
    server_name force.carmensbest.com.ph;
    root /path/to/it-ticket/customer-portal/public;
    
    index index.php;
    
    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }
    
    location ~ \.php$ {
        fastcgi_pass 127.0.0.1:9000;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
```

**After changing the document root:**
- Restart Apache/Nginx
- URLs will work as: `https://force.carmensbest.com.ph/it-ticket/customer-portal/login` (no `/public/`)

---

## Solution 2: Root .htaccess Redirect (Temporary Fix)

If you **cannot change the document root**, the root `.htaccess` file I created will redirect requests to `public/`. However, this is less efficient and not recommended for production.

The root `.htaccess` redirects:
- `/it-ticket/customer-portal/login` → `/it-ticket/customer-portal/public/login`

**Note:** This adds an extra redirect, which can slow down requests.

---

## Solution 3: Fix APP_URL in .env

Make sure your `.env` file has the correct `APP_URL` **without** `/public/`:

```env
APP_URL=https://force.carmensbest.com.ph/it-ticket/customer-portal
```

**NOT:**
```env
APP_URL=https://force.carmensbest.com.ph/it-ticket/customer-portal/public  # ❌ WRONG
```

After changing `.env`:
```bash
php artisan config:clear
php artisan cache:clear
```

---

## Verify Your Setup

1. **Check your document root:**
   - Create `test.php` in your project root: `<?php echo $_SERVER['DOCUMENT_ROOT']; ?>`
   - Access it via browser to see where Apache thinks the document root is

2. **Check APP_URL:**
   ```bash
   php artisan tinker
   >>> config('app.url')
   ```
   Should return: `https://force.carmensbest.com.ph/it-ticket/customer-portal`

3. **Test URLs:**
   - Correct: `https://force.carmensbest.com.ph/it-ticket/customer-portal/login`
   - Wrong: `https://force.carmensbest.com.ph/it-ticket/customer-portal/public/login`

---

## Quick Fix Steps

1. **On your live server**, edit your Apache/Nginx configuration to point document root to `public/`
2. **Update `.env`:**
   ```env
   APP_URL=https://force.carmensbest.com.ph/it-ticket/customer-portal
   ```
3. **Clear Laravel caches:**
   ```bash
   php artisan config:clear
   php artisan cache:clear
   ```
4. **Restart web server**
5. **Test:** Visit `https://force.carmensbest.com.ph/it-ticket/customer-portal/login` (should work without `/public/`)
