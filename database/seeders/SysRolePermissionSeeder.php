<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SysRolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Assigns all permission IDs from sys_permissiontb to role ID 1 in sys_rolestb
     */
    public function run(): void
    {
        // Get all permission IDs from sys_permissiontb
        $permissionIds = DB::table('sys_permissiontb')->pluck('id');
        
        // Prepare data for bulk insert
        $rolePermissionData = [];
        
        foreach ($permissionIds as $permissionId) {
            $rolePermissionData[] = [
                'roleid' => 1,
                'permissionid' => $permissionId,
                'datecreated' => now(),
                'createdby_userid' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        
        // Insert all role-permission relationships
        if (!empty($rolePermissionData)) {
            // Use insertOrIgnore to avoid duplicate key errors
            DB::table('sys_rolepermissiontb')->insertOrIgnore($rolePermissionData);
            
            $this->command->info('Successfully assigned ' . count($rolePermissionData) . ' permissions to role ID 1');
        } else {
            $this->command->warn('No permissions found in sys_permissiontb table');
        }
    }
}
