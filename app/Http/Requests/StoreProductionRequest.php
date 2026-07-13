<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class StoreProductionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'raw_material_id' => [
                'required',
                Rule::exists('raw_materials', 'id')->where('user_id', Auth::id()),
            ],
            'quantity_used' => ['required', 'numeric', 'min:0.01'],
            'finished_good_id' => [
                'required',
                Rule::exists('finished_goods', 'id')->where('user_id', Auth::id()),
            ],
            'production_vendor_id' => [
                'nullable',
                Rule::exists('production_vendors', 'id')->where('user_id', Auth::id()),
            ],
            'agreed_vendor_cost' => ['nullable', 'numeric', 'min:0'],
            'date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
