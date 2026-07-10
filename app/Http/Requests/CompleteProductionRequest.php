<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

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
            'quantity_produced' => ['required', 'numeric', 'min:0.01'],
            'production_cost_total' => ['required', 'numeric', 'min:0'],
            'completed_at' => ['required', 'date'],
        ];
    }
}
