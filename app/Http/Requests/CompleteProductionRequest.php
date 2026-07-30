<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class CompleteProductionRequest extends FormRequest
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
            'items' => ['required', 'array', 'min:1'],
            'items.*.finished_good_id' => [
                'required', 'distinct',
                Rule::exists('finished_goods', 'id')->where('user_id', Auth::id()),
            ],
            'items.*.quantity_produced' => ['required', 'numeric', 'min:0.01'],
            // 'weight' sengaja tidak diterima dari request — selalu di-snapshot server-side
            // dari kategori produk, supaya tidak bisa diakali dari sisi klien
            'items.*.vendor_cost' => ['nullable', 'numeric', 'min:0'],
            'completed_at' => ['required', 'date'],
        ];
    }
}
