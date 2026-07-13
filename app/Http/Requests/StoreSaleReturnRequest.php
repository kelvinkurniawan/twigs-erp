<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class StoreSaleReturnRequest extends FormRequest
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
            'sale_item_id' => ['required', 'integer'],
            'returned_quantity' => ['required', 'numeric', 'min:0.01'],
            'replacement_finished_good_id' => [
                'nullable',
                Rule::exists('finished_goods', 'id')->where('user_id', Auth::id()),
            ],
            'replacement_quantity' => ['required_with:replacement_finished_good_id', 'nullable', 'numeric', 'min:0.01'],
            'replacement_sell_unit_price' => ['required_with:replacement_finished_good_id', 'nullable', 'numeric', 'min:0'],
            'bank_account_id' => [
                'required',
                Rule::exists('bank_accounts', 'id')->where('user_id', Auth::id()),
            ],
            'date' => ['required', 'date'],
            'reason' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
