<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'app')->name('home');

Route::inertia('/{any}', 'app')
    ->where('any', '^(?!api|sanctum|up).*$')
    ->name('spa');
