<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Power;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DetailControllerApi extends Controller
{
    //
    private function buildVoltageQuery(Request $request): Builder
    {
        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', 'all');
        $rangeActive = $request->boolean('rangeActive', false);
        $startDate = (string) $request->input('startDate', '');
        $startTime = (string) $request->input('startTime', '');
        $endDate = (string) $request->input('endDate', '');
        $endTime = (string) $request->input('endTime', '');

        $query = Power::query();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('voltage', 'like', "%{$search}%")
                    ->orWhere('created_at', 'like', "%{$search}%");
            });
        }

        if ($status === 'low') {
            $query->where('voltage', '<', 220);
        } elseif ($status === 'high') {
            $query->where('voltage', '>', 230);
        } elseif ($status === 'normal') {
            $query->whereBetween('voltage', [220, 230]);
        }

        if (
            $rangeActive &&
            $startDate !== '' &&
            $startTime !== '' &&
            $endDate !== '' &&
            $endTime !== ''
        ) {
            $query->whereBetween('created_at', [
                "{$startDate} {$startTime}:00",
                "{$endDate} {$endTime}:00",
            ]);
        }

        return $query;
    }

    public function index_detail_voltage(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', 'all');
        $sortBy = (string) $request->input('sortBy', 'time');
        $sortDir = (string) $request->input('sortDir', 'asc');
        $perPage = (int) $request->input('perPage', 8);
        $page = (int) $request->input('page', 1);
        $rangeActive = $request->boolean('rangeActive', false);
        $startDate = (string) $request->input('startDate', '');
        $startTime = (string) $request->input('startTime', '');
        $endDate = (string) $request->input('endDate', '');
        $endTime = (string) $request->input('endTime', '');
        $statusData = (string) $request->input('status_data', '');

        $query = $this->buildVoltageQuery($request);

        if ($sortBy === 'voltage') {
            $query->orderBy('voltage', $sortDir);
        } elseif ($sortBy === 'status') {
            $query->orderByRaw(
                "case when voltage < 220 then 1 when voltage > 230 then 3 else 2 end {$sortDir}"
            );
        } else {
            $query->orderBy('created_at', $sortDir);
        }

        $data = (clone $query)
            ->select(['id', 'voltage', 'current', 'power', 'created_at', 'updated_at'])
            ->paginate(max($perPage, 1), ['*'], 'page', max($page, 1))
            ->withQueryString();

        // if ($statusData === 'abnormal') {
        //     $abnormalData = (clone $query)
        //         ->where(function ($q) {
        //             $q->where('voltage', '<', 220)
        //                 ->orWhere('voltage', '>', 230);
        //         })
        //         ->select(['id', 'voltage', 'current', 'power', 'created_at', 'updated_at'])
        //         ->paginate(max($perPage, 1), ['*'], 'page', max($page, 1))
        //         ->withQueryString();

        //     $data = $abnormalData;
        // }

        return response()->json([
            'message' => 'API Detail Voltage Endpoint',
            'data' => $data,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'sortBy' => $sortBy,
                'sortDir' => $sortDir,
                'perPage' => $perPage,
                'rangeActive' => $rangeActive,
                'startDate' => $startDate,
                'startTime' => $startTime,
                'endDate' => $endDate,
                'endTime' => $endTime,
            ],
        ]);
    }

    public function chart_data(Request $request)
    {
        $statusData = (string) $request->input('status_data', '');
        $range = (string) $request->input('range', '1d');

        $query = $this->buildVoltageQuery($request);
        $maxCreatedAt = (clone $query)->max('created_at');
        if (! $maxCreatedAt) {
            return response()->json([
                'message' => 'API Detail Voltage Chart Endpoint',
                'chart' => [],
                'filters' => [
                    'search' => trim((string) $request->input('search', '')),
                    'status' => (string) $request->input('status', 'all'),
                    'rangeActive' => $request->boolean('rangeActive', false),
                    'startDate' => (string) $request->input('startDate', ''),
                    'startTime' => (string) $request->input('startTime', ''),
                    'endDate' => (string) $request->input('endDate', ''),
                    'endTime' => (string) $request->input('endTime', ''),
                    'range' => $range,
                ],
            ]);
        }

        $endAt = Carbon::parse($maxCreatedAt);
        if ($range === '1w') {
            $startAt = $endAt->copy()->subWeek();
            $bucket = 'day';
        } elseif ($range === '1m') {
            $startAt = $endAt->copy()->subMonth();
            $bucket = 'day';
        } elseif ($range === '1y') {
            $startAt = $endAt->copy()->subYear();
            $bucket = 'month';
        } else {
            $startAt = $endAt->copy()->subDay();
            $bucket = 'hour';
        }
        $query->whereBetween('created_at', [$startAt, $endAt]);
        $driver = DB::connection()->getDriverName();
        if ($bucket === 'month') {
            if ($driver === 'sqlite') {
                $bucketExpr = "strftime('%Y-%m-01 00:00:00', created_at)";
            } elseif ($driver === 'pgsql') {
                $bucketExpr = "to_char(created_at, 'YYYY-MM-01 00:00:00')";
            } else {
                $bucketExpr = "DATE_FORMAT(created_at, '%Y-%m-01 00:00:00')";
            }
        } elseif ($bucket === 'day') {
            if ($driver === 'sqlite') {
                $bucketExpr = "strftime('%Y-%m-%d 00:00:00', created_at)";
            } elseif ($driver === 'pgsql') {
                $bucketExpr = "to_char(created_at, 'YYYY-MM-DD 00:00:00')";
            } else {
                $bucketExpr = "DATE_FORMAT(created_at, '%Y-%m-%d 00:00:00')";
            }
        } else {
            if ($driver === 'sqlite') {
                $bucketExpr = "strftime('%Y-%m-%d %H:00:00', created_at)";
            } elseif ($driver === 'pgsql') {
                $bucketExpr = "to_char(created_at, 'YYYY-MM-DD HH24:00:00')";
            } else {
                $bucketExpr = "DATE_FORMAT(created_at, '%Y-%m-%d %H:00:00')";
            }
        }
        $bucketRaw = DB::raw($bucketExpr);
        $chart = $query
            ->selectRaw(
                "MIN(id) as id, {$bucketExpr} as created_at, AVG(voltage) as voltage"
            )
            ->groupBy($bucketRaw)
            ->orderBy($bucketRaw, 'asc')
            ->get();

        return response()->json([
            'message' => 'API Detail Voltage Chart Endpoint',
            'chart' => $chart,
            'filters' => [
                'search' => trim((string) $request->input('search', '')),
                'status' => (string) $request->input('status', 'all'),
                'rangeActive' => $request->boolean('rangeActive', false),
                'startDate' => (string) $request->input('startDate', ''),
                'startTime' => (string) $request->input('startTime', ''),
                'endDate' => (string) $request->input('endDate', ''),
                'endTime' => (string) $request->input('endTime', ''),
                'range' => $range,
                'bucket' => $bucket,
            ],
        ]);
    }

    public function anomaly_data(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', 'all');
        $sortBy = (string) $request->input('sortBy', 'time');
        $sortDir = (string) $request->input('sortDir', 'asc');
        $perPage = (int) $request->input('perPage', 8);
        $page = (int) $request->input('page', 1);
        $rangeActive = $request->boolean('rangeActive', false);
        $startDate = (string) $request->input('startDate', '');
        $startTime = (string) $request->input('startTime', '');
        $endDate = (string) $request->input('endDate', '');
        $endTime = (string) $request->input('endTime', '');

        $query = $this->buildVoltageQuery($request);

        $query
            ->where(function ($q) {
                $q->where('voltage', '<', 220)
                    ->orWhere('voltage', '>', 230);
            });

        if ($sortBy === 'voltage') {
            $query->orderBy('voltage', $sortDir);
        } elseif ($sortBy === 'status') {
            $query->orderByRaw(
                "case when voltage < 220 then 1 when voltage > 230 then 3 else 2 end {$sortDir}"
            );
        } else {
            $query->orderBy('created_at', $sortDir);
        }

        $data = (clone $query)
            ->select(['id', 'voltage', 'current', 'power', 'created_at', 'updated_at'])
            ->paginate(max($perPage, 1), ['*'], 'page', max($page, 1))
            ->withQueryString();

        return response()->json([
            'message' => 'API Detail Voltage Anomaly Endpoint',
            'data' => $data,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'sortBy' => $sortBy,
                'sortDir' => $sortDir,
                'perPage' => $perPage,
                'rangeActive' => $rangeActive,
                'startDate' => $startDate,
                'startTime' => $startTime,
                'endDate' => $endDate,
                'endTime' => $endTime,
                'status_data' => 'abnormal',
            ],
        ]);
    }
}
