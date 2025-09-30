<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreFinancialRequestRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->check();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'request_type' => 'required|in:RFP,ERL,ERGR',
            'company' => 'required|string|max:150',
            'doc_type' => 'nullable|string|max:150',
            'doc_number' => 'nullable|string|max:150',
            'doc_date' => 'required|date',
            'cost_center' => 'nullable|string|max:150',
            'expenditure_type' => 'nullable|in:capex,opex',
            'balance' => 'nullable|numeric|min:0',
            'budget' => 'nullable|numeric|min:0',
            'currency' => 'nullable|string|max:10',
            'amount_figures' => 'nullable|numeric|min:0',
            'payee' => 'nullable|string|max:255',
            'amount_in_words' => 'nullable|string|max:500',
            'payment_for' => 'nullable|string',
            'special_instructions' => 'nullable|string',
            'is_budgeted' => 'nullable|in:yes,no',
            'from_company' => 'nullable|string|max:150',
            'to_company' => 'nullable|string|max:150',
            'credit_to_payroll' => 'nullable|boolean',
            'issue_check' => 'nullable|boolean',
            
            // Items validation
            'items' => 'required|array|min:1',
            'items.*.category' => 'nullable|string|max:150',
            'items.*.description' => 'nullable|string',
            'items.*.reference_number' => 'nullable|string|max:150',
            'items.*.po_number' => 'nullable|string|max:150',
            'items.*.due_date' => 'nullable|date',
            'items.*.cash_advance' => 'nullable|in:yes,no',
            'items.*.form_of_payment' => 'nullable|in:corporate_check,wire_transfer,cash,manager_check,credit_to_account,others',
            'items.*.gross_amount' => 'required|numeric|min:0',
            'items.*.vatable' => 'nullable|in:yes,no',
            'items.*.vat_amount' => 'nullable|numeric|min:0',
            'items.*.withholding_tax' => 'nullable|string|max:150',
            'items.*.amount_withhold' => 'nullable|numeric|min:0',
            'items.*.net_payable_amount' => 'required|numeric|min:0',
            'items.*.carf_no' => 'nullable|string|max:150',
            'items.*.pcv_no' => 'nullable|string|max:150',
            'items.*.invoice_date' => 'nullable|string|max:150',
            'items.*.invoice_number' => 'nullable|string|max:150',
            'items.*.supplier_name' => 'nullable|string|max:255',
            'items.*.tin' => 'nullable|string|max:150',
            'items.*.address' => 'nullable|string',
            
            // File uploads validation
            'supporting_document.*' => 'nullable|file|max:204800|mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png,gif',
            'items_attachment.*' => 'nullable|file|max:204800|mimes:pdf,doc,docx,xls,xlsx,jpg,jpeg,png,gif',
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'request_type.required' => 'Request type is required.',
            'request_type.in' => 'Request type must be one of: RFP, ERL, ERGR.',
            'company.required' => 'Company is required.',
            'doc_date.required' => 'Document date is required.',
            'items.required' => 'At least one item is required.',
            'items.min' => 'At least one item is required.',
            'items.*.gross_amount.required' => 'Gross amount is required for each item.',
            'items.*.gross_amount.numeric' => 'Gross amount must be a number.',
            'items.*.gross_amount.min' => 'Gross amount must be greater than or equal to 0.',
            'items.*.net_payable_amount.required' => 'Net payable amount is required for each item.',
            'items.*.net_payable_amount.numeric' => 'Net payable amount must be a number.',
            'items.*.net_payable_amount.min' => 'Net payable amount must be greater than or equal to 0.',
            'supporting_document.*.max' => 'Supporting document file size must not exceed 200MB.',
            'supporting_document.*.mimes' => 'Supporting document must be a file of type: pdf, doc, docx, xls, xlsx, jpg, jpeg, png, gif.',
            'items_attachment.*.max' => 'Item attachment file size must not exceed 200MB.',
            'items_attachment.*.mimes' => 'Item attachment must be a file of type: pdf, doc, docx, xls, xlsx, jpg, jpeg, png, gif.',
        ];
    }

    /**
     * Get custom attributes for validator errors.
     */
    public function attributes(): array
    {
        return [
            'request_type' => 'request type',
            'company' => 'company',
            'doc_date' => 'document date',
            'cost_center' => 'cost center',
            'expenditure_type' => 'expenditure type',
            'amount_figures' => 'amount in figures',
            'amount_in_words' => 'amount in words',
            'payment_for' => 'payment for',
            'special_instructions' => 'special instructions',
            'is_budgeted' => 'budgeted status',
            'from_company' => 'from company',
            'to_company' => 'to company',
            'credit_to_payroll' => 'credit to payroll',
            'issue_check' => 'issue check',
            'items.*.category' => 'item category',
            'items.*.description' => 'item description',
            'items.*.reference_number' => 'item reference number',
            'items.*.po_number' => 'item PO number',
            'items.*.due_date' => 'item due date',
            'items.*.cash_advance' => 'item cash advance',
            'items.*.form_of_payment' => 'item form of payment',
            'items.*.gross_amount' => 'item gross amount',
            'items.*.vatable' => 'item vatable',
            'items.*.vat_amount' => 'item VAT amount',
            'items.*.withholding_tax' => 'item withholding tax',
            'items.*.amount_withhold' => 'item amount withhold',
            'items.*.net_payable_amount' => 'item net payable amount',
            'items.*.carf_no' => 'item CARF number',
            'items.*.pcv_no' => 'item PCV number',
            'items.*.invoice_date' => 'item invoice date',
            'items.*.invoice_number' => 'item invoice number',
            'items.*.supplier_name' => 'item supplier name',
            'items.*.tin' => 'item TIN',
            'items.*.address' => 'item address',
            'supporting_document.*' => 'supporting document',
            'items_attachment.*' => 'item attachment',
        ];
    }
}
