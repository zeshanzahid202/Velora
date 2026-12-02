<?php
/**
 * WordPress Customizer Settings — Locked Ivory Palette & 3 Typography Roles
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

/**
 * Register VELORA palette and font controls in Customizer.
 *
 * @param WP_Customize_Manager $wp_customize Customizer instance.
 */
function velora_customize_register( $wp_customize ) {
	$wp_customize->add_section( 'velora_design_tokens', array(
		'title'       => esc_html__( 'VELORA Design Tokens (Ivory)', 'velora' ),
		'description' => esc_html__( 'Locked Ivory palette and typography roles.', 'velora' ),
		'priority'    => 30,
	) );

	$colors = array(
		'velora_color_ivory'       => array( 'label' => __( 'Ivory Background', 'velora' ), 'default' => '#FAF7F2' ),
		'velora_color_ink'         => array( 'label' => __( 'Ink Text & Footer', 'velora' ), 'default' => '#131109' ),
		'velora_color_gold'        => array( 'label' => __( 'Gold Primary Accent', 'velora' ), 'default' => '#A9853F' ),
		'velora_color_gold_bright' => array( 'label' => __( 'Gold Bright Hover', 'velora' ), 'default' => '#C9A86A' ),
		'velora_color_blush'       => array( 'label' => __( 'Blush Soft Accent', 'velora' ), 'default' => '#E8CFC4' ),
		'velora_color_champagne'   => array( 'label' => __( 'Champagne Hairlines', 'velora' ), 'default' => '#E9DCC0' ),
	);

	foreach ( $colors as $key => $cfg ) {
		$wp_customize->add_setting( $key, array(
			'default'           => $cfg['default'],
			'sanitize_callback' => 'sanitize_hex_color',
			'transport'         => 'refresh',
		) );
		$wp_customize->add_control( new WP_Customize_Color_Control( $wp_customize, $key, array(
			'label'   => esc_html( $cfg['label'] ),
			'section' => 'velora_design_tokens',
		) ) );
	}

	$fonts = array(
		'velora_font_display'   => array( 'label' => __( 'Display Headings Font', 'velora' ), 'default' => 'Marcellus' ),
		'velora_font_editorial' => array( 'label' => __( 'Editorial Serif Font', 'velora' ), 'default' => 'Cormorant Garamond' ),
		'velora_font_sans'      => array( 'label' => __( 'Body & UI Font', 'velora' ), 'default' => 'Jost' ),
	);

	foreach ( $fonts as $key => $cfg ) {
		$wp_customize->add_setting( $key, array(
			'default'           => $cfg['default'],
			'sanitize_callback' => 'sanitize_text_field',
		) );
		$wp_customize->add_control( $key, array(
			'label'   => esc_html( $cfg['label'] ),
			'section' => 'velora_design_tokens',
			'type'    => 'text',
		) );
	}

	$wp_customize->add_setting( 'velora_hero_featured_id', array(
		'default'           => 0,
		'sanitize_callback' => 'absint',
	) );
	$wp_customize->add_control( 'velora_hero_featured_id', array(
		'label'       => esc_html__( 'Hero Glass Card Featured Product ID', 'velora' ),
		'description' => esc_html__( 'WooCommerce Product ID displayed on the hero glass card.', 'velora' ),
		'section'     => 'velora_design_tokens',
		'type'        => 'number',
	) );
}
add_action( 'customize_register', 'velora_customize_register' );

/**
 * Output Customizer palette and fonts as CSS custom properties.
 *
 * @return string
 */
function velora_get_customizer_css() {
	$ivory       = get_theme_mod( 'velora_color_ivory', '#FAF7F2' );
	$ink         = get_theme_mod( 'velora_color_ink', '#131109' );
	$gold        = get_theme_mod( 'velora_color_gold', '#A9853F' );
	$gold_bright = get_theme_mod( 'velora_color_gold_bright', '#C9A86A' );
	$blush       = get_theme_mod( 'velora_color_blush', '#E8CFC4' );
	$champagne   = get_theme_mod( 'velora_color_champagne', '#E9DCC0' );

	$f_display   = get_theme_mod( 'velora_font_display', 'Marcellus' );
	$f_editorial = get_theme_mod( 'velora_font_editorial', 'Cormorant Garamond' );
	$f_sans      = get_theme_mod( 'velora_font_sans', 'Jost' );

	return sprintf(
		':root{--ivory:%1$s;--ink:%2$s;--gold:%3$s;--gold-bright:%4$s;--blush:%5$s;--champagne:%6$s;--font-display:"%7$s",Georgia,serif;--font-editorial:"%8$s",Georgia,serif;--font-sans:"%9$s",system-ui,sans-serif;}',
		esc_attr( $ivory ),
		esc_attr( $ink ),
		esc_attr( $gold ),
		esc_attr( $gold_bright ),
		esc_attr( $blush ),
		esc_attr( $champagne ),
		esc_attr( $f_display ),
		esc_attr( $f_editorial ),
		esc_attr( $f_sans )
	);
}
