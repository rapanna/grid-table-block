<?php
/**
 * Plugin Name: Grid Table Block
 * Description: Gutenberg blok pro tvorbu responzivní tabulky pomocí div a CSS Grid.
 * Version: 1.0
 * Author: Radomír Panna
 */

require_once __DIR__ . '/render.php';

function grid_table_block_register() {
    register_block_type(__DIR__, [
        'render_callback' => 'render_grid_table_block',
    ]);
}
add_action('init', 'grid_table_block_register');

function register_grid_table_block() {
    register_block_type(__DIR__, [
        'render_callback' => 'render_grid_table_block',
    ]);

    wp_register_style(
        'grid-table-style',
        plugins_url('build/style-index.css', __FILE__),
        [],
        filemtime(plugin_dir_path(__FILE__) . 'build/style-index.css')
    );

    wp_enqueue_style('grid-table-style');
}
add_action('init', 'register_grid_table_block');