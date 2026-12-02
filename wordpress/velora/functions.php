<?php
/**
 * VELORA Theme Setup, Enqueues & Module Bootstrap
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

define( 'VELORA_VERSION', '4.0.0' );
define( 'VELORA_DIR', get_template_directory() );
define( 'VELORA_URI', get_template_directory_uri() );

require_once VELORA_DIR . '/inc/helpers.php';
require_once VELORA_DIR . '/inc/customizer.php';
require_once VELORA_DIR . '/inc/woocommerce.php';
require_once VELORA_DIR . '/inc/schema.php';

/**
 * Set up theme defaults, menus, Gutenberg/block support, and WooCommerce declarations.
 */
function velora_setup() {
	load_theme_textdomain( 'velora', VELORA_DIR . '/languages' );

	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'custom-logo', array( 'height' => 64, 'width' => 220, 'flex-width' => true, 'flex-height' => true ) );
	add_theme_support( 'align-wide' );
	add_theme_support( 'editor-styles' );

	// WooCommerce native support
	add_theme_support( 'woocommerce', array(
		'thumbnail_image_width' => 600,
		'single_image_width'    => 900,
		'product_grid'          => array(
			'default_rows'    => 4,
			'min_rows'        => 2,
			'default_columns' => 4,
			'min_columns'     => 2,
			'max_columns'     => 4,
		),
	) );
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );

	register_nav_menus( array(
		'velora_primary' => esc_html__( 'Primary Navigation', 'velora' ),
		'velora_footer'  => esc_html__( 'Footer Navigation', 'velora' ),
	) );

	// Gutenberg / Editor locked Ivory palette
	add_theme_support( 'editor-color-palette', array(
		array( 'name' => esc_html__( 'Ivory', 'velora' ), 'slug' => 'velora-ivory', 'color' => '#FAF7F2' ),
		array( 'name' => esc_html__( 'Ink', 'velora' ), 'slug' => 'velora-ink', 'color' => '#131109' ),
		array( 'name' => esc_html__( 'Gold', 'velora' ), 'slug' => 'velora-gold', 'color' => '#A9853F' ),
		array( 'name' => esc_html__( 'Gold Bright', 'velora' ), 'slug' => 'velora-gold-bright', 'color' => '#C9A86A' ),
		array( 'name' => esc_html__( 'Blush', 'velora' ), 'slug' => 'velora-blush', 'color' => '#E8CFC4' ),
		array( 'name' => esc_html__( 'Champagne', 'velora' ), 'slug' => 'velora-champagne', 'color' => '#E9DCC0' ),
	) );
}
add_action( 'after_setup_theme', 'velora_setup' );

/**
 * Register widget areas for Shop filters and Footer.
 */
function velora_widgets_init() {
	register_sidebar( array(
		'name'          => esc_html__( 'Shop Filter Sidebar', 'velora' ),
		'id'            => 'velora-shop-filters',
		'description'   => esc_html__( 'WooCommerce layered nav and price filter widgets.', 'velora' ),
		'before_widget' => '<div id="%1$s" class="velora-widget %2$s">',
		'after_widget'  => '</div>',
		'before_title'  => '<h3 class="velora-widget-title">',
		'after_title'   => '</h3>',
	) );
}
add_action( 'widgets_init', 'velora_widgets_init' );

/**
 * Enqueue Google Fonts, theme styles, Customizer CSS tokens, and original JS.
 */
function velora_enqueue_assets() {
	wp_enqueue_style(
		'velora-fonts',
		'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Jost:wght@400;500;600&family=Marcellus&display=swap',
		array(),
		null
	);

	wp_enqueue_style( 'velora-style', get_stylesheet_uri(), array( 'velora-fonts' ), VELORA_VERSION );
	wp_enqueue_style( 'velora-theme', VELORA_URI . '/assets/css/velora-wp.css', array( 'velora-style' ), VELORA_VERSION );
	wp_add_inline_style( 'velora-theme', velora_get_customizer_css() );

	wp_enqueue_script( 'velora-theme-js', VELORA_URI . '/assets/js/velora-wp.js', array(), VELORA_VERSION, true );
	wp_localize_script( 'velora-theme-js', 'veloraData', array(
		'ajaxUrl'  => admin_url( 'admin-ajax.php' ),
		'nonce'    => wp_create_nonce( 'velora_front_nonce' ),
		'shopUrl'  => class_exists( 'WooCommerce' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/' ),
		'cartUrl'  => class_exists( 'WooCommerce' ) ? wc_get_cart_url() : home_url( '/cart/' ),
	) );
}
add_action( 'wp_enqueue_scripts', 'velora_enqueue_assets' );
