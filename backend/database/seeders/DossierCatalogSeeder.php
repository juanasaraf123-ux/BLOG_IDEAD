<?php

namespace Database\Seeders;

use App\Models\DossierSection;
use Illuminate\Database\Seeder;

/**
 * Configuración INICIAL de los expedientes (presupuesto y caja menor). Es solo un punto de partida:
 * secciones, etapas, tipos y nombres de campos se cambian desde el panel (Configuración → Expedientes).
 * Si una sección ya existe, no se toca, para no borrar lo que el IDEAD haya ajustado.
 */
class DossierCatalogSeeder extends Seeder
{
    public function run(): void
    {
        $sections = [
            [
                'slug' => 'contratos', 'name' => 'Contratos', 'icon' => 'file', 'sort' => 1,
                'description' => 'Un expediente por contrato, con sus documentos por etapa. Se suben uno por uno.',
                'labels' => ['code' => 'Número de contrato', 'type' => 'Tipo de contrato', 'counterpart' => 'Contratista', 'amount' => 'Valor del contrato', 'start' => 'Fecha de inicio', 'end' => 'Fecha de terminación'],
                'stages' => [
                    ['Etapa precontractual', false], ['Etapa contractual', false], ['Documentación para pagos', false],
                    ['Acta de liquidación', false], ['Acta de adición', true],
                ],
                'types' => ['Prestación de servicios', 'Compraventa', 'Suministro', 'Obra', 'Consultoría', 'Arrendamiento', 'Interadministrativo', 'Otro'],
            ],
            [
                'slug' => 'proyectos', 'name' => 'Proyectos', 'icon' => 'project', 'sort' => 2,
                'description' => 'Formulación de proyectos y oficio de radicación.',
                'labels' => ['code' => 'Código del proyecto', 'type' => null, 'counterpart' => 'Responsable', 'amount' => 'Valor del proyecto', 'start' => 'Fecha de radicación', 'end' => null],
                'stages' => [['Formulación del proyecto', false], ['Oficio de radicación', false]],
                'types' => [],
            ],
            [
                'slug' => 'presupuesto', 'name' => 'Presupuesto', 'icon' => 'money', 'sort' => 3,
                'description' => 'Proyección presupuestal del IDEAD y plan anual de adquisiciones de cada vigencia.',
                'labels' => ['code' => null, 'type' => null, 'counterpart' => null, 'amount' => 'Valor total', 'start' => null, 'end' => null],
                'stages' => [['Proyección presupuestal IDEAD', false], ['Plan anual de adquisiciones', false]],
                'types' => [],
            ],
            [
                'slug' => 'eventos', 'name' => 'Eventos', 'icon' => 'calendar', 'sort' => 4,
                'description' => 'Evidencias de los eventos: grados, actividades culturales y demás.',
                'labels' => ['code' => null, 'type' => 'Tipo de evento', 'counterpart' => 'Lugar o CAT', 'amount' => 'Costo', 'start' => 'Fecha del evento', 'end' => null],
                'stages' => [['Evidencias (fotos, listas de asistencia)', false], ['Informe', true]],
                'types' => ['Grados', 'Cultura', 'Académico', 'Deporte', 'Bienestar', 'Institucional', 'Otro'],
            ],
        ];
        foreach ($sections as $d) {
            if (DossierSection::where('slug', $d['slug'])->exists()) {
                continue;
            }
            $s = DossierSection::create([
                'slug' => $d['slug'], 'name' => $d['name'], 'icon' => $d['icon'], 'sort' => $d['sort'], 'description' => $d['description'],
                'label_code' => $d['labels']['code'], 'label_type' => $d['labels']['type'], 'label_counterpart' => $d['labels']['counterpart'],
                'label_amount' => $d['labels']['amount'], 'label_start' => $d['labels']['start'], 'label_end' => $d['labels']['end'],
            ]);
            foreach ($d['stages'] as $i => [$name, $optional]) {
                $s->stages()->create(['name' => $name, 'is_optional' => $optional, 'sort' => $i + 1]);
            }
            foreach ($d['types'] as $i => $name) {
                $s->types()->create(['name' => $name, 'sort' => $i + 1]);
            }
        }
    }
}
