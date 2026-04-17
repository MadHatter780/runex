<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateDashboardTemplateOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, ValidationRule|array<int, ValidationRule|string>|string>
     */
    public function rules(): array
    {
        return [
            'ordered_titles' => ['required', 'array', 'min:1'],
            'ordered_titles.*' => ['required', 'string', 'distinct'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'ordered_titles.required' => 'Urutan card wajib dikirim.',
            'ordered_titles.array' => 'Format urutan card tidak valid.',
            'ordered_titles.min' => 'Minimal satu card harus dikirim.',
            'ordered_titles.*.required' => 'Setiap item urutan wajib memiliki judul.',
            'ordered_titles.*.string' => 'Judul card harus berupa teks.',
            'ordered_titles.*.distinct' => 'Judul card tidak boleh duplikat.',
        ];
    }
}
