<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Permission;

class DeleteUnwantedPermissions extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'permissions:delete-unwanted';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Delete unwanted permissions (disbursement, management permissions)';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $unwantedPermissions = [
            // Disbursement permissions
            'disbursement.view',
            'disbursement.create',
            'disbursement.edit',
            // Management permissions
            'role-management-view',
            'role-management-create',
            'role-management-edit',
            'role-management-delete',
            'permission-management-view',
            'permission-management-create',
            'permission-management-edit',
            'permission-management-delete',
            'user-management-view',
            'user-management-create',
            'user-management-edit',
            'user-management-delete',
            'user-role-view',
            'user-role-create',
            'user-role-edit',
            'user-role-delete',
        ];

        $deleted = Permission::whereIn('permissionname', $unwantedPermissions)->delete();

        $this->info("Deleted {$deleted} unwanted permissions.");

        return Command::SUCCESS;
    }
}
