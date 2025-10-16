<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Check if an index exists on a table
     */
    private function indexExists(string $table, string $indexName): bool
    {
        $indexes = Schema::getConnection()->getDoctrineSchemaManager()->listTableIndexes($table);
        return array_key_exists($indexName, $indexes);
    }

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Add indexes for sys_userroletb table
        Schema::table('sys_userroletb', function (Blueprint $table) {
            // Composite index for user-role lookups (only if it doesn't exist)
            if (!$this->indexExists('sys_userroletb', 'idx_user_role')) {
                $table->index(['userid', 'roleid'], 'idx_user_role');
            }
            // Index for role-based user queries (only if it doesn't exist)
            if (!$this->indexExists('sys_userroletb', 'idx_roleid')) {
                $table->index('roleid', 'idx_roleid');
            }
            // Index for user-based role queries (only if it doesn't exist)
            if (!$this->indexExists('sys_userroletb', 'idx_userid')) {
                $table->index('userid', 'idx_userid');
            }
        });

        // Add indexes for sys_rolepermissiontb table
        Schema::table('sys_rolepermissiontb', function (Blueprint $table) {
            // Composite index for role-permission lookups (only if it doesn't exist)
            if (!$this->indexExists('sys_rolepermissiontb', 'idx_role_permission')) {
                $table->index(['roleid', 'permissionid'], 'idx_role_permission');
            }
            // Index for permission-based role queries (only if it doesn't exist)
            if (!$this->indexExists('sys_rolepermissiontb', 'idx_permissionid')) {
                $table->index('permissionid', 'idx_permissionid');
            }
            // Index for role-based permission queries (only if it doesn't exist)
            if (!$this->indexExists('sys_rolepermissiontb', 'idx_roleid')) {
                $table->index('roleid', 'idx_roleid');
            }
        });

        // Add indexes for sys_usertb table
        Schema::table('sys_usertb', function (Blueprint $table) {
            // Index for company-based user queries (only if it doesn't exist)
            if (!$this->indexExists('sys_usertb', 'idx_companyid')) {
                $table->index('companyid', 'idx_companyid');
            }
            // Index for user level queries (only if it doesn't exist)
            if (!$this->indexExists('sys_usertb', 'idx_user_levelid')) {
                $table->index('user_levelid', 'idx_user_levelid');
            }
            // Index for user group queries (only if it doesn't exist)
            if (!$this->indexExists('sys_usertb', 'idx_user_groupid')) {
                $table->index('user_groupid', 'idx_user_groupid');
            }
            // Index for status queries (only if it doesn't exist)
            if (!$this->indexExists('sys_usertb', 'idx_statid')) {
                $table->index('statid', 'idx_statid');
            }
        });

        // Add indexes for sys_rolestb table
        Schema::table('sys_rolestb', function (Blueprint $table) {
            // Index for status queries (only if it doesn't exist)
            if (!$this->indexExists('sys_rolestb', 'idx_statid')) {
                $table->index('statid', 'idx_statid');
            }
            // Index for role name lookups (only if it doesn't exist)
            if (!$this->indexExists('sys_rolestb', 'idx_rolename')) {
                $table->index('rolename', 'idx_rolename');
            }
        });

        // Add indexes for sys_permissiontb table
        Schema::table('sys_permissiontb', function (Blueprint $table) {
            // Index for module-based permission queries (only if it doesn't exist)
            if (!$this->indexExists('sys_permissiontb', 'idx_moduleid')) {
                $table->index('moduleid', 'idx_moduleid');
            }
            // Index for status queries (only if it doesn't exist)
            if (!$this->indexExists('sys_permissiontb', 'idx_statid')) {
                $table->index('statid', 'idx_statid');
            }
            // Index for permission name lookups (only if it doesn't exist)
            if (!$this->indexExists('sys_permissiontb', 'idx_permissionname')) {
                $table->index('permissionname', 'idx_permissionname');
            }
        });

        // Add indexes for sys_moduletb table
        Schema::table('sys_moduletb', function (Blueprint $table) {
            // Index for status queries (only if it doesn't exist)
            if (!$this->indexExists('sys_moduletb', 'idx_statid')) {
                $table->index('statid', 'idx_statid');
            }
            // Index for module category queries (only if it doesn't exist)
            if (!$this->indexExists('sys_moduletb', 'idx_modulecategoryid')) {
                $table->index('modulecategoryid', 'idx_modulecategoryid');
            }
            // Index for module order queries (only if it doesn't exist)
            if (!$this->indexExists('sys_moduletb', 'idx_moduleorderno')) {
                $table->index('moduleorderno', 'idx_moduleorderno');
            }
            // Composite index for active modules by category and order (only if it doesn't exist)
            if (!$this->indexExists('sys_moduletb', 'idx_active_modules')) {
                $table->index(['statid', 'modulecategoryid', 'moduleorderno'], 'idx_active_modules');
            }
        });

        // Add indexes for sys_modulecategorytb table
        Schema::table('sys_modulecategorytb', function (Blueprint $table) {
            // Index for status queries (only if it doesn't exist)
            if (!$this->indexExists('sys_modulecategorytb', 'idx_statid')) {
                $table->index('statid', 'idx_statid');
            }
        });

        // Add indexes for sys_clienttb table
        Schema::table('sys_clienttb', function (Blueprint $table) {
            // Index for client name queries (only if it doesn't exist)
            if (!$this->indexExists('sys_clienttb', 'idx_clientname')) {
                $table->index('clientname', 'idx_clientname');
            }
            // Index for status queries (only if it doesn't exist)
            if (!$this->indexExists('sys_clienttb', 'idx_statid')) {
                $table->index('statid', 'idx_statid');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Drop indexes for sys_userroletb table
        Schema::table('sys_userroletb', function (Blueprint $table) {
            $table->dropIndex('idx_user_role');
            $table->dropIndex('idx_roleid');
            $table->dropIndex('idx_userid');
        });

        // Drop indexes for sys_rolepermissiontb table
        Schema::table('sys_rolepermissiontb', function (Blueprint $table) {
            $table->dropIndex('idx_role_permission');
            $table->dropIndex('idx_permissionid');
            $table->dropIndex('idx_roleid');
        });

        // Drop indexes for sys_usertb table
        Schema::table('sys_usertb', function (Blueprint $table) {
            $table->dropIndex('idx_companyid');
            $table->dropIndex('idx_user_levelid');
            $table->dropIndex('idx_user_groupid');
            $table->dropIndex('idx_statid');
        });

        // Drop indexes for sys_rolestb table
        Schema::table('sys_rolestb', function (Blueprint $table) {
            $table->dropIndex('idx_statid');
            $table->dropIndex('idx_rolename');
        });

        // Drop indexes for sys_permissiontb table
        Schema::table('sys_permissiontb', function (Blueprint $table) {
            $table->dropIndex('idx_moduleid');
            $table->dropIndex('idx_statid');
            $table->dropIndex('idx_permissionname');
        });

        // Drop indexes for sys_moduletb table
        Schema::table('sys_moduletb', function (Blueprint $table) {
            $table->dropIndex('idx_statid');
            $table->dropIndex('idx_modulecategoryid');
            $table->dropIndex('idx_moduleorderno');
            $table->dropIndex('idx_active_modules');
        });

        // Drop indexes for sys_modulecategorytb table
        Schema::table('sys_modulecategorytb', function (Blueprint $table) {
            $table->dropIndex('idx_statid');
        });

        // Drop indexes for sys_clienttb table
        Schema::table('sys_clienttb', function (Blueprint $table) {
            $table->dropIndex('idx_clientname');
            $table->dropIndex('idx_statid');
        });
    }
};