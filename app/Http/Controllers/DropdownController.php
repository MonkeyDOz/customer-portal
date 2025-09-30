<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Company;
use App\Models\Department;
use App\Models\Category;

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
                'departments' => Department::getForDropdown(),
                'categories' => Category::getForDropdown(),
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
}