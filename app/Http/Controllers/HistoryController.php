<?php

namespace App\Http\Controllers;

use App\Models\Lokasi;
use App\Models\ValueSensor;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Inertia\Inertia;
use Inertia\Response;

class HistoryController extends Controller
{
    public function index(Request $request, Lokasi $lokasi): Response
    {
        $startDate = trim((string) $request->query('start_date', ''));
        $endDate = trim((string) $request->query('end_date', ''));
        $detailLevel = trim((string) $request->query('detail_level', ''));
        $detailLevel = in_array($detailLevel, ['jam', 'hari'], true)
            ? $detailLevel
            : 'jam';
        $hasDateFilter = $startDate !== '' && $endDate !== '';
        $page = max(1, (int) $request->query('page', 1));
        $sortBy = trim((string) $request->query('sort_by', 'measured_at'));
        $sortDir = strtolower(trim((string) $request->query('sort_dir', 'desc')));
        $sortDir = in_array($sortDir, ['asc', 'desc'], true) ? $sortDir : 'desc';
        $tableData = null;

        if ($hasDateFilter && $this->isValidDateRange($startDate, $endDate)) {
            [$startAt, $endAt] = $this->resolveDateRange($startDate, $endDate);
            $tableData = $this->buildTableData($lokasi->id, $startAt, $endAt, 12, $page, $sortBy, $sortDir);
        }

        return Inertia::render('v2/kantor/pme/history', [
            'headerName' => 'History',
            'lokasiName' => $lokasi->nama_lokasi,
            'lokasiSlug' => $lokasi->slug,
            'filters' => [
                'start_date' => $startDate !== '' ? $startDate : null,
                'end_date' => $endDate !== '' ? $endDate : null,
                'detail_level' => $detailLevel,
                'sort_by' => $sortBy !== '' ? $sortBy : 'measured_at',
                'sort_dir' => $sortDir,
            ],
            'showData' => $hasDateFilter,
            'tableData' => $tableData,
        ]);
    }

    /**
     * @return array{0: CarbonImmutable, 1: CarbonImmutable}
     */
    private function resolveDateRange(string $startDate, string $endDate): array
    {
        return [
            CarbonImmutable::createFromFormat('Y-m-d', $startDate, 'Asia/Jakarta')->startOfDay(),
            CarbonImmutable::createFromFormat('Y-m-d', $endDate, 'Asia/Jakarta')->endOfDay(),
        ];
    }

    private function isValidDateRange(string $startDate, string $endDate): bool
    {
        if (
            ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $startDate)
            || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $endDate)
        ) {
            return false;
        }

        $startAt = CarbonImmutable::createFromFormat('Y-m-d', $startDate, 'Asia/Jakarta')->startOfDay();
        $endAt = CarbonImmutable::createFromFormat('Y-m-d', $endDate, 'Asia/Jakarta')->endOfDay();

        if (! $startAt instanceof CarbonInterface || ! $endAt instanceof CarbonInterface) {
            return false;
        }

        return ! $endAt->lt($startAt);
    }

    private function baseFilteredQuery(int $lokasiId, CarbonImmutable $startAt, CarbonImmutable $endAt): Builder
    {
        return ValueSensor::query()
            ->where('lokasi_id', $lokasiId)
            ->whereBetween('measured_at', [$startAt, $endAt]);
    }

    /**
     * @return array{
     *     columns: array<int, string>,
     *     units: array<string, string>,
     *     data: array<int, array{measured_at: string, values: array<string, float|null>}>,
     *     meta: array{
     *         current_page: int,
     *         last_page: int,
     *         per_page: int,
     *         total: int,
     *         available_dates: array<int, string>,
     *         sort_by: string,
     *         sort_dir: string
     *     }
     * }
     */
    private function buildTableData(int $lokasiId, CarbonImmutable $startAt, CarbonImmutable $endAt, int $perPage, int $page, string $sortBy, string $sortDir): array
    {
        $baseQuery = $this->baseFilteredQuery($lokasiId, $startAt, $endAt);

        $columns = (clone $baseQuery)
            ->whereNotNull('parameter')
            ->select('parameter')
            ->distinct()
            ->orderBy('parameter')
            ->pluck('parameter')
            ->map(static fn ($parameter): string => trim((string) $parameter))
            ->filter(static fn (string $parameter): bool => $parameter !== '')
            ->values()
            ->all();

        $sortBy = in_array($sortBy, $columns, true) ? $sortBy : 'measured_at';
        $sortDir = in_array($sortDir, ['asc', 'desc'], true) ? $sortDir : 'desc';

        $units = (clone $baseQuery)
            ->selectRaw('parameter, MAX(COALESCE(satuan, \'\')) as satuan')
            ->groupBy('parameter')
            ->pluck('satuan', 'parameter')
            ->mapWithKeys(static fn ($satuan, $parameter): array => [
                (string) $parameter => trim((string) $satuan),
            ])
            ->all();

        $allTimestamps = (clone $baseQuery)
            ->select('measured_at')
            ->distinct()
            ->pluck('measured_at')
            ->map(static fn ($measuredAt): string => (string) $measuredAt)
            ->values()
            ->all();
        $availableDates = collect($allTimestamps)
            ->map(static fn (string $measuredAt): string => substr($measuredAt, 0, 10))
            ->filter(static fn (string $date): bool => preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) === 1)
            ->unique()
            ->sortDesc()
            ->values()
            ->all();

        $records = (clone $baseQuery)
            ->whereIn('parameter', $columns)
            ->select(['measured_at', 'parameter', 'value'])
            ->orderByDesc('measured_at')
            ->get();

        $valueMap = [];
        foreach ($records as $record) {
            $timeKey = (string) $record->measured_at;
            $parameterKey = (string) $record->parameter;
            $value = (float) $record->value;

            if (
                ! isset($valueMap[$timeKey][$parameterKey])
                || $value > $valueMap[$timeKey][$parameterKey]
            ) {
                $valueMap[$timeKey][$parameterKey] = $value;
            }
        }

        usort($allTimestamps, static function (string $leftTimestamp, string $rightTimestamp) use ($sortBy, $sortDir, $valueMap): int {
            if ($sortBy === 'measured_at') {
                return $sortDir === 'asc'
                    ? strcmp($leftTimestamp, $rightTimestamp)
                    : strcmp($rightTimestamp, $leftTimestamp);
            }

            $leftValue = $valueMap[$leftTimestamp][$sortBy] ?? null;
            $rightValue = $valueMap[$rightTimestamp][$sortBy] ?? null;

            if ($leftValue === null && $rightValue === null) {
                return strcmp($rightTimestamp, $leftTimestamp);
            }

            if ($leftValue === null) {
                return 1;
            }

            if ($rightValue === null) {
                return -1;
            }

            $comparison = $leftValue <=> $rightValue;
            if ($comparison === 0) {
                return strcmp($rightTimestamp, $leftTimestamp);
            }

            return $sortDir === 'asc' ? $comparison : -$comparison;
        });

        $total = count($allTimestamps);
        $lastPage = max(1, (int) ceil($total / $perPage));
        $safePage = min(max(1, $page), $lastPage);
        $timestamps = array_slice($allTimestamps, ($safePage - 1) * $perPage, $perPage);
        $timestampPaginator = new LengthAwarePaginator(
            $timestamps,
            $total,
            $perPage,
            $safePage,
            [
                'path' => LengthAwarePaginator::resolveCurrentPath(),
                'pageName' => 'page',
                'query' => request()->query(),
            ],
        );

        if (count($timestamps) === 0) {
            return [
                'columns' => $columns,
                'units' => $units,
                'data' => [],
                'meta' => [
                    'current_page' => $timestampPaginator->currentPage(),
                    'last_page' => $timestampPaginator->lastPage(),
                    'per_page' => $timestampPaginator->perPage(),
                    'total' => $timestampPaginator->total(),
                    'available_dates' => $availableDates,
                    'sort_by' => $sortBy,
                    'sort_dir' => $sortDir,
                ],
            ];
        }

        $rows = collect($timestamps)->map(static function (string $timestamp) use ($columns, $valueMap): array {
            $values = [];
            foreach ($columns as $column) {
                $values[$column] = $valueMap[$timestamp][$column] ?? null;
            }

            return [
                'measured_at' => $timestamp,
                'values' => $values,
            ];
        })->all();

        return [
            'columns' => $columns,
            'units' => $units,
            'data' => $rows,
            'meta' => [
                'current_page' => $timestampPaginator->currentPage(),
                'last_page' => $timestampPaginator->lastPage(),
                'per_page' => $timestampPaginator->perPage(),
                'total' => $timestampPaginator->total(),
                'available_dates' => $availableDates,
                'sort_by' => $sortBy,
                'sort_dir' => $sortDir,
            ],
        ];
    }
}
