<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lokasi;
use App\Models\User;
use App\Models\ValueSensor;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Symfony\Component\HttpFoundation\Response;

class MonitoringKwhApiController extends Controller
{
    public function hourlyPeaks(Request $request, Lokasi $lokasi): JsonResponse
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(401);
        }

        abort_unless($this->canViewLokasi($user, $lokasi), 403);

        $startOfDayJakarta = CarbonImmutable::now('Asia/Jakarta')->startOfDay();
        $endOfDayJakarta = $startOfDayJakarta->endOfDay();
        $driverName = ValueSensor::query()->getModel()->getConnection()->getDriverName();
        $hourExpression = match ($driverName) {
            'sqlite' => "CAST(strftime('%H', measured_at) AS INTEGER)",
            'pgsql' => 'EXTRACT(HOUR FROM measured_at)',
            default => 'HOUR(measured_at)',
        };

        $hourlyKwhPeaks = ValueSensor::query()
            ->where('lokasi_id', $lokasi->id)
            ->where('parameter', 'kwh_total')
            ->whereBetween('measured_at', [$startOfDayJakarta, $endOfDayJakarta])
            ->selectRaw("{$hourExpression} as hour, MAX(value) as peak_value")
            ->groupByRaw($hourExpression)
            ->orderByRaw($hourExpression)
            ->get()
            ->map(static fn ($row): array => [
                'hour' => (int) $row->hour,
                'value' => (float) $row->peak_value,
            ])
            ->values()
            ->all();

        return response()->json([
            'data' => $hourlyKwhPeaks,
        ]);
    }

    public function historyChart(Request $request, Lokasi $lokasi): JsonResponse
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(401);
        }

        abort_unless($this->canViewLokasi($user, $lokasi), 403);

        $startDateText = trim((string) $request->query('start_date', ''));
        $endDateText = trim((string) $request->query('end_date', ''));
        $detailLevel = trim((string) $request->query('detail_level', 'jam'));

        if (! in_array($detailLevel, ['jam', 'hari', 'menit'], true)) {
            return response()->json([
                'message' => 'detail_level harus jam, hari, atau menit.',
            ], 422);
        }

        if (
            ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $startDateText)
            || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $endDateText)
        ) {
            return response()->json([
                'message' => 'Format tanggal harus YYYY-MM-DD.',
            ], 422);
        }

        [$startDate, $endDate] = $this->resolveDateRange($startDateText, $endDateText);
        if ($endDate->lt($startDate)) {
            return response()->json([
                'message' => 'Tanggal akhir harus sama atau setelah tanggal mulai.',
            ], 422);
        }

        $bucketExpression = $this->resolveHistoryBucketExpression($detailLevel);
        $bucketAlias = 'bucket_label';
        $baseQuery = ValueSensor::query()
            ->where('lokasi_id', $lokasi->id)
            ->whereBetween('measured_at', [$startDate, $endDate]);

        if ($detailLevel === 'menit') {
            $hourText = trim((string) $request->query('hour', ''));

            if (! preg_match('/^\d{1,2}$/', $hourText) || (int) $hourText < 0 || (int) $hourText > 23) {
                return response()->json([
                    'message' => 'hour harus angka 0 sampai 23 untuk detail menit.',
                ], 422);
            }

            $baseQuery->whereRaw($this->resolveHistoryHourExpression().' = ?', [(int) $hourText]);
        }

        $parameterMetadata = $this->resolveParameterMetadata($baseQuery);
        $availableParameters = $parameterMetadata['available'];

        $requestedParametersText = trim((string) $request->query('parameters', ''));
        $requestedParameters = $requestedParametersText === ''
            ? []
            : collect(explode(',', $requestedParametersText))
                ->map(static fn ($parameter): string => trim((string) $parameter))
                ->filter(static fn (string $parameter): bool => $parameter !== '')
                ->values()
                ->all();

        $defaultParameter = $availableParameters[0] ?? null;

        $selectedParameters = collect($requestedParameters)
            ->filter(static fn (string $parameter): bool => in_array($parameter, $availableParameters, true))
            ->values()
            ->all();

        if (count($selectedParameters) === 0 && $defaultParameter !== null) {
            $selectedParameters = [$defaultParameter];
        }

        if (count($selectedParameters) === 0) {
            return response()->json([
                'data' => [],
                'parameters' => [
                    'available' => $availableParameters,
                    'selected' => [],
                    'units' => $parameterMetadata['units'],
                ],
            ]);
        }

        if ($detailLevel === 'menit') {
            $rawRows = (clone $baseQuery)
                ->whereIn('parameter', $selectedParameters)
                ->selectRaw("{$bucketExpression} as {$bucketAlias}, parameter, MAX(value) as chart_value")
                ->groupByRaw($bucketExpression)
                ->groupBy('parameter')
                ->orderBy($bucketAlias)
                ->get();
        } else {
            $rawRows = (clone $baseQuery)
                ->whereIn('parameter', $selectedParameters)
                ->selectRaw("{$bucketExpression} as {$bucketAlias}, parameter, value as chart_value, ROW_NUMBER() OVER (PARTITION BY {$bucketExpression}, parameter ORDER BY measured_at DESC, id DESC) as bucket_rank");

            $rawRows = ValueSensor::query()
                ->fromSub($rawRows->toBase(), 'ranked_history_values')
                ->where('bucket_rank', 1)
                ->orderBy($bucketAlias)
                ->get();
        }

        $labels = collect($rawRows)
            ->map(static fn ($row): string => (string) $row->{$bucketAlias})
            ->unique()
            ->values()
            ->all();

        $valueMap = [];
        foreach ($rawRows as $row) {
            $label = (string) $row->{$bucketAlias};
            $parameter = (string) $row->parameter;
            $valueMap[$label][$parameter] = (float) $row->chart_value;
        }

        $chartData = collect($labels)->map(static function (string $label) use ($selectedParameters, $valueMap): array {
            $values = [];
            foreach ($selectedParameters as $parameter) {
                $values[$parameter] = $valueMap[$label][$parameter] ?? null;
            }

            return [
                'label' => $label,
                'values' => $values,
            ];
        })->all();

        return response()->json([
            'data' => $chartData,
            'parameters' => [
                'available' => $availableParameters,
                'selected' => $selectedParameters,
                'units' => $parameterMetadata['units'],
            ],
        ]);
    }

    public function historyTable(Request $request, Lokasi $lokasi): JsonResponse
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(401);
        }

        abort_unless($this->canViewLokasi($user, $lokasi), 403);

        $startDateText = trim((string) $request->query('start_date', ''));
        $endDateText = trim((string) $request->query('end_date', ''));
        $perPage = (int) $request->query('per_page', 12);
        $page = max(1, (int) $request->query('page', 1));
        $perPage = max(5, min(50, $perPage));

        if (
            ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $startDateText)
            || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $endDateText)
        ) {
            return response()->json([
                'message' => 'Format tanggal harus YYYY-MM-DD.',
            ], 422);
        }

        [$startDate, $endDate] = $this->resolveDateRange($startDateText, $endDateText);

        if ($endDate->lt($startDate)) {
            return response()->json([
                'message' => 'Tanggal akhir harus sama atau setelah tanggal mulai.',
            ], 422);
        }

        return response()->json(
            $this->buildTableData($lokasi->id, $startDate, $endDate, $perPage, $page),
        );
    }

    public function historyExport(Request $request, Lokasi $lokasi): Response
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(401);
        }

        abort_unless($this->canViewLokasi($user, $lokasi), 403);

        $startDateText = trim((string) $request->query('start_date', ''));
        $endDateText = trim((string) $request->query('end_date', ''));
        $format = strtolower(trim((string) $request->query('format', 'csv')));

        if (
            ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $startDateText)
            || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $endDateText)
        ) {
            return response()->json([
                'message' => 'Format tanggal harus YYYY-MM-DD.',
            ], 422);
        }

        if (! in_array($format, ['csv', 'excel'], true)) {
            return response()->json([
                'message' => 'Format export harus csv atau excel.',
            ], 422);
        }

        [$startDate, $endDate] = $this->resolveDateRange($startDateText, $endDateText);

        if ($endDate->lt($startDate)) {
            return response()->json([
                'message' => 'Tanggal akhir harus sama atau setelah tanggal mulai.',
            ], 422);
        }

        $fileBaseName = sprintf(
            'history-%s-%s-to-%s',
            $lokasi->slug,
            $startDateText,
            $endDateText,
        );
        $requestedParametersText = trim((string) $request->query('parameters', ''));
        $requestedParameters = $requestedParametersText === ''
            ? []
            : collect(explode(',', $requestedParametersText))
                ->map(static fn ($parameter): string => trim((string) $parameter))
                ->filter(static fn (string $parameter): bool => $parameter !== '')
                ->values()
                ->all();

        $parameterMetadata = $this->resolveParameterMetadata(
            $this->baseFilteredQuery($lokasi->id, $startDate, $endDate),
        );
        $availableParameters = $parameterMetadata['available'];

        $selectedParameters = collect($requestedParameters)
            ->filter(static fn (string $parameter): bool => in_array($parameter, $availableParameters, true))
            ->values()
            ->all();

        if (count($selectedParameters) === 0 && count($availableParameters) > 0) {
            $selectedParameters = [$availableParameters[0]];
        }

        $query = $this->buildExportQuery($lokasi->id, $startDate, $endDate, $selectedParameters);

        if ($format === 'csv') {
            return response()->streamDownload(function () use ($query): void {
                $handle = fopen('php://output', 'wb');
                if (! is_resource($handle)) {
                    return;
                }

                fputcsv($handle, ['measured_at', 'parameter', 'value', 'satuan']);

                (clone $query)->chunkById(2000, static function ($records) use ($handle): void {
                    foreach ($records as $record) {
                        fputcsv($handle, [
                            (string) $record->measured_at,
                            (string) $record->parameter,
                            (string) $record->value,
                            (string) ($record->satuan ?? ''),
                        ]);
                    }
                });

                fclose($handle);
            }, "{$fileBaseName}.csv", [
                'Content-Type' => 'text/csv; charset=UTF-8',
            ]);
        }

        if ($format === 'excel') {
            return response()->streamDownload(function () use ($query): void {
                echo '<?xml version="1.0" encoding="UTF-8"?>';
                echo '<?mso-application progid="Excel.Sheet"?>';
                echo '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">';
                echo '<Worksheet ss:Name="History"><Table>';
                echo '<Row>';
                echo '<Cell><Data ss:Type="String">measured_at</Data></Cell>';
                echo '<Cell><Data ss:Type="String">parameter</Data></Cell>';
                echo '<Cell><Data ss:Type="String">value</Data></Cell>';
                echo '<Cell><Data ss:Type="String">satuan</Data></Cell>';
                echo '</Row>';

                (clone $query)->chunkById(1500, static function ($records): void {
                    foreach ($records as $record) {
                        $measuredAt = htmlspecialchars((string) $record->measured_at, ENT_XML1 | ENT_QUOTES, 'UTF-8');
                        $parameter = htmlspecialchars((string) $record->parameter, ENT_XML1 | ENT_QUOTES, 'UTF-8');
                        $satuan = htmlspecialchars((string) ($record->satuan ?? ''), ENT_XML1 | ENT_QUOTES, 'UTF-8');
                        $valueType = is_numeric((string) $record->value) ? 'Number' : 'String';
                        $value = htmlspecialchars((string) $record->value, ENT_XML1 | ENT_QUOTES, 'UTF-8');

                        echo '<Row>';
                        echo '<Cell><Data ss:Type="String">'.$measuredAt.'</Data></Cell>';
                        echo '<Cell><Data ss:Type="String">'.$parameter.'</Data></Cell>';
                        echo '<Cell><Data ss:Type="'.$valueType.'">'.$value.'</Data></Cell>';
                        echo '<Cell><Data ss:Type="String">'.$satuan.'</Data></Cell>';
                        echo '</Row>';
                    }
                });

                echo '</Table></Worksheet></Workbook>';
            }, "{$fileBaseName}.xls", [
                'Content-Type' => 'application/vnd.ms-excel; charset=UTF-8',
            ]);
        }

        return response()->json([
            'message' => 'Format export tidak didukung.',
        ], 422);
    }

    /**
     * @param  array<int, string>  $selectedParameters
     */
    private function buildExportQuery(int $lokasiId, CarbonImmutable $startDate, CarbonImmutable $endDate, array $selectedParameters): Builder
    {
        $query = $this->baseFilteredQuery($lokasiId, $startDate, $endDate)
            ->select(['id', 'measured_at', 'parameter', 'value', 'satuan'])
            ->orderBy('id');

        if (count($selectedParameters) > 0) {
            $query->whereIn('parameter', $selectedParameters);
        }

        return $query;
    }

    private function baseFilteredQuery(int $lokasiId, CarbonImmutable $startDate, CarbonImmutable $endDate): Builder
    {
        return ValueSensor::query()
            ->where('lokasi_id', $lokasiId)
            ->whereBetween('measured_at', [$startDate, $endDate]);
    }

    /**
     * @return array{available: array<int, string>, units: array<string, string>}
     */
    private function resolveParameterMetadata(Builder $baseQuery): array
    {
        $rows = (clone $baseQuery)
            ->whereNotNull('parameter')
            ->selectRaw('parameter, MAX(COALESCE(satuan, \'\')) as satuan')
            ->groupBy('parameter')
            ->orderBy('parameter')
            ->get();

        $availableParameters = $rows
            ->pluck('parameter')
            ->map(static fn ($parameter): string => trim((string) $parameter))
            ->filter(static fn (string $parameter): bool => $parameter !== '')
            ->values()
            ->all();

        $units = $rows
            ->mapWithKeys(static function ($row): array {
                $parameter = trim((string) $row->parameter);

                if ($parameter === '') {
                    return [];
                }

                return [$parameter => trim((string) $row->satuan)];
            })
            ->filter(static fn (string $unit): bool => $unit !== '')
            ->all();

        return [
            'available' => $availableParameters,
            'units' => $units,
        ];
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
     *         total: int
     *     }
     * }
     */
    private function buildTableData(int $lokasiId, CarbonImmutable $startDate, CarbonImmutable $endDate, int $perPage, int $page): array
    {
        $baseQuery = $this->baseFilteredQuery($lokasiId, $startDate, $endDate);

        $parameterMetadata = $this->resolveParameterMetadata($baseQuery);
        $columns = $parameterMetadata['available'];
        $units = $parameterMetadata['units'];

        $allTimestamps = (clone $baseQuery)
            ->select('measured_at')
            ->distinct()
            ->orderByDesc('measured_at')
            ->pluck('measured_at')
            ->map(static fn ($measuredAt): string => (string) $measuredAt)
            ->values()
            ->all();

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
                ],
            ];
        }

        $records = (clone $baseQuery)
            ->whereIn('measured_at', $timestamps)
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
            ],
        ];
    }

    /**
     * @return array{0: CarbonImmutable, 1: CarbonImmutable}
     */
    private function resolveDateRange(string $startDateText, string $endDateText): array
    {
        return [
            CarbonImmutable::createFromFormat('Y-m-d', $startDateText, 'Asia/Jakarta')->startOfDay(),
            CarbonImmutable::createFromFormat('Y-m-d', $endDateText, 'Asia/Jakarta')->endOfDay(),
        ];
    }

    private function resolveHistoryBucketExpression(string $detailLevel): string
    {
        $driverName = ValueSensor::query()->getModel()->getConnection()->getDriverName();

        if ($driverName === 'sqlite') {
            if ($detailLevel === 'menit') {
                return "strftime('%Y-%m-%d %H:%M:00', measured_at)";
            }

            if ($detailLevel === 'hari') {
                return "strftime('%Y-%m-%d', measured_at)";
            }

            return "strftime('%Y-%m-%d %H:00:00', measured_at)";
        }

        if ($driverName === 'pgsql') {
            if ($detailLevel === 'menit') {
                return "to_char(date_trunc('minute', measured_at), 'YYYY-MM-DD HH24:MI:00')";
            }

            if ($detailLevel === 'hari') {
                return "to_char(date_trunc('day', measured_at), 'YYYY-MM-DD')";
            }

            return "to_char(date_trunc('hour', measured_at), 'YYYY-MM-DD HH24:00:00')";
        }

        if ($detailLevel === 'menit') {
            return "DATE_FORMAT(measured_at, '%Y-%m-%d %H:%i:00')";
        }

        if ($detailLevel === 'hari') {
            return "DATE_FORMAT(measured_at, '%Y-%m-%d')";
        }

        return "DATE_FORMAT(measured_at, '%Y-%m-%d %H:00:00')";
    }

    private function resolveHistoryHourExpression(): string
    {
        $driverName = ValueSensor::query()->getModel()->getConnection()->getDriverName();

        if ($driverName === 'sqlite') {
            return "CAST(strftime('%H', measured_at) AS INTEGER)";
        }

        if ($driverName === 'pgsql') {
            return 'EXTRACT(HOUR FROM measured_at)';
        }

        return 'HOUR(measured_at)';
    }

    private function canViewLokasi(User $user, Lokasi $lokasi): bool
    {
        return $user->canViewLokasi($lokasi);
    }
}
