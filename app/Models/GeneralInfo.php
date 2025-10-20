<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GeneralInfo extends Model
{
    use HasFactory;

    protected $table = 'tbl_general_info';
    protected $primaryKey = 'id';
    public $timestamps = true;

    protected $fillable = [
        'doc_id',
        'doc_ref_id_child',
        'company',
        'invoice_name',
        'business_style',
        'tin',
        'opening_hours',
        'delivery_day',
        'contact_person_pd',
        'mobile_number_pd',
        'email_address_pd',
        'contact_person_ad',
        'mobile_number_ad',
        'email_address_ad',
        'street_shipping_address',
        'street2_shipping_address',
        'district_shipping_address',
        'house_number_shipping_address',
        'postal_code_shipping_address',
        'city_shipping_address',
        'country_shipping_address',
        'region_shipping_address',
        'street_billing_address',
        'street2_billing_address',
        'district_billing_address',
        'house_number_billing_address',
        'postal_code_billing_address',
        'city_billing_address',
        'country_billing_address',
        'region_billing_address',
        'division',
        'distribution_channel',
        'customer_group',
        'sales_office',
        'sales_group',
        'sales_agent',
        'price_group',
        'trade_discount',
        'discount',
        'signed_trade_discount_agreement_doc_id',
        'trade_asset_request',
        'trade_asset_agreement_doc_id',
        'customer_type',
        'mode_of_payment',
        'requested_payment_terms',
        'requested_credit_line',
        'credit_line',
        'customer_credit_recommendation_form_doc_id',
        'other_payment_terms',
        'certificate_of_registration_bir_form_2303_or_tin_id_doc_id',
        'certificate_of_registration_bir_form_2303_doc_id',
        'two_valid_ids_doc_id',
        'proof_of_location_of_business_office_and_delivery_doc_id',
        'signed_paw_doc_id',
        'written_endorsement_doc_id',
        'articles_of_partnership_or_incorporation_doc_id',
        'business_permit_doc_id',
        'status_id',
        'date_created',
        'created_by',
    ];

    protected $casts = [
        'trade_discount' => 'decimal:2',
        'discount' => 'decimal:2',
        'requested_credit_line' => 'decimal:2',
        'credit_line' => 'decimal:2',
        'date_created' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Get general info records for listing
    public static function getForListing($filters = [])
    {
        $query = self::select('id', 'doc_id', 'company', 'invoice_name', 'tin', 'status_id', 'created_at')
            ->with('statusRelation') // Add this line to eager load the status
            ->orderBy('created_at', 'desc');

        if (isset($filters['company']) && $filters['company']) {
            $query->where('company', 'like', '%' . $filters['company'] . '%');
        }

        if (isset($filters['tin']) && $filters['tin']) {
            $query->where('tin', 'like', '%' . $filters['tin'] . '%');
        }

        if (isset($filters['status_id']) && $filters['status_id']) {
            $query->where('status_id', $filters['status_id']);
        }

        return $query->paginate(15);
    }

    // Get general info by doc_id
    public static function getByDocId($docId)
    {
        return self::where('doc_id', $docId)->first();
    }

    // Get general info by TIN
    public static function getByTin($tin)
    {
        return self::where('tin', $tin)->first();
    }

    // Get general info by company name
    public static function getByCompany($company)
    {
        return self::where('company', $company)->first();
    }

        // Generate unique doc_id
        public static function generateDocId()
        {
            do {
            // Example: CSTMR:2025033110564062 (YYYYMMDDHHMMSS + 2 random digits)
            $docId = 'CSTMR:' . now()->format('YmdHis') . str_pad(random_int(0, 99), 2, '0', STR_PAD_LEFT);
        } while (self::where('doc_id', $docId)->exists());

        return $docId;
    }

    // Relationships
    public function companyRelation()
    {
        return $this->belongsTo(Company::class, 'company', 'company_name');
    }

    public function divisionRelation()
    {
        return $this->belongsTo(Division::class, 'division', 'division_name');
    }

    public function customerGroupRelation()
    {
        return $this->belongsTo(CustomerGroup::class, 'customer_group', 'customer_group_name');
    }

    public function salesOfficeRelation()
    {
        return $this->belongsTo(SalesOffice::class, 'sales_office', 'sales_office_name');
    }

    public function salesGroupRelation()
    {
        return $this->belongsTo(SalesGroup::class, 'sales_group', 'sales_group_name');
    }

    public function salesAgentRelation()
    {
        return $this->belongsTo(SalesAgent::class, 'sales_agent', 'sales_agent_name');
    }

    public function priceGroupRelation()
    {
        return $this->belongsTo(PriceGroup::class, 'price_group', 'price_group_name');
    }

    public function customerTypeRelation()
    {
        return $this->belongsTo(CustomerType::class, 'customer_type', 'customer_type_name');
    }

    public function modeOfPaymentRelation()
    {
        return $this->belongsTo(ModeOfPayment::class, 'mode_of_payment', 'mode_of_payment_name');
    }

    public function requestedPaymentTermRelation()
    {
        return $this->belongsTo(RequestedPaymentTerm::class, 'requested_payment_terms', 'payment_term_name');
    }

    public function requestedCreditLineRelation()
    {
        return $this->belongsTo(RequestedCreditLine::class, 'requested_credit_line', 'credit_line_name');
    }

    public function statusRelation()
    {
        return $this->belongsTo(CustomerStatus::class, 'status_id', 'id');
    }
}