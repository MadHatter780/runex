<?php

namespace App\Http\Controllers;

use Illuminate\Routing\Controller;
use Inertia\Inertia;

class PerangkatController extends Controller
{
    public function index()
    {
        return Inertia::render('v2/kantor/pme/home', [
            'headerName' => 'Home',
        ]);
    }
    //
}
