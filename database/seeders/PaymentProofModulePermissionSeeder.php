<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Module;
use App\Models\ModuleCategory;
use App\Models\Permission;
use App\Models\Role;

class PaymentProofModulePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = now();

        // Get or create Account Receivable category (where payment proof belongs)
        $category = ModuleCategory::firstOrCreate(
            ['modulecategory' => 'Account Receivable'],
            [
                'statid' => 1,
                'modulecategoryorderno' => 6,
                'datecreated' => $now,
                'createdby_userid' => 1,
                'modulecategorylogo' => '',
            ]
        );

        // Create Payment Proof module
        $module = Module::firstOrCreate(
            ['modulename' => 'Payment Proof'],
            [
                'modulecategoryid' => $category->id,
                'statid' => 1,
                'modulepath' => '/payment-proof',
                'moduleorderno' => 20,
                'datecreated' => $now,
                'createdby_userid' => 1,
                'modulepath_index' => 'payment-proof/',
                'modulepath_module' => 'payment-proof/',
                'secondlevel' => 0,
                'firstlevel' => 0,
                'usergroupmasterid' => 0,
            ]
        );

        // Update if module already exists
        if (!$module->wasRecentlyCreated) {
            $module->update([
                'modulecategoryid' => $category->id,
                'statid' => 1,
                'modulepath' => '/payment-proof',
                'moduleorderno' => 20,
                'modulepath_index' => 'payment-proof/',
                'modulepath_module' => 'payment-proof/',
            ]);
        }

        $this->command->info("Payment Proof module created/updated: ID {$module->id}");

        // Create standard permissions for Payment Proof module
        $standardPermissions = [
            [
                'permissionname' => 'Payment Proof - View',
                'permissiondescription' => 'View Payment Proof uploads and reports',
                'moduleid' => $module->id,
            ],
            [
                'permissionname' => 'Payment Proof - Create',
                'permissiondescription' => 'Upload Payment Proof files',
                'moduleid' => $module->id,
            ],
            [
                'permissionname' => 'Payment Proof - Edit',
                'permissiondescription' => 'Edit Payment Proof mappings and recalculate statuses',
                'moduleid' => $module->id,
            ],
            [
                'permissionname' => 'Payment Proof - Delete',
                'permissiondescription' => 'Delete Payment Proof files',
                'moduleid' => $module->id,
            ],
        ];

        // Create shorthand permissions (for route middleware)
        $shorthandPermissions = [
            [
                'permissionname' => 'payment-proof.view',
                'permissiondescription' => 'Payment Proof view shorthand',
                'moduleid' => null,
            ],
            [
                'permissionname' => 'payment-proof.create',
                'permissiondescription' => 'Payment Proof create shorthand',
                'moduleid' => null,
            ],
            [
                'permissionname' => 'payment-proof.edit',
                'permissiondescription' => 'Payment Proof edit shorthand',
                'moduleid' => null,
            ],
            [
                'permissionname' => 'payment-proof.delete',
                'permissiondescription' => 'Payment Proof delete shorthand',
                'moduleid' => null,
            ],
        ];

        $allPermissions = array_merge($standardPermissions, $shorthandPermissions);
        $createdPermissionIds = [];

        foreach ($allPermissions as $permData) {
            $permission = Permission::firstOrCreate(
                ['permissionname' => $permData['permissionname']],
                array_merge($permData, [
                    'statid' => 1,
                    'datecreated' => $now,
                    'createdby_userid' => 1,
                ])
            );

            // Update if permission already exists
            if (!$permission->wasRecentlyCreated) {
                $permission->update([
                    'permissiondescription' => $permData['permissiondescription'],
                    'moduleid' => $permData['moduleid'],
                    'statid' => 1,
                ]);
            }

            $createdPermissionIds[] = $permission->id;
            $this->command->info("Permission created/updated: {$permission->permissionname}");
        }

        // Attach all permissions to Administrator role
        $adminRole = Role::where('rolename', 'Administrator')->first();
        
        if ($adminRole) {
            $attach = [];
            foreach ($createdPermissionIds as $pid) {
                $attach[$pid] = [
                    'datecreated' => $now,
                    'createdby_userid' => 1,
                ];
            }
            if (!empty($attach)) {
                $adminRole->permissions()->syncWithoutDetaching($attach);
                $this->command->info("Attached " . count($attach) . " permissions to Administrator role");
            }
        } else {
            $this->command->warn("Administrator role not found. Permissions created but not attached to any role.");
        }

        $this->command->info("Payment Proof module and permissions seeding completed!");
        $this->command->info("Module ID: {$module->id}");
        $this->command->info("Permissions created: " . count($createdPermissionIds));
    }
}
