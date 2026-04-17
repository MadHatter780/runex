<?php

namespace App\Http\Controllers;

use Inertia\Inertia;

class HomeController extends Controller
{
    public function index()
    {
        return Inertia::render('v2/kantor/pme/home', [
            'headerName' => 'Home',
        ]);
    }

    public function AdminIndex()
    {
        return Inertia::render('v2/kantor/pme/home', [
            'headerName' => 'Home',
        ]);
    }
    //
}
