<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SyncUserPerusahaanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'perusahaan_ids' => ['nullable', 'array'],
            'perusahaan_ids.*' => ['integer', 'exists:perusahaan,id'],
        ];
    }
}
