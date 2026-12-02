<?php
/**
 * Structured Data (JSON-LD) for Product & FAQ views
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

/**
 * Print Product or FAQ JSON-LD schema cleanly from PHP.
 */
function velora_output_json_ld() {
	if ( function_exists( 'is_product' ) && is_product() ) {
		global $product;
		if ( ! $product ) {
			return;
		}
		$image_id  = $product->get_image_id();
		$image_url = $image_id ? wp_get_attachment_url( $image_id ) : '';
		$schema    = array(
			'@context'    => 'https://schema.org',
			'@type'       => 'Product',
			'name'        => $product->get_name(),
			'sku'         => $product->get_sku(),
			'description' => wp_strip_all_tags( $product->get_short_description() ? $product->get_short_description() : $product->get_description() ),
			'image'       => $image_url,
			'brand'       => array( '@type' => 'Brand', 'name' => 'VELORA' ),
			'offers'      => array(
				'@type'         => 'Offer',
				'priceCurrency' => function_exists( 'get_woocommerce_currency' ) ? get_woocommerce_currency() : 'USD',
				'price'         => $product->get_price(),
				'availability'  => $product->is_in_stock() ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
				'url'           => get_permalink( $product->get_id() ),
			),
		);
		echo '<script type="application/ld+json">' . wp_json_encode( $schema ) . '</script>' . "\n";
	} elseif ( is_page_template( 'page-templates/template-help.php' ) ) {
		$faq = array(
			'@context'   => 'https://schema.org',
			'@type'      => 'FAQPage',
			'mainEntity' => array(
				array(
					'@type'          => 'Question',
					'name'           => __( 'How long does VELORA delivery take?', 'velora' ),
					'acceptedAnswer' => array( '@type' => 'Answer', 'text' => __( 'Orders over $150 ship complimentary via express courier within 48 hours.', 'velora' ) ),
				),
				array(
					'@type'          => 'Question',
					'name'           => __( 'What is the return policy?', 'velora' ),
					'acceptedAnswer' => array( '@type' => 'Answer', 'text' => __( 'Unworn pieces with original tags return easily within 30 days.', 'velora' ) ),
				),
			),
		);
		echo '<script type="application/ld+json">' . wp_json_encode( $faq ) . '</script>' . "\n";
	}
}
add_action( 'wp_head', 'velora_output_json_ld' );
