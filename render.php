<?php
function render_grid_table_block($attributes) {
    $rows = $attributes['rows'] ?? 0;
    $columns = $attributes['columns'] ?? 0;
    $cells = $attributes['cells'] ?? [];
    $widths = $attributes['columnWidths'] ?? [];
    $showBorders = $attributes['showBorders'] ?? true;
    $alternateRowColors = $attributes['alternateRowColors'] ?? false;
    $borderWidth = $attributes['borderWidth'] ?? '1px';
    $borderColor = $attributes['borderColor'] ?? '#ccc';

    // Výpočet šířek sloupců, poslední se dopočítá do 100 %
    $computedWidths = [];
    $sum = 0;
    for ($i = 0; $i < $columns - 1; $i++) {
        $val = isset($widths[$i]) ? intval(str_replace('%', '', $widths[$i])) : 0;
        $computedWidths[] = $val . '%';
        $sum += $val;
    }
    $computedWidths[] = max(0, 100 - $sum) . '%';

    // Wrapper tabulky
    $style = 'display: grid;';
    $style .= 'grid-template-columns: ' . implode(' ', $computedWidths) . ';';
    $style .= 'width: 100%;';
    if ($showBorders) {
        $style .= 'border: ' . esc_attr($borderWidth) . ' solid ' . esc_attr($borderColor) . ';';
    }

    $output  = '<div class="grid-table" style="' . esc_attr($style) . '">';

    for ($r = 0; $r < $rows; $r++) {
        for ($c = 0; $c < $columns; $c++) {
            $cell = $cells[$r][$c] ?? '';
            $isLastColumn = ($c === $columns - 1);

            $background = ($alternateRowColors && $r % 2 === 1) ? '#f9f9f9' : '#fff';

            $cellStyles = [
                'padding: 8px',
                'min-height: 40px',
                'background: ' . $background,
                'border-bottom: 1px solid ' . esc_attr($borderColor),
            ];

            // Pokud je poslední řádek, nechceme spodní čáru
            if ($r === $rows - 1) {
                $cellStyles = array_filter($cellStyles, fn($style) => strpos($style, 'border-bottom') === false);
            }

            $class = 'grid-cell';
            if ($isLastColumn) {
                $class .= ' last-column';
            }

            $output .= '<div class="' . esc_attr($class) . '" style="' . esc_attr(implode('; ', $cellStyles)) . '">';
            $output .= wp_kses($cell, array(
                'strong' => [],
                'em'     => [],
                'a'      => ['href' => [], 'target' => [], 'rel' => []],
                'br'     => [],
                'span'   => ['style' => []],
                'b'      => [],
                'i'      => [],
                'u'      => [],
                'code'   => [],
            ));
            $output .= '</div>';
        }
    }

    $output .= '</div>';
    return $output;
}