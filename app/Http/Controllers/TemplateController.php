<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateDashboardTemplateOrderRequest;
use App\Models\DashboardTemplate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class TemplateController extends Controller
{
    public function index(): Response
    {
        $template = $this->resolveActiveTemplate();

        return Inertia::render('v2/master-data/template/index', [
            'headerName' => 'Template',
            'templateId' => $template?->id,
            'dashboardCards' => $this->resolveDashboardCards($template),
        ]);
    }

    public function updateCardOrder(
        UpdateDashboardTemplateOrderRequest $request,
        DashboardTemplate $dashboardTemplate,
    ): RedirectResponse {
        $existingCards = collect($dashboardTemplate->dashboard_cards)
            ->filter(fn (mixed $card): bool => is_array($card))
            ->values();

        $cardsByTitle = $existingCards
            ->keyBy(fn (array $card): string => (string) ($card['title'] ?? ''));
        $orderedTitles = collect($request->validated('ordered_titles'));

        if ($orderedTitles->count() !== $cardsByTitle->count()) {
            return back()->with('message', 'Jumlah card tidak sesuai.');
        }

        if ($orderedTitles->diff($cardsByTitle->keys())->isNotEmpty()) {
            return back()->with('message', 'Ada card yang tidak dikenali.');
        }

        $reorderedCards = $orderedTitles
            ->map(fn (string $title): array => $cardsByTitle[$title])
            ->values()
            ->all();

        $dashboardTemplate->update([
            'dashboard_cards' => $reorderedCards,
        ]);

        return redirect()
            ->route('management.template.index')
            ->with('message', 'Urutan template berhasil disimpan.');
    }

    /**
     * @return array<int, array{
     *     title: string,
     *     subtitle: string,
     *     category: string,
     *     description: string,
     *     location: string,
     *     imageUrl: string,
     *     accent: string
     * }>
     */
    private function resolveDashboardCards(?DashboardTemplate $template = null): array
    {
        if (! Schema::hasTable('dashboard_templates')) {
            return $this->defaultDashboardCards();
        }

        $template ??= $this->resolveActiveTemplate();

        if (! $template || ! is_array($template->dashboard_cards)) {
            return $this->defaultDashboardCards();
        }

        return collect($template->dashboard_cards)
            ->filter(fn (mixed $card): bool => is_array($card))
            ->map(function (array $card): array {
                $accent = in_array(
                    $card['accent'] ?? null,
                    ['sky', 'emerald', 'amber'],
                    true,
                )
                    ? $card['accent']
                    : 'sky';

                return [
                    'title' => (string) ($card['title'] ?? 'Untitled'),
                    'subtitle' => (string) ($card['subtitle'] ?? '-'),
                    'category' => (string) ($card['category'] ?? 'General'),
                    'description' => (string) ($card['description'] ?? '-'),
                    'location' => (string) ($card['location'] ?? '-'),
                    'imageUrl' => (string) ($card['imageUrl'] ?? ''),
                    'accent' => $accent,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return array<int, array{
     *     title: string,
     *     subtitle: string,
     *     category: string,
     *     description: string,
     *     location: string,
     *     imageUrl: string,
     *     accent: string
     * }>
     */
    private function defaultDashboardCards(): array
    {
        return [
            [
                'title' => 'Listrik 3 Phase',
                'subtitle' => 'Panel utama gedung produksi dan utilitas utama',
                'category' => 'Energy',
                'description' => 'Template visual untuk dashboard panel beban besar dengan fokus ke area mesin, utilitas, dan distribusi daya utama.',
                'location' => 'Gedung Produksi',
                'imageUrl' => 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
                'accent' => 'sky',
            ],
            [
                'title' => 'Listrik 1 Phase',
                'subtitle' => 'Sub panel kantor, ruang kerja, dan area servis',
                'category' => 'Sub Panel',
                'description' => 'Cocok untuk kebutuhan monitoring konsumsi harian, area kantor, dan visual panel yang lebih ringan.',
                'location' => 'Office Utility',
                'imageUrl' => 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
                'accent' => 'emerald',
            ],
            [
                'title' => 'Water Monitoring',
                'subtitle' => 'Flow meter untuk distribusi air dan kontrol kebocoran',
                'category' => 'Utilities',
                'description' => 'Dipakai untuk dashboard utilitas air dengan visual pipa distribusi, debit, dan monitoring kebocoran.',
                'location' => 'Distribusi Air',
                'imageUrl' => 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=1200&q=80',
                'accent' => 'amber',
            ],
            [
                'title' => 'Air Quality',
                'subtitle' => 'Kualitas udara, ventilasi, dan kepadatan partikel',
                'category' => 'Environment',
                'description' => 'Ideal untuk menampilkan kualitas udara, ventilasi area kerja, dan pengawasan lingkungan dalam satu tampilan.',
                'location' => 'Indoor Environment',
                'imageUrl' => 'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80',
                'accent' => 'sky',
            ],
        ];
    }

    private function resolveActiveTemplate(): ?DashboardTemplate
    {
        if (! Schema::hasTable('dashboard_templates')) {
            return null;
        }

        return DashboardTemplate::query()
            ->active()
            ->latest('id')
            ->first();
    }
}
