<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class UserRoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Assigns role ID 1 to specific users (1, 85, 86) in sys_userroletb
     */
    public function run(): void
    {
        // Clear existing user roles first
        DB::table('sys_userroletb')->truncate();
        
        // Define users who should have role ID 1
        $userIds = [1, 85, 86];
        
        // Prepare data for bulk insert
        $userRoleData = [];
        
        foreach ($userIds as $userId) {
            $userRoleData[] = [
                'userid' => $userId,
                'roleid' => 1,
                'datecreated' => now(),
                'createdby_userid' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        
        // Insert all user-role relationships
        if (!empty($userRoleData)) {
            DB::table('sys_userroletb')->insert($userRoleData);
            
            $this->command->info('Successfully assigned role ID 1 to users: ' . implode(', ', $userIds));
        } else {
            $this->command->warn('No user roles to assign');
        }
    }
}
