<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Expedientes documentales (presupuesto, contratos, proyectos, eventos…).
 * Todo es configurable desde el panel: secciones, etapas (carpetas de documentos), tipos y los nombres
 * de los campos de cada sección. Nada de esto está fijo en el código.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dossier_sections', function (Blueprint $t) {
            $t->id();
            $t->string('slug', 80)->unique();
            $t->string('name', 120);
            $t->text('description')->nullable();
            $t->string('icon', 40)->default('file');
            // Nombres de los campos del expediente en esta sección; si un nombre queda vacío, el campo no se usa.
            $t->string('label_code', 80)->nullable();
            $t->string('label_type', 80)->nullable();
            $t->string('label_counterpart', 80)->nullable();
            $t->string('label_amount', 80)->nullable();
            $t->string('label_start', 80)->nullable();
            $t->string('label_end', 80)->nullable();
            $t->unsignedInteger('sort')->default(0);
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });
        Schema::create('dossier_stages', function (Blueprint $t) {
            $t->id();
            $t->foreignId('section_id')->constrained('dossier_sections')->cascadeOnDelete();
            $t->string('name', 150);
            $t->text('description')->nullable();
            $t->boolean('is_optional')->default(false);
            $t->unsignedInteger('sort')->default(0);
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });
        Schema::create('dossier_types', function (Blueprint $t) {
            $t->id();
            $t->foreignId('section_id')->constrained('dossier_sections')->cascadeOnDelete();
            $t->string('name', 150);
            $t->unsignedInteger('sort')->default(0);
            $t->boolean('is_active')->default(true);
            $t->timestamps();
        });
        Schema::create('dossiers', function (Blueprint $t) {
            $t->id();
            $t->foreignId('section_id')->constrained('dossier_sections')->restrictOnDelete();
            $t->foreignId('type_id')->nullable()->constrained('dossier_types')->nullOnDelete();
            $t->string('title', 500);
            $t->string('code', 80)->nullable();
            $t->unsignedSmallInteger('year')->nullable();
            $t->string('counterpart', 255)->nullable();
            $t->decimal('amount', 18, 2)->nullable();
            $t->date('start_date')->nullable();
            $t->date('end_date')->nullable();
            $t->string('status', 20)->default('en_curso');
            $t->text('notes')->nullable();
            $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $t->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
            $t->index(['section_id', 'year']);
        });
        Schema::create('dossier_files', function (Blueprint $t) {
            $t->id();
            $t->foreignId('dossier_id')->constrained('dossiers')->cascadeOnDelete();
            $t->foreignId('stage_id')->nullable()->constrained('dossier_stages')->nullOnDelete();
            $t->foreignId('file_id')->constrained('files')->restrictOnDelete();
            $t->string('title', 255);
            $t->string('note', 500)->nullable();
            $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dossier_files');
        Schema::dropIfExists('dossiers');
        Schema::dropIfExists('dossier_types');
        Schema::dropIfExists('dossier_stages');
        Schema::dropIfExists('dossier_sections');
    }
};
