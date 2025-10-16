<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Database\Seeders\ModuleSeeder;
use Database\Seeders\PagePermissionSeeder;

class SeedModulesAndPermissions extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'seed:modules-permissions {--fresh : Run with fresh database}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Seed modules and permissions in the correct order';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Starting module and permission seeding...');

        if ($this->option('fresh')) {
            $this->info('Running with fresh database...');
            $this->call('migrate:fresh');
        }

        // Step 1: Seed modules first
        $this->info('Step 1: Seeding modules...');
        $this->call('db:seed', ['--class' => ModuleSeeder::class]);

        // Step 2: Seed permissions based on existing modules
        $this->info('Step 2: Seeding permissions for existing modules...');
        $this->call('db:seed', ['--class' => PagePermissionSeeder::class]);

        $this->info('Module and permission seeding completed successfully!');
        
        // Show summary
        $this->showSummary();
    }

    private function showSummary()
    {
        $moduleCount = \App\Models\Module::count();
        $permissionCount = \App\Models\Permission::count();
        $categoryCount = \App\Models\ModuleCategory::count();

        $this->info("\n=== Seeding Summary ===");
        $this->info("Module Categories: {$categoryCount}");
        $this->info("Modules: {$moduleCount}");
        $this->info("Permissions: {$permissionCount}");
        $this->info("=======================\n");
    }
}