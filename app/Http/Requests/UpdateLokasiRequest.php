<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class UpdateLokasiRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $rules = [
            'perusahaan_id' => ['required', 'integer', 'exists:perusahaan,id'],
            'nama_lokasi' => ['required', 'string', 'max:255'],
            'foto_lokasi' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'deskripsi' => ['nullable', 'string'],
            'is_portable' => ['nullable', 'boolean'],
            'koordinat_x' => [Rule::requiredIf(fn (): bool => ! $this->boolean('is_portable')), 'nullable', 'numeric', 'between:-180,180'],
            'koordinat_y' => [Rule::requiredIf(fn (): bool => ! $this->boolean('is_portable')), 'nullable', 'numeric', 'between:-90,90'],
            'topic' => ['nullable', 'string', 'max:255'],
            'api_link' => ['nullable', 'url', 'max:2048'],
            'remove_foto_lokasi' => ['nullable', 'boolean'],
            'user_ids' => ['nullable', 'array'],
            'user_ids.*' => ['integer', 'exists:users,id'],
        ];

        if (Schema::hasColumn('lokasi', 'alamat')) {
            $rules['alamat'] = ['nullable', 'string'];
        }

        if (Schema::hasColumn('lokasi', 'protocol')) {
            $rules['protocol'] = ['nullable', 'string', 'in:mqtt'];
        }

        if (Schema::hasTable('tipe_monitoring')) {
            $rules['tipe_monitoring_id'] = ['nullable', 'integer', 'exists:tipe_monitoring,id'];
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'koordinat_x.between' => 'Longitude harus di antara -180 sampai 180.',
            'koordinat_y.between' => 'Latitude harus di antara -90 sampai 90.',
        ];
    }

    public function attributes(): array
    {
        return [
            'koordinat_x' => 'longitude',
            'koordinat_y' => 'latitude',
        ];
    }
}
