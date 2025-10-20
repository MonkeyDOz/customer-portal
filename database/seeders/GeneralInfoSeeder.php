<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\GeneralInfo;

class GeneralInfoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        GeneralInfo::factory(50)->create();
    }
}