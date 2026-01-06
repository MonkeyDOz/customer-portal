<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tbl_general_info', function (Blueprint $table) {
            // Primary key
            $table->id();
            
            // Document reference
            $table->string('doc_id', 100)->nullable();
            $table->string('doc_ref_id_child', 100)->nullable();
            
            // General Information
            $table->string('company', 255)->nullable();
            $table->string('invoice_name', 255)->nullable();
            $table->string('bill_to_party', 255)->nullable();
            $table->string('branch_name', 255)->nullable();
            $table->string('bp_code', 100)->nullable();
            $table->string('business_style', 255)->nullable();
            $table->string('tin', 50)->nullable();
            $table->text('opening_hours')->nullable();
            $table->string('delivery_day', 100)->nullable();
            
            // Contact Information - Primary Details
            $table->string('contact_person_pd', 255)->nullable();
            $table->string('mobile_number_pd', 20)->nullable();
            $table->string('email_address_pd', 255)->nullable();
            
            // Contact Information - Alternative Details
            $table->string('contact_person_ad', 255)->nullable();
            $table->string('mobile_number_ad', 20)->nullable();
            $table->string('email_address_ad', 255)->nullable();
            
            // Shipping Address
            $table->string('street_shipping_address', 255)->nullable();
            $table->string('street2_shipping_address', 255)->nullable();
            $table->string('district_shipping_address', 255)->nullable();
            $table->string('house_number_shipping_address', 50)->nullable();
            $table->string('postal_code_shipping_address', 20)->nullable();
            $table->string('city_shipping_address', 255)->nullable();
            $table->string('country_shipping_address', 255)->nullable();
            $table->string('region_shipping_address', 255)->nullable();
            
            // Billing Address
            $table->string('street_billing_address', 255)->nullable();
            $table->string('street2_billing_address', 255)->nullable();
            $table->string('district_billing_address', 255)->nullable();
            $table->string('house_number_billing_address', 50)->nullable();
            $table->string('postal_code_billing_address', 20)->nullable();
            $table->string('city_billing_address', 255)->nullable();
            $table->string('country_billing_address', 255)->nullable();
            $table->string('region_billing_address', 255)->nullable();
            
            // Sales and Customer Grouping
            $table->string('division', 255)->nullable();
            $table->string('distribution_channel', 255)->nullable();
            $table->string('customer_group', 255)->nullable();
            $table->string('sales_office', 255)->nullable();
            $table->string('sales_group', 255)->nullable();
            $table->string('sales_agent', 255)->nullable();
            $table->string('price_group', 255)->nullable();
            
            // Discount and Agreement
            $table->decimal('trade_discount', 10, 2)->nullable();
            $table->decimal('discount', 10, 2)->nullable();
            $table->string('signed_trade_discount_agreement_doc_id', 100)->nullable();
            $table->string('trade_asset_request', 255)->nullable();
            $table->string('trade_asset_agreement_doc_id', 100)->nullable();
            
            // Payment and Credit
            $table->string('customer_type', 255)->nullable();
            $table->string('mode_of_payment', 255)->nullable();
            $table->string('requested_payment_terms', 255)->nullable();
            $table->decimal('requested_credit_line', 15, 2)->nullable();
            $table->decimal('credit_line', 15, 2)->nullable();
            $table->string('customer_credit_recommendation_form_doc_id', 100)->nullable();
            $table->text('other_payment_terms')->nullable();
            
            // Document and Legal
            $table->string('certificate_of_registration_bir_form_2303_or_tin_id_doc_id', 100)->nullable();
            $table->string('certificate_of_registration_bir_form_2303_doc_id', 100)->nullable();
            $table->string('two_valid_ids_doc_id', 100)->nullable();
            $table->string('proof_of_location_of_business_office_and_delivery_doc_id', 100)->nullable();
            $table->string('signed_paw_doc_id', 100)->nullable();
            $table->string('written_endorsement_doc_id', 100)->nullable();
            $table->string('articles_of_partnership_or_incorporation_doc_id', 100)->nullable();
            $table->string('business_permit_doc_id', 100)->nullable();
            
            // System/Metadata
            $table->integer('status_id')->nullable();
            $table->timestamp('date_created')->nullable();
            $table->string('created_by', 255)->nullable();
            
            // Timestamps
            $table->timestamps();
            
            // Indexes for better performance
            $table->index('doc_id');
            $table->index('company');
            $table->index('tin');
            $table->index('status_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbl_general_info');
    }
};