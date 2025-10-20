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
        Schema::create('tbl_sales_group', function (Blueprint $table) {
            $table->id();
            $table->string('sales_office_parent_code', 10);
            $table->string('sales_group_name', 255);
            $table->string('sales_group_code', 10);
            $table->timestamps();
        });

        DB::table('tbl_sales_group')->insert([
            ['id' => 1, 'sales_office_parent_code' => '0002', 'sales_group_name' => 'LAS PIÑAS', 'sales_group_code' => '002', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 2, 'sales_office_parent_code' => '0002', 'sales_group_name' => 'MAKATI', 'sales_group_code' => '003', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 3, 'sales_office_parent_code' => '0002', 'sales_group_name' => 'MANDALUYONG', 'sales_group_code' => '004', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 4, 'sales_office_parent_code' => '0002', 'sales_group_name' => 'MUNTINLUPA', 'sales_group_code' => '005', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 5, 'sales_office_parent_code' => '0002', 'sales_group_name' => 'PARAÑAQUE', 'sales_group_code' => '006', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 6, 'sales_office_parent_code' => '0002', 'sales_group_name' => 'PASAY', 'sales_group_code' => '007', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 7, 'sales_office_parent_code' => '0002', 'sales_group_name' => 'SAN JUAN', 'sales_group_code' => '008', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 8, 'sales_office_parent_code' => '0002', 'sales_group_name' => 'TAGUIG', 'sales_group_code' => '009', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 9, 'sales_office_parent_code' => '0003', 'sales_group_name' => 'CALOOCAN', 'sales_group_code' => '010', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 10, 'sales_office_parent_code' => '0003', 'sales_group_name' => 'MALABON', 'sales_group_code' => '011', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 11, 'sales_office_parent_code' => '0003', 'sales_group_name' => 'MANILA', 'sales_group_code' => '012', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 12, 'sales_office_parent_code' => '0003', 'sales_group_name' => 'MARIKINA', 'sales_group_code' => '013', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 13, 'sales_office_parent_code' => '0003', 'sales_group_name' => 'NAVOTAS', 'sales_group_code' => '014', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 14, 'sales_office_parent_code' => '0003', 'sales_group_name' => 'PASIG', 'sales_group_code' => '015', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 15, 'sales_office_parent_code' => '0003', 'sales_group_name' => 'PATEROS', 'sales_group_code' => '016', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 16, 'sales_office_parent_code' => '0003', 'sales_group_name' => 'QUEZON CITY', 'sales_group_code' => '017', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 17, 'sales_office_parent_code' => '0003', 'sales_group_name' => 'VALENZUELA', 'sales_group_code' => '018', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 18, 'sales_office_parent_code' => '0003', 'sales_group_name' => 'ANTIPOLO', 'sales_group_code' => '019', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 19, 'sales_office_parent_code' => '0003', 'sales_group_name' => 'RIZAL', 'sales_group_code' => '044', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 20, 'sales_office_parent_code' => '0004', 'sales_group_name' => 'BATANGAS', 'sales_group_code' => '020', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 21, 'sales_office_parent_code' => '0004', 'sales_group_name' => 'LAGUNA', 'sales_group_code' => '022', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 22, 'sales_office_parent_code' => '0004', 'sales_group_name' => 'QUEZON', 'sales_group_code' => '023', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 23, 'sales_office_parent_code' => '0004', 'sales_group_name' => 'BICOL', 'sales_group_code' => '024', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 24, 'sales_office_parent_code' => '0004', 'sales_group_name' => 'CAVITE', 'sales_group_code' => '025', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 25, 'sales_office_parent_code' => '0004', 'sales_group_name' => 'MINDORO', 'sales_group_code' => '052', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 26, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'BAGUIO', 'sales_group_code' => '026', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 27, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'BULACAN', 'sales_group_code' => '027', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 28, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'ILOCOS', 'sales_group_code' => '028', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 29, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'LA UNION', 'sales_group_code' => '029', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 30, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'NUEVA ECIJA', 'sales_group_code' => '030', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 31, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'PAMPANGA', 'sales_group_code' => '031', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 32, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'PANGASINAN', 'sales_group_code' => '032', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 33, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'TARLAC', 'sales_group_code' => '033', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 34, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'ZAMBALES', 'sales_group_code' => '034', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 35, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'BATAAN', 'sales_group_code' => '046', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 36, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'CAGAYAN VALLEY', 'sales_group_code' => '050', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 37, 'sales_office_parent_code' => '0005', 'sales_group_name' => 'AURORA', 'sales_group_code' => '057', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 38, 'sales_office_parent_code' => '0006', 'sales_group_name' => 'CEBU', 'sales_group_code' => '035', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 39, 'sales_office_parent_code' => '0006', 'sales_group_name' => 'BOHOL', 'sales_group_code' => '036', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 40, 'sales_office_parent_code' => '0006', 'sales_group_name' => 'PALAWAN', 'sales_group_code' => '037', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 41, 'sales_office_parent_code' => '0006', 'sales_group_name' => 'BORACAY', 'sales_group_code' => '038', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 42, 'sales_office_parent_code' => '0006', 'sales_group_name' => 'DUMAGUETE', 'sales_group_code' => '039', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 43, 'sales_office_parent_code' => '0006', 'sales_group_name' => 'AKLAN', 'sales_group_code' => '045', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 44, 'sales_office_parent_code' => '0006', 'sales_group_name' => 'TACLOBAN', 'sales_group_code' => '047', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 45, 'sales_office_parent_code' => '0006', 'sales_group_name' => 'BACOLOD', 'sales_group_code' => '048', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 46, 'sales_office_parent_code' => '0006', 'sales_group_name' => 'ILOILO', 'sales_group_code' => '051', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 47, 'sales_office_parent_code' => '0006', 'sales_group_name' => 'CAPIZ', 'sales_group_code' => '053', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 48, 'sales_office_parent_code' => '0006', 'sales_group_name' => 'NEGROS OCCIDENTAL', 'sales_group_code' => '058', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 49, 'sales_office_parent_code' => '0007', 'sales_group_name' => 'CDO', 'sales_group_code' => '040', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 50, 'sales_office_parent_code' => '0007', 'sales_group_name' => 'DAVAO', 'sales_group_code' => '041', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 51, 'sales_office_parent_code' => '0007', 'sales_group_name' => 'GENERAL SANTOS', 'sales_group_code' => '042', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 52, 'sales_office_parent_code' => '0007', 'sales_group_name' => 'ZAMBOANGA', 'sales_group_code' => '043', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 53, 'sales_office_parent_code' => '0007', 'sales_group_name' => 'CARAGA', 'sales_group_code' => '049', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 54, 'sales_office_parent_code' => '0007', 'sales_group_name' => 'MISAMIS ORIENTAL', 'sales_group_code' => '054', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 55, 'sales_office_parent_code' => '0007', 'sales_group_name' => 'CARAGA', 'sales_group_code' => '055', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 56, 'sales_office_parent_code' => '0007', 'sales_group_name' => 'COTABATO', 'sales_group_code' => '056', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 57, 'sales_office_parent_code' => '0007', 'sales_group_name' => 'LANAO DEL NORTE', 'sales_group_code' => '059', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_sales_group');
    }
};


