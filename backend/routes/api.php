
<?php

use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'app' => 'Birthday Quest',
        'edition' => "Ngoma's Edition",
    ]);
});

Route::get('/quest', function () {
    return response()->json([
        'title' => 'Birthday Quest',
        'subtitle' => 'The Magical Carnival',
        'guest' => 'Ngoma',
        'language' => 'fr',
        'messagesLanguage' => 'en',
        'attractions' => [
            [
                'id' => 'duck',
                'name' => 'La pêche aux canards',
                'subtitle' => 'Duck Fishing',
                'tickets' => 3,
            ],
            [
                'id' => 'balloons',
                'name' => 'Éclate-ballons',
                'subtitle' => 'Balloon Pop',
                'tickets' => 3,
            ],
            [
                'id' => 'wheel',
                'name' => 'La roue magique',
                'subtitle' => 'Wheel of Fortune',
                'tickets' => 3,
            ],
            [
                'id' => 'claw',
                'name' => 'La machine à cadeaux',
                'subtitle' => 'The Claw Machine',
                'tickets' => 3,
            ],
        ],
        'finalMessage' => [
            'title' => 'Happy Birthday, Ngoma! 💖',
            'english' => 'May your days be filled with laughter, little adventures, unexpected happiness and people who make life brighter. Keep being your funny, sweet and wonderfully chaotic self.',
            'french' => "Profite de ta journée, prends soin de toi et ne change pas… sauf si c'est pour devenir encore plus forte à la pêche aux canards. 😭",
        ],
    ]);
});
