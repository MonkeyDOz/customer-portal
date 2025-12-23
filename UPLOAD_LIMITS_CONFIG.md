# PHP Upload Limits Configuration

## Issue
When uploading multiple files, you may encounter `PostTooLargeException` if PHP upload limits are too low.

## Solution 1: .htaccess (Already Applied)
The `.htaccess` file in `public/` has been updated with PHP upload limits. This works if PHP is running as an Apache module (mod_php).

## Solution 2: php.ini (For XAMPP)
If `.htaccess` doesn't work (PHP-FPM or other configurations), update your `php.ini` file:

### Location
- XAMPP: `C:\xampp\php\php.ini`
- Or check: `php --ini` in terminal

### Settings to Update
```ini
upload_max_filesize = 10M
post_max_size = 100M
max_file_uploads = 50
max_execution_time = 300
max_input_time = 300
memory_limit = 256M
```

### After Changes
1. Save `php.ini`
2. Restart Apache in XAMPP Control Panel

## Solution 3: Laravel Middleware (Alternative)
If you can't modify PHP settings, you can create custom middleware to handle large uploads differently, but this is not recommended as it doesn't solve the root cause.

## Verify Settings
Create a PHP info file to check current settings:
```php
<?php phpinfo(); ?>
```
Look for:
- `upload_max_filesize`
- `post_max_size`
- `max_file_uploads`

## Current Validation Limits
- Per file: 5MB (5120KB) - set in `RTVController.php`
- Total POST size: Should be at least 100MB to allow multiple 5MB files

## Notes
- `post_max_size` must be larger than `upload_max_filesize`
- If uploading 10 files of 5MB each, you need at least 50MB `post_max_size`
- Current setting: 100MB allows up to 20 files of 5MB each

