<?php

namespace App\Http\Controllers;

use Inertia\Inertia;

class BreakdownController extends Controller
{
    public function index_voltage()
    {

        return Inertia::render('kantor/pme/main/breakdown/voltage/voltage');
    }

    public function index_current()
    {
        return Inertia::render('kantor/pme/main/breakdown/current/current');
    }

    //
}
