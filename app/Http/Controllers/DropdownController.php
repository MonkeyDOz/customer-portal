<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Company;
use App\Models\Department;
use App\Models\Category;
use App\Models\Division;
use App\Models\CustomerGroup;
use App\Models\SalesOffice;
use App\Models\SalesGroup;
use App\Models\PriceGroup;
use App\Models\CustomerType;
use App\Models\ModeOfPayment;
use App\Models\RequestedPaymentTerm;
use App\Models\RequestedCreditLine;
use App\Models\DistributionChannel;
use App\Models\CustomerStatus;
use App\Models\GeneralInfo;
use App\Models\Material;

class DropdownController extends Controller
{
    public function companies()
    {
        try {
            $companies = Company::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $companies
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch companies',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function divisions()
    {
        try {
            $divisions = Division::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $divisions
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch divisions',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function customerGroups()
    {
        try {
            $customerGroups = CustomerGroup::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $customerGroups
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch customer groups',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function salesOffices()
    {
        try {
            $salesOffices = SalesOffice::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $salesOffices
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch sales offices',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function salesGroups(Request $request)
    {
        try {
            $salesOfficeCode = $request->query('sales_office_code');
            $salesGroups = SalesGroup::getForDropdown($salesOfficeCode);
            return response()->json([
                'success' => true,
                'data' => $salesGroups
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch sales groups',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function departments(Request $request)
    {
        try {
            $companyCode = $request->query('company_code');
            $departments = Department::getForDropdown($companyCode);
            return response()->json([
                'success' => true,
                'data' => $departments
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch departments',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function categories()
    {
        try {
            $categories = Category::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $categories
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch categories',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function customerTypes()
    {
        try {
            $types = CustomerType::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $types
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch customer types',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function modeOfPayments()
    {
        try {
            $mops = ModeOfPayment::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $mops
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch mode of payments',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function requestedPaymentTerms() // add this method
    {
        try {
            $terms = RequestedPaymentTerm::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $terms
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch requested payment terms',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function requestedCreditLines()
    {
        try {
            $lines = RequestedCreditLine::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $lines
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch requested credit lines',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function priceGroups()
    {
        try {
            $priceGroups = PriceGroup::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $priceGroups
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch price groups',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function salesAgents()
    {
        try {
            // Fetch agents from sys_usertb where is_agent = 1
            $agents = \App\Models\SysUser::where('is_agent', 1)
                ->where('user_statusid', 1) // Only active users
                ->orderBy('user_lastname')
                ->orderBy('user_firstname')
                ->get()
                ->map(function ($user) {
                    return [
                        'id' => $user->id,
                        'name' => trim(($user->user_firstname ?? '') . ' ' . ($user->user_lastname ?? '')),
                        'code' => $user->username, // Use username as code
                    ];
                });
            
            return response()->json([
                'success' => true,
                'data' => $agents
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch sales agents',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function departmentsByCompany(Request $request)
    {
        try {
            $companyName = $request->query('company_name');
            if (!$companyName) {
                return response()->json([
                    'success' => false,
                    'message' => 'Company name is required'
                ], 400);
            }

            $companyCode = Company::getCompanyCodeByName($companyName);
            if (!$companyCode) {
                return response()->json([
                    'success' => false,
                    'message' => 'Company not found'
                ], 404);
            }

            $departments = Department::getForDropdown($companyCode);
            return response()->json([
                'success' => true,
                'data' => $departments
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch departments',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function all()
    {
        try {
            $data = [
                'companies' => Company::getForDropdown(),
                'divisions' => Division::getForDropdown(),
                'customerGroups' => CustomerGroup::getForDropdown(),
                'salesOffices' => SalesOffice::getForDropdown(),
                'departments' => Department::getForDropdown(),
                'categories' => Category::getForDropdown(),
                'customerStatuses' => CustomerStatus::getForDropdown(), // Add this line
            ];

            return response()->json([
                'success' => true,
                'data' => $data
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch dropdown data',
                'error' => $e->getMessage()
            ], 500);
        }
    }


    // Add this method to the existing DropdownController class
    public function generalInfos()
    {
        try {
            $generalInfos = GeneralInfo::select('id', 'doc_id', 'company', 'invoice_name', 'tin')
                ->orderBy('company')
                ->get()
                ->map(function ($generalInfo) {
                    return [
                        'id' => $generalInfo->id,
                        'doc_id' => $generalInfo->doc_id,
                        'company' => $generalInfo->company,
                        'invoice_name' => $generalInfo->invoice_name,
                        'tin' => $generalInfo->tin,
                    ];
                });
            
            return response()->json([
                'success' => true,
                'data' => $generalInfos
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch general info records',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Fetch branches (bp_code and invoice_name) from tbl_general_info
    public function branches()
    {
        try {
            $branches = GeneralInfo::select('bp_code', 'invoice_name')
                ->whereNotNull('bp_code')
                ->where('bp_code', '!=', '')
                ->where('bp_code', '!=', 0)
                ->orderBy('bp_code')
                ->get()
                ->map(function ($branch) {
                    return [
                        'bp_code' => $branch->bp_code,
                        'invoice_name' => $branch->invoice_name,
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $branches
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch branches',
                'error' => $e->getMessage()
            ], 500);
        }
    }


    // Add this method to the DropdownController class
    public function distributionChannels()
    {
        try {
            $channels = DistributionChannel::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $channels
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch distribution channels',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function customerStatuses()
    {
        try {
            $statuses = CustomerStatus::getForDropdown();
            return response()->json([
                'success' => true,
                'data' => $statuses
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch customer statuses',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function materials()
    {
        try {
            $materials = Material::select('id', 'material_code', 'material_name', 'type', 'price')
                ->orderBy('material_name')
                ->get()
                ->unique(function ($material) {
                    return $material->material_name . '-' . $material->id; // Ensure unique combination
                })
                ->map(function ($material) {
                    return [
                        'id' => $material->id,
                        'material_code' => $material->material_code,
                        'material_name' => $material->material_name,
                        'type' => $material->type,
                        'price' => $material->price,
                        'display_name' => $material->material_name . ($material->material_code ? ' (' . $material->material_code . ')' : '')
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $materials
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch materials',
                'error' => $e->getMessage()
            ], 500);
        }
    }


}