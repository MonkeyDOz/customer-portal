<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\SysUser;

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
        'bill_to_party',        // ADDED
        'bp_code',              // ADDED
        'branch_name',          // ADDED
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
        'signed_trade_discount_agreement_doc_id',  // RESTORED
        'trade_asset_request',
        'trade_asset_agreement_doc_id',           // RESTORED
        'customer_type',
        'mode_of_payment',
        'requested_payment_terms',
        'requested_credit_line',
        'credit_line',
        'customer_credit_recommendation_form_doc_id',  // RESTORED
        'other_payment_terms',
        'certificate_of_registration_bir_form_2303_or_tin_id_doc_id',  // RESTORED
        'certificate_of_registration_bir_form_2303_doc_id',           // RESTORED
        'two_valid_ids_doc_id',                                       // RESTORED
        'proof_of_location_of_business_office_and_delivery_doc_id',  // RESTORED
        'signed_paw_doc_id',                                         // RESTORED
        'written_endorsement_doc_id',                               // RESTORED
        'articles_of_partnership_or_incorporation_doc_id',          // RESTORED
        'business_permit_doc_id',                                   // RESTORED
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
            // Get the numeric identifier from work_flow_type table for CSTMR
            $prefix = \App\Models\WorkflowType::getDocNumberPrefix('CSTMR') ?? '0101';
            
            // Format: prefix + YY + MM + DD + HH + MM
            // Example: 01012601120913 (prefix + 26 + 01 + 12 + 09 + 13)
            $currentTime = now();
            $docId = $prefix . $currentTime->format('ymdHi');
            
            // If duplicate exists, add 2 minutes and try again
            while (self::where('doc_id', $docId)->exists()) {
                $currentTime = $currentTime->addMinutes(2);
                $docId = $prefix . $currentTime->format('ymdHi');
            }

            return $docId;
        }

    // Relationships
    public function companyRelation()
    {
        return $this->belongsTo(Company::class, 'company', 'company_name');
    }

    public function divisionRelation()
    {
        return $this->belongsTo(Division::class, 'division', 'divisionref_id');
    }

    public function distributionChannelRelation()
    {
        return $this->belongsTo(DistributionChannel::class, 'distribution_channel', 'distr_channel_name');
    }

    public function customerGroupRelation()
    {
        return $this->belongsTo(CustomerGroup::class, 'customer_group', 'customer_group_code');
    }

    public function salesOfficeRelation()
    {
        return $this->belongsTo(SalesOffice::class, 'sales_office', 'sales_office_code');
    }

    public function salesGroupRelation()
    {
        return $this->belongsTo(SalesGroup::class, 'sales_group', 'sales_group_code');
    }

    /**
     * Get the sales agent user (from sys_usertb where is_agent = 1)
     */
    public function salesAgentRelation()
    {
        return $this->belongsTo(SysUser::class, 'sales_agent', 'username');
    }

    public function priceGroupRelation()
    {
        return $this->belongsTo(PriceGroup::class, 'price_group', 'price_group_code');
    }

    public function customerTypeRelation()
    {
        return $this->belongsTo(CustomerType::class, 'customer_type', 'customer_type_code');
    }

    public function modeOfPaymentRelation()
    {
        return $this->belongsTo(ModeOfPayment::class, 'mode_of_payment', 'mode_of_payment_code');
    }

    public function requestedPaymentTermRelation()
    {
        return $this->belongsTo(RequestedPaymentTerm::class, 'requested_payment_terms', 'requested_payment_terms_code');
    }

    public function requestedCreditLineRelation()
    {
        return $this->belongsTo(RequestedCreditLine::class, 'requested_credit_line', 'requested_credit_line_code');
    }

    public function statusRelation()
    {
        return $this->belongsTo(CustomerStatus::class, 'status_id', 'id');
    }
}