<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'message' => 'Birthday Quest API is running. Open the Angular application to play.'
]));
