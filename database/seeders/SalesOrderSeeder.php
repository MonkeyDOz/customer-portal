<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\SalesOrder;
use App\Models\SalesOrderItem;

class SalesOrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create a sample sales order
        $salesOrder = SalesOrder::create([
            'service_order' => 'SO-000001',
            'sold_to_party' => 'CUST-001',
            'sold_to_party_name' => 'ABC COMPANY',
            'ship_to_party' => 'CUST-001',
            'ship_to_party_name' => 'ABC COMPANY - DELIVERY ADDRESS',
            'req_deliv_date' => now()->addDays(7),
            'payment_terms' => 'NET 30',
            'net_value' => 50000.00,
            'status_id' => 1,
            'created_by' => 1
        ]);

        // Create sample items
        SalesOrderItem::create([
            'sales_order_id' => $salesOrder->id,
            'item' => '10',
            'material' => 'Premium',
            'order_quantity' => 100,
            'unit' => 'PC',
            'description' => 'Premium Ice Cream'
        ]);

        SalesOrderItem::create([
            'sales_order_id' => $salesOrder->id,
            'item' => '20',
            'material' => 'Standard',
            'order_quantity' => 50,
            'unit' => 'PC',
            'description' => 'Standard Ice Cream'
        ]);
    }
}
