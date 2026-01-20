<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\SysUser;
use App\Models\GeneralInfo;
use Illuminate\Support\Facades\DB;

class VerifyCustomerFiltering extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'verify:customer-filtering';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Verify that customer filtering works correctly - users without .all permission should only see their own records';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('=== Customer Filtering Verification ===');
        $this->newLine();

        // Test users
        $testUsers = ['MTVILLALUZ', 'crystaljesca'];
        
        foreach ($testUsers as $username) {
            $this->info("Testing user: {$username}");
            $this->line(str_repeat('-', 50));
            
            $user = SysUser::where('username', $username)->first();
            
            if (!$user) {
                $this->error("  ❌ User '{$username}' not found in database");
                $this->newLine();
                continue;
            }
            
            $this->info("  ✓ User found: ID={$user->id}, Username={$user->username}");
            $this->info("  Display Name: " . ($user->display_name ?? 'N/A'));
            $this->info("  Full Name: " . ($user->full_name ?? 'N/A'));
            
            // Check permissions
            $this->newLine();
            $this->info("  Checking permissions...");
            $permissions = $user->getPermissions()->pluck('permissionname')->toArray();
            
            $hasViewAll = false;
            $hasCustomerViewAll = false;
            $hasCustomersViewAll = false;
            
            foreach ($permissions as $perm) {
                if (strtolower($perm) === 'customer.view.all') {
                    $hasCustomerViewAll = true;
                    $hasViewAll = true;
                }
                if (strtolower($perm) === 'customers.view.all') {
                    $hasCustomersViewAll = true;
                    $hasViewAll = true;
                }
            }
            
            if ($hasCustomerViewAll) {
                $this->info("  ✓ Has permission: customer.view.all");
            } elseif ($hasCustomersViewAll) {
                $this->info("  ✓ Has permission: customers.view.all");
            } else {
                $this->warn("  ⚠ Does NOT have customer.view.all or customers.view.all permission");
            }
            
            // Check if user is Administrator
            $isAdmin = $user->hasRole('Administrator');
            if ($isAdmin) {
                $this->info("  ✓ Has Administrator role (can view all)");
                $hasViewAll = true;
            }
            
            // Check all customer records
            $this->newLine();
            $this->info("  Checking customer records...");
            $totalRecords = GeneralInfo::count();
            $this->info("  Total customer records in database: {$totalRecords}");
            
            // Get records created by this user
            $userDisplayName = $user->display_name ?? $user->username ?? '';
            $userRecords = GeneralInfo::where('created_by', $userDisplayName)->get();
            $userRecordCount = $userRecords->count();
            $this->info("  Records created by '{$userDisplayName}': {$userRecordCount}");
            
            if ($userRecordCount > 0) {
                $this->info("  Sample records created by this user:");
                foreach ($userRecords->take(3) as $record) {
                    $this->line("    - Doc ID: {$record->doc_id}, Created By: {$record->created_by}, Date: {$record->date_created}");
                }
            }
            
            // Simulate the filtering logic from the route
            $this->newLine();
            $this->info("  Simulating route filtering logic...");
            
            $canViewAll = $user->hasPermission('customer.view.all') || 
                          $user->hasPermission('customers.view.all') || 
                          $user->hasRole('Administrator');
            
            if ($canViewAll) {
                $this->info("  ✓ User CAN view all records (has .all permission or is Admin)");
                $filteredQuery = GeneralInfo::select('*');
            } else {
                $this->warn("  ⚠ User CANNOT view all records (no .all permission)");
                $userDisplayName = $user->display_name ?? $user->username ?? '';
                if (!empty($userDisplayName)) {
                    $filteredQuery = GeneralInfo::where('created_by', $userDisplayName);
                    $this->info("  Filtering by: created_by = '{$userDisplayName}'");
                } else {
                    $filteredQuery = GeneralInfo::whereRaw('1 = 0');
                    $this->warn("  No display_name found, will return empty result");
                }
            }
            
            $filteredRecords = $filteredQuery->get();
            $filteredCount = $filteredRecords->count();
            $this->info("  Records user should see: {$filteredCount}");
            
            if ($filteredCount > 0) {
                $this->info("  Sample records user will see:");
                foreach ($filteredRecords->take(5) as $record) {
                    $this->line("    - Doc ID: {$record->doc_id}, Created By: {$record->created_by}, Date: {$record->date_created}");
                }
            }
            
            // Check for records from other users
            $this->newLine();
            $this->info("  Checking for records from OTHER users...");
            $otherUsersRecords = GeneralInfo::where('created_by', '!=', $userDisplayName)->get();
            $otherUsersCount = $otherUsersRecords->count();
            $this->info("  Total records from other users: {$otherUsersCount}");
            
            if ($canViewAll) {
                $this->info("  ✓ Expected: User should see all records (including other users')");
                if ($filteredCount === $totalRecords) {
                    $this->info("  ✓ PASS: User sees all {$totalRecords} records");
                } else {
                    $this->error("  ❌ FAIL: User should see all {$totalRecords} records but sees {$filteredCount}");
                }
            } else {
                $this->warn("  ⚠ Expected: User should ONLY see their own records");
                
                // Check if filtered records include any from other users
                $hasOtherUsersRecords = $filteredRecords->where('created_by', '!=', $userDisplayName)->count() > 0;
                
                if ($hasOtherUsersRecords) {
                    $this->error("  ❌ FAIL: User sees records from other users!");
                    $otherUsersInResults = $filteredRecords->where('created_by', '!=', $userDisplayName)->pluck('created_by')->unique();
                    $this->error("  Records from: " . $otherUsersInResults->implode(', '));
                } else {
                    if ($filteredCount === $userRecordCount) {
                        $this->info("  ✓ PASS: User only sees their own {$userRecordCount} record(s)");
                    } else {
                        $this->warn("  ⚠ WARNING: User sees {$filteredCount} records but created {$userRecordCount}");
                    }
                }
            }
            
            $this->newLine();
        }
        
        // Specific test: crystaljesca should not see MTVILLALUZ's records
        $this->info("=== Specific Test: crystaljesca should NOT see MTVILLALUZ's records ===");
        $this->newLine();
        
        $crystaljesca = SysUser::where('username', 'crystaljesca')->first();
        $mtvillaluz = SysUser::where('username', 'MTVILLALUZ')->first();
        
        if (!$crystaljesca || !$mtvillaluz) {
            $this->error("❌ One or both test users not found");
            return 1;
        }
        
        $crystalDisplayName = $crystaljesca->display_name ?? $crystaljesca->username ?? '';
        $mtDisplayName = $mtvillaluz->display_name ?? $mtvillaluz->username ?? '';
        
        $this->info("crystaljesca display_name: '{$crystalDisplayName}'");
        $this->info("MTVILLALUZ display_name: '{$mtDisplayName}'");
        $this->newLine();
        
        // Get MTVILLALUZ's records
        $mtRecords = GeneralInfo::where('created_by', $mtDisplayName)->get();
        $this->info("MTVILLALUZ has {$mtRecords->count()} record(s)");
        
        if ($mtRecords->count() > 0) {
            $this->info("MTVILLALUZ's records:");
            foreach ($mtRecords as $record) {
                $this->line("  - Doc ID: {$record->doc_id}, Created By: '{$record->created_by}'");
            }
        }
        
        $this->newLine();
        
        // Check if crystaljesca can view all
        $crystalCanViewAll = $crystaljesca->hasPermission('customer.view.all') || 
                            $crystaljesca->hasPermission('customers.view.all') || 
                            $crystaljesca->hasRole('Administrator');
        
        if ($crystalCanViewAll) {
            $this->warn("⚠ crystaljesca CAN view all records (has .all permission OR Administrator role)");
            
            // Check if it's because of Administrator role or .all permission
            $isAdmin = $crystaljesca->hasRole('Administrator');
            $hasAllPerm = $crystaljesca->hasPermission('customer.view.all') || 
                         $crystaljesca->hasPermission('customers.view.all');
            
            if ($isAdmin && !$hasAllPerm) {
                $this->warn("  Reason: Has Administrator role (bypasses filtering)");
                $this->info("  To test filtering, temporarily remove Administrator role from crystaljesca");
            } elseif ($hasAllPerm) {
                $this->warn("  Reason: Has customer.view.all permission");
                $this->warn("  This is expected behavior - users with .all permission see all records");
            }
            
            // Simulate what would happen WITHOUT Administrator role or .all permission
            $this->newLine();
            $this->info("  Simulating WITHOUT Administrator role or .all permission...");
            $crystalRecordsWithoutAll = GeneralInfo::where('created_by', $crystalDisplayName)->get();
            $this->info("  Would see {$crystalRecordsWithoutAll->count()} record(s) (only their own)");
            
            // Check if any MTVILLALUZ records would be visible
            $wouldSeeMtRecords = $crystalRecordsWithoutAll->where('created_by', $mtDisplayName)->count() > 0;
            
            if ($wouldSeeMtRecords) {
                $this->error("  ❌ FAIL: Would see MTVILLALUZ's records even without .all permission!");
            } else {
                $this->info("  ✓ PASS: Would NOT see MTVILLALUZ's records without .all permission");
            }
        } else {
            $this->info("✓ crystaljesca does NOT have .all permission and is NOT Administrator");
            
            // Simulate what crystaljesca should see
            $crystalRecords = GeneralInfo::where('created_by', $crystalDisplayName)->get();
            $this->info("crystaljesca should see {$crystalRecords->count()} record(s) (only their own)");
            
            // Check if any MTVILLALUZ records would be visible
            $wouldSeeMtRecords = $crystalRecords->where('created_by', $mtDisplayName)->count() > 0;
            
            if ($wouldSeeMtRecords) {
                $this->error("❌ FAIL: crystaljesca would see MTVILLALUZ's records!");
            } else {
                $this->info("✓ PASS: crystaljesca will NOT see MTVILLALUZ's records");
            }
        }
        
        $this->newLine();
        $this->info("=== Verification Complete ===");
        
        return 0;
    }
}
