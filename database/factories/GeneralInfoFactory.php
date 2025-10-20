<?php

namespace Database\Factories;

use App\Models\GeneralInfo;
use Illuminate\Database\Eloquent\Factories\Factory;

class GeneralInfoFactory extends Factory
{
    protected $model = GeneralInfo::class;

    public function definition(): array
    {
        return [
            'doc_id' => 'CSTMR:' . now()->format('YmdHis') . str_pad(random_int(0, 99), 2, '0', STR_PAD_LEFT),
            'company' => $this->faker->company,
            'invoice_name' => $this->faker->company . ' Inc.',
            'business_style' => $this->faker->randomElement(['Corporation', 'Partnership', 'Sole Proprietorship']),
            'tin' => $this->faker->unique()->numerify('###-###-###-###'),
            'opening_hours' => 'Monday to Friday: 8:00 AM - 5:00 PM',
            'delivery_day' => $this->faker->randomElement(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']),
            'contact_person_pd' => $this->faker->name,
            'mobile_number_pd' => $this->faker->phoneNumber,
            'email_address_pd' => $this->faker->unique()->safeEmail,
            'contact_person_ad' => $this->faker->name,
            'mobile_number_ad' => $this->faker->phoneNumber,
            'email_address_ad' => $this->faker->unique()->safeEmail,
            'street_shipping_address' => $this->faker->streetAddress,
            'city_shipping_address' => $this->faker->city,
            'country_shipping_address' => 'Philippines',
            'region_shipping_address' => $this->faker->state,
            'street_billing_address' => $this->faker->streetAddress,
            'city_billing_address' => $this->faker->city,
            'country_billing_address' => 'Philippines',
            'region_billing_address' => $this->faker->state,
            'division' => $this->faker->randomElement(['North', 'South', 'East', 'West']),
            'customer_group' => $this->faker->randomElement(['Retail', 'Wholesale', 'Corporate']),
            'sales_office' => $this->faker->city . ' Office',
            'sales_group' => $this->faker->randomElement(['Group A', 'Group B', 'Group C']),
            'sales_agent' => $this->faker->name,
            'price_group' => $this->faker->randomElement(['Standard', 'Premium', 'Basic']),
            'trade_discount' => $this->faker->randomFloat(2, 0, 50),
            'discount' => $this->faker->randomFloat(2, 0, 25),
            'customer_type' => $this->faker->randomElement(['Regular', 'VIP', 'Corporate']),
            'mode_of_payment' => $this->faker->randomElement(['Cash', 'Check', 'Bank Transfer', 'Credit Card']),
            'requested_payment_terms' => $this->faker->randomElement(['30 days', '60 days', '90 days']),
            'requested_credit_line' => $this->faker->randomFloat(2, 10000, 1000000),
            'credit_line' => $this->faker->randomFloat(2, 10000, 1000000),
            'other_payment_terms' => $this->faker->sentence,
            'status_id' => 1,
            'date_created' => now(),
            'created_by' => 'System',
        ];
    }
}