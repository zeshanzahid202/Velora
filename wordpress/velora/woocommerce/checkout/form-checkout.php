<?php
/**
 * WooCommerce Checkout Wrapper — Delegates checkout & payment processing 100% to WooCommerce.
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

echo '<div class="velora-wc-checkout-shell">';
echo '<div class="velora-trust-strip"><span>' . esc_html__( 'Secure WooCommerce Checkout', 'velora' ) . '</span><span>' . esc_html__( 'Easy 30-Day Returns', 'velora' ) . '</span><span>' . esc_html__( 'Authenticity Guaranteed', 'velora' ) . '</span></div>';

if ( defined( 'WC_ABSPATH' ) && file_exists( WC_ABSPATH . 'templates/checkout/form-checkout.php' ) ) {
	include WC_ABSPATH . 'templates/checkout/form-checkout.php';
}
echo '</div>';
