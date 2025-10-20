<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tbl_sales_agent', function (Blueprint $table) {
            $table->id();
            $table->string('agent_id', 10);
            $table->string('sales_agent_f_name', 100);
            $table->string('sales_agent_l_name', 100);
            $table->string('username', 100)->nullable();
            $table->integer('user_status_id')->nullable();
            $table->integer('user_group_id')->nullable();
            $table->integer('user_level_id')->nullable();
            $table->integer('company_id')->nullable();
            $table->date('registration_date')->nullable();
            $table->timestamps();
        });

        DB::table('tbl_sales_agent')->insert([
            ['id' => 1, 'agent_id' => 'AGT-001', 'sales_agent_f_name' => 'Alex', 'sales_agent_l_name' => 'Alcantara', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 2, 'agent_id' => 'AGT-002', 'sales_agent_f_name' => 'Alvin', 'sales_agent_l_name' => 'Abejuela', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 3, 'agent_id' => 'AGT-003', 'sales_agent_f_name' => 'Arnel', 'sales_agent_l_name' => 'Tañedo', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 4, 'agent_id' => 'AGT-004', 'sales_agent_f_name' => 'Elyssa', 'sales_agent_l_name' => 'Guevarra', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 5, 'agent_id' => 'AGT-005', 'sales_agent_f_name' => 'Henry', 'sales_agent_l_name' => 'Gualberto', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 6, 'agent_id' => 'AGT-006', 'sales_agent_f_name' => 'Jean Rose', 'sales_agent_l_name' => 'Perez', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 7, 'agent_id' => 'AGT-007', 'sales_agent_f_name' => 'Jessa', 'sales_agent_l_name' => 'Martin', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 8, 'agent_id' => 'AGT-008', 'sales_agent_f_name' => 'Jhayrold', 'sales_agent_l_name' => 'Tuico', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 9, 'agent_id' => 'AGT-009', 'sales_agent_f_name' => 'Johanna', 'sales_agent_l_name' => 'Tirol', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 10, 'agent_id' => 'AGT-010', 'sales_agent_f_name' => 'Josine', 'sales_agent_l_name' => 'Vergel De Dios', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 11, 'agent_id' => 'AGT-011', 'sales_agent_f_name' => 'Jumar', 'sales_agent_l_name' => 'Compidio', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 12, 'agent_id' => 'AGT-012', 'sales_agent_f_name' => 'Kim Elizabeth', 'sales_agent_l_name' => 'De Jesus', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 13, 'agent_id' => 'AGT-013', 'sales_agent_f_name' => 'Leeh', 'sales_agent_l_name' => 'Alonzo', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 14, 'agent_id' => 'AGT-014', 'sales_agent_f_name' => 'Leony', 'sales_agent_l_name' => 'Ortiona', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 15, 'agent_id' => 'AGT-015', 'sales_agent_f_name' => 'Mark', 'sales_agent_l_name' => 'Serrano', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 16, 'agent_id' => 'AGT-016', 'sales_agent_f_name' => 'Mary Annalyn', 'sales_agent_l_name' => 'Gamboa', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 17, 'agent_id' => 'AGT-017', 'sales_agent_f_name' => 'Myndonn', 'sales_agent_l_name' => 'Manganti', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 18, 'agent_id' => 'AGT-018', 'sales_agent_f_name' => 'Pamela', 'sales_agent_l_name' => 'Bulat-ag', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 19, 'agent_id' => 'AGT-019', 'sales_agent_f_name' => 'Phoebe Kates', 'sales_agent_l_name' => 'Jamito', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 20, 'agent_id' => 'AGT-020', 'sales_agent_f_name' => 'Robert', 'sales_agent_l_name' => 'Abasolo', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 21, 'agent_id' => 'AGT-021', 'sales_agent_f_name' => 'Ronald', 'sales_agent_l_name' => 'Timbol', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
            ['id' => 22, 'agent_id' => 'AGT-022', 'sales_agent_f_name' => 'Zaldy', 'sales_agent_l_name' => 'Balidio', 'username' => null, 'user_status_id' => null, 'user_group_id' => null, 'user_level_id' => null, 'company_id' => null, 'registration_date' => null, 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_sales_agent');
    }
};


