<?php
/**
 * Helper utilities — escaping, category links, and fallback image URLs.
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

/**
 * Safely resolve a WooCommerce product category URL or fallback shop query.
 *
 * @param string $slug Category slug.
 * @return string
 */
function velora_category_link( $slug ) {
	$slug = sanitize_title( $slug );
	if ( taxonomy_exists( 'product_cat' ) ) {
		$term = get_term_by( 'slug', $slug, 'product_cat' );
		if ( $term && ! is_wp_error( $term ) ) {
			$link = get_term_link( $term );
			if ( ! is_wp_error( $link ) ) {
				return $link;
			}
		}
	}
	$base = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' );
	return add_query_arg( 'product_cat', $slug, $base );
}

/**
 * Resolve theme bundled image asset URI.
 *
 * @param string $relative Relative path inside assets/images/.
 * @return string
 */
function velora_asset_image( $relative ) {
	return VELORA_URI . '/assets/images/' . ltrim( $relative, '/' );
}

/**
 * Handle newsletter subscription POST cleanly with nonce verification.
 */
function velora_handle_newsletter_post() {
	if ( ! isset( $_POST['velora_nl_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['velora_nl_nonce'] ) ), 'velora_newsletter_nonce' ) ) {
		wp_die( esc_html__( 'Security check failed.', 'velora' ), 403 );
	}
	$email = isset( $_POST['velora_email'] ) ? sanitize_email( wp_unslash( $_POST['velora_email'] ) ) : '';
	if ( is_email( $email ) ) {
		$list = get_option( 'velora_newsletter_subscribers', array() );
		if ( ! is_array( $list ) ) {
			$list = array();
		}
		if ( ! in_array( $email, $list, true ) ) {
			$list[] = $email;
			update_option( 'velora_newsletter_subscribers', $list, false );
		}
	}
	$ref = wp_get_referer() ? wp_get_referer() : home_url( '/' );
	wp_safe_redirect( add_query_arg( 'velora_subscribed', is_email( $email ) ? '1' : '0', $ref ) );
	exit;
}
add_action( 'admin_post_nopriv_velora_newsletter_subscribe', 'velora_handle_newsletter_post' );
add_action( 'admin_post_velora_newsletter_subscribe', 'velora_handle_newsletter_post' );
