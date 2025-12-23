<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class GeneralInfoRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
{
    $rules = [
        'company' => 'nullable|string|max:255',
        'invoice_name' => 'nullable|string|max:255',
        'business_style' => 'nullable|string|max:255',
        'tin' => 'nullable|string|max:50', // temporarily not unique
        'opening_hours' => 'nullable|string',
        'delivery_day' => 'nullable|string|max:100',
        'bp_code' => 'nullable|string|max:100',
        'bill_to_party' => 'nullable|string|max:255',
        'branch_name' => 'nullable|string|max:255',

        // Purchasing Department (all optional for testing)
        'contact_person_pd' => 'nullable|string|max:255',
        'mobile_number_pd' => 'nullable|string|max:20',
        'email_address_pd' => 'nullable|email|max:255',

        // Accounting Department (optional)
        'contact_person_ad' => 'nullable|string|max:255',
        'mobile_number_ad' => 'nullable|string|max:20',
        'email_address_ad' => 'nullable|email|max:255',

        // Addresses (optional)
        'street_shipping_address' => 'nullable|string|max:255',
        'street2_shipping_address' => 'nullable|string|max:255',
        'district_shipping_address' => 'nullable|string|max:255',
        'house_number_shipping_address' => 'nullable|string|max:50',
        'postal_code_shipping_address' => 'nullable|string|max:20',
        'city_shipping_address' => 'nullable|string|max:255',
        'country_shipping_address' => 'nullable|string|max:255',
        'region_shipping_address' => 'nullable|string|max:255',

        'street_billing_address' => 'nullable|string|max:255',
        'street2_billing_address' => 'nullable|string|max:255',
        'district_billing_address' => 'nullable|string|max:255',
        'house_number_billing_address' => 'nullable|string|max:50',
        'postal_code_billing_address' => 'nullable|string|max:20',
        'city_billing_address' => 'nullable|string|max:255',
        'country_billing_address' => 'nullable|string|max:255',
        'region_billing_address' => 'nullable|string|max:255',

        // Sales/Billing (optional)
        'division' => 'nullable|string|max:255',
        'distribution_channel' => 'nullable|string|max:255',
        'customer_group' => 'nullable|string|max:255',
        'sales_office' => 'nullable|string|max:255',
        'sales_group' => 'nullable|string|max:255',
        'sales_agent' => 'nullable|string|max:255',
        'price_group' => 'nullable|string|max:255',
        'trade_discount' => 'nullable|numeric|min:0|max:99999999.99',
        'discount' => 'nullable|numeric|min:0|max:99999999.99',
        'trade_asset_request' => 'nullable|boolean',

        'customer_type' => 'nullable|string|max:255',
        'mode_of_payment' => 'nullable|string|max:255',
        'requested_payment_terms' => 'nullable|string|max:255',
        // numeric to match DECIMAL column
        'requested_credit_line' => 'nullable|numeric|min:0|max:999999999999.99',
        'credit_line' => 'nullable|numeric|min:0|max:999999999999.99',
        'other_payment_terms' => 'nullable|string',

        'status_id' => 'nullable|integer',
    ];

    // Temporarily disable TIN unique validation for testing
    return $rules;
}

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'company.required' => 'Company name is required.',
            'invoice_name.required' => 'Invoice name is required.',
            'tin.required' => 'TIN is required.',
            'tin.unique' => 'This TIN is already registered.',
            'contact_person_pd.required' => 'Primary contact person is required.',
            'mobile_number_pd.required' => 'Primary mobile number is required.',
            'email_address_pd.required' => 'Primary email address is required.',
            'email_address_pd.email' => 'Primary email address must be a valid email.',
            'email_address_ad.email' => 'Alternative email address must be a valid email.',
            'trade_discount.numeric' => 'Trade discount must be a number.',
            'discount.numeric' => 'Discount must be a number.',
            'requested_credit_line.numeric' => 'Requested credit line must be a number.',
            'credit_line.numeric' => 'Credit line must be a number.',
        ];
    }

    // Add custom validation method
    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $requestedCreditLine = $this->input('requested_credit_line');
            $creditLineAmount = $this->input('credit_line');
            
            if ($requestedCreditLine && $creditLineAmount !== null) {
                if ($requestedCreditLine === 'RCRDT-01' && $creditLineAmount >= 100000) {
                    $validator->errors()->add('credit_line', 'Credit line amount must be below 100,000 for the selected type.');
                } elseif ($requestedCreditLine === 'RCRDT-02' && $creditLineAmount < 100000) {
                    $validator->errors()->add('credit_line', 'Credit line amount must be above 100,000 for the selected type.');
                }
            }
        });
    }
}