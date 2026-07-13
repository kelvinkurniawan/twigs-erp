<?php

namespace App\Http\Controllers;

use Inertia\Inertia;

class KalkulatorController extends Controller
{
    public function index()
    {
        return Inertia::render('Kalkulator/Index');
    }
}
