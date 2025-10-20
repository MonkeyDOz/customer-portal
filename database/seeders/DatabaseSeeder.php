<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Seed modules first, then permissions, then role permissions, then user roles
        $this->call([
            ModuleSeeder::class,
            PagePermissionSeeder::class,
            SysRolePermissionSeeder::class,
            UserRoleSeeder::class,
            GeneralInfoSeeder::class,
        ]);
    }
}
