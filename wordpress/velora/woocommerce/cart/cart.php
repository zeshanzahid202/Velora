<?php
/**
 * WooCommerce Cart Wrapper — Keeps WooCommerce native cart engine intact inside VELORA shell.
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

do_action( 'woocommerce_before_cart' );
?>
<div class="velora-wc-cart-wrap">
	<label class="velora-gift-wrap-toggle">
		<input type="checkbox" id="veloraWcGiftWrap" <?php checked( WC()->session && WC()->session->get( 'velora_gift_wrap' ) ); ?>>
		<span><?php esc_html_e( 'Add Signature Ivory Gift Box (+$8)', 'velora' ); ?></span>
	</label>
	<?php
	if ( defined( 'WC_ABSPATH' ) && file_exists( WC_ABSPATH . 'templates/cart/cart.php' ) ) {
		include WC_ABSPATH . 'templates/cart/cart.php';
	}
	?>
</div>
<?php
do_action( 'woocommerce_after_cart' );
