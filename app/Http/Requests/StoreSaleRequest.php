<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class StoreSaleRequest extends FormRequest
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
            'bank_account_id' => [
                'required',
                Rule::exists('bank_accounts', 'id')->where('user_id', Auth::id()),
            ],
            'customer_id' => [
                'nullable',
                Rule::exists('customers', 'id')->where('user_id', Auth::id()),
            ],
            'sales_channel_id' => [
                'required',
                Rule::exists('sales_channels', 'id')->where('user_id', Auth::id()),
            ],
            'date' => ['required', 'date'],
            'fee_total' => ['nullable', 'numeric', 'min:0'],
            // uang yang diterima saat penjualan dicatat. Kosong/0 = pelanggan berutang penuh.
            // Batas atasnya divalidasi di controller, karena total baru diketahui setelah item dihitung.
            'paid_amount' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.finished_good_id' => [
                'required',
                Rule::exists('finished_goods', 'id')->where('user_id', Auth::id()),
            ],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.sell_unit_price' => ['required', 'numeric', 'min:1'],
        ];
    }
}
