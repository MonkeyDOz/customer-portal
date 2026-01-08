<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Material;
use Illuminate\Support\Facades\DB;

class MaterialsTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $materials = [
            [
                'material_code' => '10000000207',
                'material_name' => 'HOKEY POKEY 440ML X 1, PINT',
                'type' => null,
                'company' => 'B101',
                'price' => 45.50,
            ],
            [
                'material_code' => '10000000217',
                'material_name' => 'CARMENS BEST IC SMORESTHEMERRIER440ML',
                'type' => null,
                'company' => 'B100',
                'price' => 38.75,
            ],
            [
                'material_code' => '10000000227',
                'material_name' => 'HOLLYS FRESH WHOLE MILK 1L',
                'type' => null,
                'company' => 'B101',
                'price' => 52.25,
            ],
            [
                'material_code' => '10000000457',
                'material_name' => 'CARMENS BEST KESONG PUTI 200G',
                'type' => null,
                'company' => 'B101',
                'price' => 125.00,
            ],
            [
                'material_code' => '10000000467',
                'material_name' => 'CB WHOLE MILK 300ML',
                'type' => null,
                'company' => 'B101',
                'price' => 28.50,
            ],
        ];

        foreach ($materials as $material) {
            Material::firstOrCreate(
                ['material_code' => $material['material_code']],
                $material
            );
        }

        $this->command->info('Materials seeded successfully!');
    }
}
