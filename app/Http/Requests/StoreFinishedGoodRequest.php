<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class StoreFinishedGoodRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255'],
            'sku' => [
                'nullable', 'string', 'max:100',
                Rule::unique('finished_goods', 'sku')
                    ->where('user_id', Auth::id())
                    ->ignore($this->route('finished_good')),
            ],
            'barcode' => ['nullable', 'string', 'max:100'],
            'product_category_id' => [
                'required',
                Rule::exists('product_categories', 'id')->where('user_id', Auth::id()),
            ],
            'unit' => ['required', 'string', 'max:50'],
            'sell_price' => ['nullable', 'numeric', 'min:0'],
            'min_stock' => ['nullable', 'numeric', 'min:0'],
            'is_active' => ['boolean'],
            'photo' => ['nullable', 'image', 'max:2048'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
