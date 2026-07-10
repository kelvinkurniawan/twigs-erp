<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class StoreOperationalCategoryRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            // only a top-level category (parent_id null) may be picked as a parent — caps the tree at 2 levels
            'parent_id' => [
                'nullable',
                Rule::exists('operational_categories', 'id')
                    ->where('user_id', Auth::id())
                    ->whereNull('parent_id'),
            ],
        ];
    }
}
