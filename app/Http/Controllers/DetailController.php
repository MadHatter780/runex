<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Power;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class DetailController extends Controller
{

    public function index_detail_voltage(Request $request)
    {
        $search = trim((string) $request->input('search', ''));
        $status = (string) $request->input('status', 'all');
        $sortBy = (string) $request->input('sortBy', 'time');
        $sortDir = (string) $request->input('sortDir', 'asc');
        $perPage = (int) $request->input('perPage', 8);
        $rangeActive = $request->boolean('rangeActive', false);
        $startDate = (string) $request->input('startDate', '');
        $startTime = (string) $request->input('startTime', '');
        $endDate = (string) $request->input('endDate', '');
        $endTime = (string) $request->input('endTime', '');

        $query = Power::query();
        $chart = (clone $query)->get(['id', 'created_at', 'voltage']);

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
            $chart =  $query->whereBetween('created_at', [
                "{$startDate} {$startTime}:00",
                "{$endDate} {$endTime}:00",
            ]);
        }

        if ($sortBy === 'voltage') {
            $query->orderBy('voltage', $sortDir);
        } elseif ($sortBy === 'status') {
            $query->orderByRaw(
                "case when voltage < 220 then 1 when voltage > 230 then 3 else 2 end {$sortDir}"
            );
        } else {
            $query->orderBy('created_at', $sortDir);
        }
        $data = $query->paginate(max($perPage, 1))->withQueryString();
        return Inertia::render('kantor/pme/main/detail/voltage/voltage', [
            'data' => $data,
            'chart' => $chart,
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



    //
}
