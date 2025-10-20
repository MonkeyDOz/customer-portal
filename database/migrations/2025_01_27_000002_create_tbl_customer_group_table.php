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
        Schema::create('tbl_customer_group', function (Blueprint $table) {
            $table->id();
            $table->string('customer_group_name', 255);
            $table->string('customer_group_code', 10);
            $table->timestamps();
        });

        // Insert the initial data
        DB::table('tbl_customer_group')->insert([
            ['id' => 1, 'customer_group_name' => 'INDUSTRY', 'customer_group_code' => '01', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 2, 'customer_group_name' => 'RETAIL', 'customer_group_code' => '02', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 3, 'customer_group_name' => 'AIRLINES', 'customer_group_code' => '03', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 4, 'customer_group_name' => 'ALL DAY MARTS INC.', 'customer_group_code' => '04', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 5, 'customer_group_name' => 'ALL DAYS RETAIL CONC', 'customer_group_code' => '05', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 6, 'customer_group_name' => 'AYAGOLD RETAILERS IN', 'customer_group_code' => '06', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 7, 'customer_group_name' => 'BAKERY & BREAD SHOPS', 'customer_group_code' => '07', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 8, 'customer_group_name' => 'BAR AND RESTAURANT', 'customer_group_code' => '08', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 9, 'customer_group_name' => 'CANTEENS', 'customer_group_code' => '09', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 10, 'customer_group_name' => 'CATERING SERVICES', 'customer_group_code' => '10', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 11, 'customer_group_name' => 'COFFEE SHOPS', 'customer_group_code' => '11', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 12, 'customer_group_name' => 'COMMUNITY RESELLERS', 'customer_group_code' => '12', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 13, 'customer_group_name' => 'CONVENIENCE STORES', 'customer_group_code' => '13', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 14, 'customer_group_name' => 'DISTRIBUTOR', 'customer_group_code' => '14', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 15, 'customer_group_name' => 'E-COMMERCE', 'customer_group_code' => '15', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 16, 'customer_group_name' => 'EDNA\'S PASALUBONG CE', 'customer_group_code' => '16', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 17, 'customer_group_name' => 'EVENTS AND PARTIES', 'customer_group_code' => '17', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 18, 'customer_group_name' => 'FISHER RETAIL INC.', 'customer_group_code' => '18', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 19, 'customer_group_name' => 'GABRIELS MEATS AND P', 'customer_group_code' => '19', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 20, 'customer_group_name' => 'GASOLINE STATIONS', 'customer_group_code' => '20', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 21, 'customer_group_name' => 'GRAND UNION SUPERMAR', 'customer_group_code' => '21', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 22, 'customer_group_name' => 'GROCERY', 'customer_group_code' => '22', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 23, 'customer_group_name' => 'HOTELS', 'customer_group_code' => '23', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 24, 'customer_group_name' => 'K5 DISTRIBUTION', 'customer_group_code' => '24', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 25, 'customer_group_name' => 'KAREILA MANAGEMENT C', 'customer_group_code' => '25', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 26, 'customer_group_name' => 'LANDMARK SUPERMARKET', 'customer_group_code' => '26', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 27, 'customer_group_name' => 'MERRY MART GROCERY C', 'customer_group_code' => '27', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 28, 'customer_group_name' => 'METRO PACIFIC GROUP', 'customer_group_code' => '28', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 29, 'customer_group_name' => 'METRO RETAIL STORES', 'customer_group_code' => '29', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 30, 'customer_group_name' => 'MILK TEA SHOPS', 'customer_group_code' => '30', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 31, 'customer_group_name' => 'MINIMART', 'customer_group_code' => '31', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 32, 'customer_group_name' => 'NCCC SUPERMARKETS', 'customer_group_code' => '32', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 33, 'customer_group_name' => 'OTHER CUSTOMERS', 'customer_group_code' => '33', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 34, 'customer_group_name' => 'OTHER SUPERMARKETS', 'customer_group_code' => '34', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 35, 'customer_group_name' => 'PASALUBONG CENTERS', 'customer_group_code' => '35', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 36, 'customer_group_name' => 'PHARMACY', 'customer_group_code' => '36', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 37, 'customer_group_name' => 'POP-UP STORE', 'customer_group_code' => '37', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 38, 'customer_group_name' => 'PUREGOLD PRICE CLUB', 'customer_group_code' => '38', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 39, 'customer_group_name' => 'RALPHS WINE AND SPIR', 'customer_group_code' => '39', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 40, 'customer_group_name' => 'ROBINSONS GROUP', 'customer_group_code' => '40', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 41, 'customer_group_name' => 'ROYAL DUTY FREE', 'customer_group_code' => '41', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 42, 'customer_group_name' => 'SARI-SARI STORE', 'customer_group_code' => '42', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 43, 'customer_group_name' => 'SM GROUP', 'customer_group_code' => '43', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 44, 'customer_group_name' => 'SOUTHEAST ASIA RETAI', 'customer_group_code' => '44', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 45, 'customer_group_name' => 'SUBSCRIPTION SERVICE', 'customer_group_code' => '45', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 46, 'customer_group_name' => 'TENCAV CORP', 'customer_group_code' => '46', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 47, 'customer_group_name' => 'WALTERMART SUPERMARK', 'customer_group_code' => '47', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 48, 'customer_group_name' => 'CATV', 'customer_group_code' => '48', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 49, 'customer_group_name' => 'COMPLIMENTARIES', 'customer_group_code' => '49', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 50, 'customer_group_name' => 'EVER', 'customer_group_code' => '50', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 51, 'customer_group_name' => 'GAISANO', 'customer_group_code' => '51', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 52, 'customer_group_name' => 'LANDMARK', 'customer_group_code' => '52', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 53, 'customer_group_name' => 'LANDMARK GROUP', 'customer_group_code' => '53', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 54, 'customer_group_name' => 'LIQUOR SHOPS', 'customer_group_code' => '54', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 55, 'customer_group_name' => 'MEATSHOP', 'customer_group_code' => '55', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 56, 'customer_group_name' => 'MPIC GROUP', 'customer_group_code' => '56', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 57, 'customer_group_name' => 'NG CHAIN GROUP', 'customer_group_code' => '57', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 58, 'customer_group_name' => 'PHARMACY', 'customer_group_code' => '58', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 59, 'customer_group_name' => 'PIONEER CENTRE', 'customer_group_code' => '59', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 60, 'customer_group_name' => 'ROYAL DUTY FREE', 'customer_group_code' => '60', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 61, 'customer_group_name' => 'SM PRIME HOLDINGS IN', 'customer_group_code' => '61', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 62, 'customer_group_name' => 'VILLAGE DELIVERY', 'customer_group_code' => '62', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 63, 'customer_group_name' => 'WALTERMART', 'customer_group_code' => '63', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 64, 'customer_group_name' => 'PRIVATE COMPANY', 'customer_group_code' => '64', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 65, 'customer_group_name' => 'SCHOOLS', 'customer_group_code' => '65', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 66, 'customer_group_name' => 'LLAOLLAO PH', 'customer_group_code' => '66', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 67, 'customer_group_name' => 'DOMESTIC', 'customer_group_code' => 'A1', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 68, 'customer_group_name' => 'INTERCOMPANY', 'customer_group_code' => 'A2', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 69, 'customer_group_name' => 'FOREIGN', 'customer_group_code' => 'A3', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 70, 'customer_group_name' => 'EMPLOYEE', 'customer_group_code' => 'A4', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 71, 'customer_group_name' => 'SENIORS CITIZENS', 'customer_group_code' => 'H1', 'created_at' => now(), 'updated_at' => now()],
            ['id' => 72, 'customer_group_name' => 'PERSON W/ DISABILITY', 'customer_group_code' => 'H2', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_customer_group');
    }
};
