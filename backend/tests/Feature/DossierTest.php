<?php

namespace Tests\Feature;

use App\Models\DossierSection;
use Database\Seeders\DossierCatalogSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/** Expedientes de presupuesto: permisos por rol, carga y descarga de documentos y configuración editable. */
class DossierTest extends IdeadTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DossierCatalogSeeder::class);
        Storage::fake('local');
    }

    private function pdf(string $name = 'contrato.pdf'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
    }

    public function test_presupuesto_manages_dossiers_and_direccion_only_consults(): void
    {
        $budget = $this->userWithRole('caja_menor');
        $boss = $this->userWithRole('director');
        $comms = $this->userWithRole('comunicaciones');
        $section = DossierSection::where('slug', 'contratos')->firstOrFail();
        $stage = $section->stages()->first();

        $id = $this->actingAs($budget)->postJson('/api/admin/v1/dossiers', [
            'section_id' => $section->id, 'type_id' => $section->types()->value('id'), 'title' => 'Servicio de auxiliar de enfermería',
            'code' => '451-2026', 'year' => 2026, 'counterpart' => 'Empresa de ejemplo', 'amount' => 313988455,
        ])->assertCreated()->json('id');

        $fid = $this->actingAs($budget)->post("/api/admin/v1/dossiers/$id/files", ['file' => $this->pdf(), 'stage_id' => $stage->id], ['Accept' => 'application/json'])
            ->assertCreated()->json('id');
        // Archivo con contenido peligroso o extensión no permitida: rechazado.
        $this->actingAs($budget)->post("/api/admin/v1/dossiers/$id/files", ['file' => UploadedFile::fake()->createWithContent('virus.exe', 'MZ...')], ['Accept' => 'application/json'])
            ->assertStatus(422);

        $show = $this->actingAs($boss)->getJson("/api/admin/v1/dossiers/$id")->assertOk();
        $this->assertSame(1, $show->json('files_count'));
        $this->assertSame($stage->id, $show->json('files.0.stage_id'));
        $this->actingAs($boss)->get("/api/admin/v1/dossier-files/$fid/download")->assertOk();
        // La Dirección consulta pero no modifica.
        $this->actingAs($boss)->post("/api/admin/v1/dossiers/$id/files", ['file' => $this->pdf()], ['Accept' => 'application/json'])->assertForbidden();
        $this->actingAs($boss)->deleteJson("/api/admin/v1/dossier-files/$fid")->assertForbidden();
        $this->actingAs($boss)->putJson("/api/admin/v1/dossiers/$id", ['title' => 'Otro'])->assertForbidden();
        // Comunicaciones no ve los expedientes.
        $this->actingAs($comms)->getJson('/api/admin/v1/dossiers')->assertForbidden();
        $this->actingAs($comms)->get("/api/admin/v1/dossier-files/$fid/download", ['Accept' => 'application/json'])->assertForbidden();

        // Borrar el documento elimina también el archivo guardado.
        $path = \App\Models\DossierFile::find($fid)->file->path;
        $this->actingAs($budget)->deleteJson("/api/admin/v1/dossier-files/$fid")->assertNoContent();
        Storage::disk('local')->assertMissing($path);
        $this->assertDatabaseHas('audit_logs', ['action' => 'dossier.file_download']);
    }

    public function test_sections_stages_and_types_are_configurable_from_the_panel(): void
    {
        $budget = $this->userWithRole('caja_menor');
        $sid = $this->actingAs($budget)->postJson('/api/admin/v1/dossier-sections', ['name' => 'Convenios', 'label_code' => 'Número de convenio'])
            ->assertCreated()->json('id');
        $this->actingAs($budget)->postJson('/api/admin/v1/dossier-stages', ['section_id' => $sid, 'name' => 'Minuta'])->assertCreated();
        $this->actingAs($budget)->postJson('/api/admin/v1/dossier-types', ['section_id' => $sid, 'name' => 'Marco'])->assertCreated();
        $sec = $this->actingAs($budget)->getJson("/api/admin/v1/dossier-sections/$sid")->assertOk();
        $this->assertSame('convenios', $sec->json('slug'));
        $this->assertSame('Minuta', $sec->json('stages.0.name'));
        // Una sección con expedientes no se puede borrar (se desactiva).
        $this->actingAs($budget)->postJson('/api/admin/v1/dossiers', ['section_id' => $sid, 'title' => 'Convenio X'])->assertCreated();
        $this->actingAs($budget)->deleteJson("/api/admin/v1/dossier-sections/$sid")->assertStatus(422);
    }

    public function test_comunicaciones_chooses_home_card_images(): void
    {
        Storage::fake('public');
        $comms = $this->userWithRole('comunicaciones');
        $budget = $this->userWithRole('caja_menor');
        $img = $this->actingAs($comms)->post('/api/admin/v1/uploads/image', ['file' => UploadedFile::fake()->image('cuadro.png', 400, 300)], ['Accept' => 'application/json'])
            ->assertCreated()->json('id');
        $this->actingAs($budget)->putJson('/api/admin/v1/home-images', ['home_card_events_file_id' => $img])->assertForbidden();
        $this->actingAs($comms)->putJson('/api/admin/v1/home-images', ['home_card_events_file_id' => $img])->assertOk()
            ->assertJsonPath('home_card_events_file_id.id', $img);
        $this->getJson('/api/public/v1/site')->assertOk()->assertJsonPath('settings.home_card_events_url', fn ($u) => is_string($u) && $u !== '');
    }
}
