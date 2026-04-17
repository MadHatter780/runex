<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePerusahaanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'nama_perusahaan' => ['required', 'string', 'max:255'],
            'foto_perusahaan' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'deskripsi_perusahaan' => ['nullable', 'string'],
            'remove_foto_perusahaan' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama_perusahaan.required' => 'Nama perusahaan wajib diisi.',
            'foto_perusahaan.image' => 'File foto harus berupa gambar.',
            'foto_perusahaan.mimes' => 'Format foto harus JPG, JPEG, PNG, atau WEBP.',
            'foto_perusahaan.max' => 'Ukuran foto maksimal 2 MB.',
        ];
    }
}
