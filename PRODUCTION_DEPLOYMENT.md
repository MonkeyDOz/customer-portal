# Production Deployment Guide

## The Problem

### Issue 1: CORS Errors
When deploying to a live server, running `npm run dev` causes CORS errors because:
- The dev server runs on `localhost:5173` (HTTP)
- Your site is accessed via `https://force.carmensbest.com.ph` (HTTPS)
- Browsers block mixed content (HTTPS page trying to load HTTP resources)

### Issue 2: 404 Errors on Assets
If you see 404 errors like:
```
GET https://force.carmensbest.com.ph/it-ticket/customer-portal/assets/Login-TwsbbnGV.js net::ERR_ABORTED 404
```

This means:
- The built JavaScript files don't match the `manifest.json`
- The build files are missing or outdated on the live server
- You need to rebuild on the live server (or ensure build files are synced correctly)

## ✅ Solution 1: Production Build (RECOMMENDED)

For production, you should **build the assets** instead of running the dev server:

### Steps for Live Server:

1. **SSH into your live server** or access it via terminal/RDP

2. **Navigate to your project directory:**
   ```bash
   cd /path/to/it-ticket/customer-portal
   # OR on Windows
   cd C:\xampp\htdocs\it-ticket\customer-portal
   ```

3. **Pull latest code (if using git):**
   ```bash
   git pull origin main
   ```

4. **Install/Update dependencies (if needed):**
   ```bash
   npm install
   ```

5. **Build the production assets:**
   ```bash
   npm run build
   ```
   This creates optimized files in `public/build/` directory.

6. **Verify the build was successful:**
   ```bash
   # On Windows PowerShell
   Test-Path public\build\manifest.json
   
   # Should return: True
   ```

7. **Clear Laravel caches:**
   ```bash
   php artisan cache:clear
   php artisan config:clear
   php artisan view:clear
   ```

8. **Stop running `npm run dev`** - You don't need it in production!

9. **Restart your web server** (Apache/Nginx) or Laravel if needed

### How it works:
- `npm run build` creates optimized production assets in `public/build/`
- Laravel automatically detects when the Vite dev server is not running
- Laravel serves the built assets from `public/build/` instead

### After making code changes:
1. Run `npm run build` again on the live server
2. Clear caches: `php artisan cache:clear && php artisan config:clear`
3. Clear browser cache (Ctrl+Shift+R or Cmd+Shift+R) and refresh

### Important Notes:
- **Always build on the same server** where the app is running (or ensure files are synced correctly)
- The `manifest.json` file must match the actual built files - if they don't match, you'll get 404 errors
- Don't mix build files from different builds - they have different hash names

---

## ⚠️ Solution 2: Dev Server with CORS (For Development/Debugging Only)

**Note:** This is NOT recommended for production. Use only for development/debugging.

If you absolutely must use the dev server on a live domain:

1. **Run Vite dev server:**
   ```bash
   npm run dev
   ```

2. **Make sure it's accessible:**
   - The server now listens on `0.0.0.0:5173` (all network interfaces)
   - CORS is configured to allow `force.carmensbest.com.ph`

3. **Potential Issues:**
   - Mixed content warnings (HTTPS site + HTTP dev server)
   - Security concerns (dev server exposes source maps)
   - Performance (dev builds are not optimized)

---

## Quick Reference

### Production (Recommended):
```bash
npm run build
php artisan cache:clear
php artisan config:clear
php artisan serve  # OR use your web server
```

### Development (Local):
```bash
npm run dev        # In one terminal
php artisan serve  # In another terminal
```

---

## Troubleshooting

### Still seeing CORS errors after building?
- Make sure you stopped `npm run dev`
- Clear browser cache (Ctrl+Shift+R or Cmd+Shift+R)
- Verify `public/build/manifest.json` exists
- Check file permissions on `public/build/` directory

### Assets not loading (404 errors)?
This usually means the build files don't match the manifest. Fix it:

1. **Delete old build:**
   ```bash
   # On Windows PowerShell
   Remove-Item -Recurse -Force public\build
   ```

2. **Rebuild:**
   ```bash
   npm run build
   ```

3. **Verify files exist:**
   ```bash
   # Check manifest exists
   Test-Path public\build\manifest.json
   
   # List files
   Get-ChildItem public\build\assets | Select-Object Name
   ```

4. **Verify the `base` path in `vite.config.js` matches your subdirectory: `/it-ticket/customer-portal/`**

5. **Ensure web server has proper rewrite rules** (see `public/.htaccess`)

6. **Check file permissions** - web server must be able to read files in `public/build/`

### Manifest Mismatch (Most Common Issue)
If you see errors like `Login-TwsbbnGV.js` not found but manifest shows `Login-C5ypokxN.js`:
- The `app-[hash].js` file was built with different chunk names than what's in manifest
- **Solution:** Rebuild everything together on the live server - don't copy build files from local to live
