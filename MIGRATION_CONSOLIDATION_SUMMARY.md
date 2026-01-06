# Migration Consolidation Summary

## Overview
Consolidated multiple ALTER migrations into base table creation migrations to reduce migration file count and improve maintainability.

## Changes Made

### 1. Updated Base Table Creation Migrations

#### `tbl_general_info` (2025_01_27_000011)
**Added columns:**
- `bill_to_party` (string, 255, nullable)
- `branch_name` (string, 255, nullable)
- `bp_code` (string, 100, nullable)

**Deleted migrations:**
- `2025_10_28_014546_add_bp_code_to_tbl_general_info_table.php` (was empty)
- `2025_12_18_034849_make_bp_code_nullable_in_tbl_general_info_table.php`
- `2025_12_18_035324_add_bill_to_party_and_branch_name_to_tbl_general_info_table.php`

#### `tbl_billing_info_upload` (2025_10_30_020724)
**Added columns:**
- `warning_message` (text, nullable)
- Made `customer_code` nullable

**Deleted migrations:**
- `2025_11_05_005432_make_customer_code_nullable_in_tbl_billing_info_upload.php`
- `2025_11_05_013351_add_warning_message_to_tbl_billing_info_upload_table.php`

#### `tbl_billing_info_raw_data` (2025_10_30_020830)
**Added columns:**
- `company_code` (string, 50, nullable)
- `document_type` (string, 50, nullable)
- `special_gl_ind` (string, 50, nullable)
- `posting_date` (date, nullable)
- `document_header_text` (text, nullable)
- `text` (text, nullable)
- `business_place` (string, 50, nullable)
- `fiscal_year` (string, 10, nullable)
- `posting_period` (string, 10, nullable)
- `profit_center` (string, 50, nullable)

**Deleted migrations:**
- `2025_11_05_004508_add_fbl5h_columns_to_tbl_billing_info_raw_data_table.php`

#### `tbl_customer_accounts` (2025_12_12_000001)
**Added columns:**
- `temporary_password` (text, nullable)

**Deleted migrations:**
- `2025_12_18_061627_add_temporary_password_to_tbl_customer_accounts_table.php`

#### `tbl_order_slip` (2025_11_13_062452)
**Added columns:**
- `signature` (string, nullable)
- `approved_date` (timestamp, nullable)

**Deleted migrations:**
- `2025_12_11_000001_add_signature_to_tbl_order_slip.php`

#### `tbl_statement_of_account` (2025_11_20_014210)
**Added columns:**
- `archived_at` (timestamp, nullable)
- Added index on `archived_at`

**Deleted migrations:**
- `2025_11_20_025738_add_archived_at_to_tbl_statement_of_account_table.php`

#### `tbl_customer_documents` (2025_10_09_000001)
**Updated:**
- Made `doc_id` NOT NULL and added UNIQUE constraint

**Deleted migrations:**
- `2025_10_09_120000_add_unique_doc_id_to_tbl_customer_documents.php`

#### `sys_permissiontb` (2025_10_08_015305)
**Updated:**
- Made `moduleid` nullable

**Deleted migrations:**
- `2025_10_08_033730_make_moduleid_nullable_in_permissions_table.php`

### 2. Removed Empty/Redundant Migrations

- `2025_10_30_020843_add_bp_code_to_companies_table.php` (empty)
- `2025_11_18_032440_add_rtv_reference_num_to_tbl_rtv_table.php` (redundant - column already in base table)
- `2025_09_26_134042_update_sessiontokencode_column_size.php` (empty)

## Total Migrations Removed

**12 migration files deleted:**
1. `2025_12_18_061627_add_temporary_password_to_tbl_customer_accounts_table.php`
2. `2025_12_18_035324_add_bill_to_party_and_branch_name_to_tbl_general_info_table.php`
3. `2025_12_18_034849_make_bp_code_nullable_in_tbl_general_info_table.php`
4. `2025_12_11_000001_add_signature_to_tbl_order_slip.php`
5. `2025_11_18_032440_add_rtv_reference_num_to_tbl_rtv_table.php`
6. `2025_10_28_014546_add_bp_code_to_tbl_general_info_table.php`
7. `2025_11_20_025738_add_archived_at_to_tbl_statement_of_account_table.php`
8. `2025_11_05_005432_make_customer_code_nullable_in_tbl_billing_info_upload.php`
9. `2025_11_05_013351_add_warning_message_to_tbl_billing_info_upload_table.php`
10. `2025_10_30_020843_add_bp_code_to_companies_table.php`
11. `2025_11_05_004508_add_fbl5h_columns_to_tbl_billing_info_raw_data_table.php`
12. `2025_10_09_120000_add_unique_doc_id_to_tbl_customer_documents.php`
13. `2025_10_08_033730_make_moduleid_nullable_in_permissions_table.php`
14. `2025_09_26_134042_update_sessiontokencode_column_size.php`

## Benefits

1. **Reduced Migration Count**: From ~45 migrations to ~31 migrations
2. **Cleaner History**: All columns defined in base table creation
3. **Easier Maintenance**: No need to track multiple ALTER migrations
4. **Better Performance**: Fewer migrations to run on fresh installs
5. **Clearer Intent**: All table structure visible in one place

## Important Notes

### For Fresh Installs
- All columns are now included in base table creation
- No need to run the deleted ALTER migrations
- Database structure is complete from the start

### For Existing Databases
⚠️ **If you have an existing database that already ran these migrations:**
- The deleted migrations have already been applied
- The base table migrations will fail if columns already exist
- You may need to:
  1. Check which migrations have already run
  2. Either skip the updated base migrations or
  3. Add conditional checks in base migrations

### Recommended Approach for Existing DBs

If you have an existing database, you can:
1. Mark the deleted migrations as run in `migrations` table
2. Or add conditional checks in base migrations:
   ```php
   if (!Schema::hasColumn('table_name', 'column_name')) {
       $table->string('column_name')->nullable();
   }
   ```

## Next Steps

1. ✅ Test migrations on a fresh database
2. ⚠️ Verify existing databases don't have conflicts
3. ✅ Update any documentation referencing deleted migrations
4. ✅ Consider adding conditional checks if needed for existing DBs

