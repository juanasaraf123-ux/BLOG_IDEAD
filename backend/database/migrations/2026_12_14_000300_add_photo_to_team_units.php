<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Foto de cada dependencia del Equipo IDEAD (tarjeta del inicio y página Sobre el IDEAD). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('team_units', function (Blueprint $table) {
            $table->foreignId('photo_file_id')->nullable()->after('link')->constrained('files')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('team_units', function (Blueprint $table) {
            $table->dropConstrainedForeignId('photo_file_id');
        });
    }
};
