<?php
/**
 * WooCommerce Native Integrations — Hooks, Filters, Cart Fees, Fit Confidence & Stock
 *
 * Uses WooCommerce's native cart, checkout, variations, coupons, and orders.
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

/**
 * Enforce 4 columns per row and 16 products per page on WooCommerce Shop archives.
 */
function velora_wc_loop_columns() {
	return 4;
}
add_filter( 'loop_shop_columns', 'velora_wc_loop_columns' );

function velora_wc_products_per_page() {
	return 16;
}
add_filter( 'loop_shop_per_page', 'velora_wc_products_per_page', 20 );

/**
 * Keep header bag count updated on WooCommerce AJAX add-to-cart.
 *
 * @param array $fragments Cart fragments.
 * @return array
 */
function velora_wc_cart_count_fragment( $fragments ) {
	$count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
	$fragments['span.velora-cart-count'] = '<span class="velora-count-pill velora-cart-count">' . esc_html( $count ) . '</span>';
	return $fragments;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'velora_wc_cart_count_fragment' );

/**
 * Display Fit Confidence note, Size Guide button, real low-stock alert & trust strip on Single Product.
 */
function velora_wc_single_product_confidence() {
	global $product;
	if ( ! $product ) {
		return;
	}

	$fit_conf = $product->get_meta( '_velora_fit_confidence' );
	$fit_note = $product->get_meta( '_velora_fit_note' );
	if ( ! $fit_conf ) {
		$fit_conf = __( 'True to atelier size — check Size Guide for exact garment measurements.', 'velora' );
	}
	?>
	<div class="velora-fit-box">
		<div class="velora-fit-top">
			<strong><?php echo esc_html( $fit_conf ); ?></strong>
			<button type="button" class="velora-link-btn" data-velora-open="size-guide"><?php esc_html_e( 'Size Guide', 'velora' ); ?></button>
			<button type="button" class="velora-link-btn" data-velora-open="fit-finder"><?php esc_html_e( 'Fit Finder', 'velora' ); ?></button>
		</div>
		<?php if ( $fit_note ) : ?>
			<span class="velora-muted"><?php echo esc_html( $fit_note ); ?></span>
		<?php endif; ?>
	</div>

	<?php
	if ( $product->managing_stock() ) {
		$qty = (int) $product->get_stock_quantity();
		if ( $qty > 0 && $qty <= 3 ) {
			echo '<div class="velora-low-stock">' . sprintf(
				/* translators: %d: stock quantity */
				esc_html__( 'Only %d left in stock at our atelier.', 'velora' ),
				$qty
			) . '</div>';
		}
	}

	$points = (int) round( (float) $product->get_price() );
	if ( $points > 0 ) {
		echo '<p class="velora-loyalty-note">' . sprintf(
			/* translators: %d: loyalty points */
			esc_html__( 'Earn %d VELORA loyalty points with this piece.', 'velora' ),
			$points
		) . '</p>';
	}
}
add_action( 'woocommerce_single_product_summary', 'velora_wc_single_product_confidence', 25 );

/**
 * Output Customer Trust Strip before WooCommerce Add to Cart button.
 */
function velora_wc_trust_before_atb() {
	?>
	<div class="velora-trust-strip">
		<span><?php esc_html_e( 'Secure Checkout', 'velora' ); ?></span>
		<span><?php esc_html_e( 'Easy 30-Day Returns', 'velora' ); ?></span>
		<span><?php esc_html_e( 'Authenticity Guaranteed', 'velora' ); ?></span>
	</div>
	<?php
}
add_action( 'woocommerce_before_add_to_cart_button', 'velora_wc_trust_before_atb' );

/**
 * Display Free-Shipping progress bar ($150 threshold) on WooCommerce Cart & Checkout.
 */
function velora_wc_free_shipping_meter() {
	if ( ! function_exists( 'WC' ) || ! WC()->cart ) {
		return;
	}
	$threshold = 150;
	$subtotal  = (float) WC()->cart->get_displayed_subtotal();
	$remaining = max( 0, $threshold - $subtotal );
	$pct       = min( 100, (int) round( ( $subtotal / $threshold ) * 100 ) );
	?>
	<div class="velora-ship-meter">
		<div>
			<?php
			if ( $remaining <= 0 ) {
				esc_html_e( 'You have unlocked complimentary express shipping.', 'velora' );
			} else {
				echo wp_kses_post( sprintf(
					/* translators: %s: remaining amount */
					__( 'Add %s more for complimentary express shipping.', 'velora' ),
					wc_price( $remaining )
				) );
			}
			?>
		</div>
		<div class="velora-ship-bar"><div class="velora-ship-fill" style="width:<?php echo esc_attr( $pct ); ?>%"></div></div>
	</div>
	<?php
}
add_action( 'woocommerce_before_cart', 'velora_wc_free_shipping_meter', 5 );
add_action( 'woocommerce_before_checkout_form', 'velora_wc_free_shipping_meter', 5 );

/**
 * Apply native WooCommerce fees for:
 * 1) Automatic 15% Bundle Discount when 3+ items are in the bag
 * 2) Optional Signature Gift Wrap (+$8) toggled in session
 */
function velora_wc_calculate_bundle_and_gift_fees( $cart ) {
	if ( is_admin() && ! defined( 'DOING_AJAX' ) ) {
		return;
	}
	$count = $cart->get_cart_contents_count();
	if ( $count >= 3 ) {
		$discount = round( (float) $cart->get_subtotal() * 0.15, 2 );
		if ( $discount > 0 ) {
			$cart->add_fee( __( '3+ Piece Bundle Privilege (15% Off)', 'velora' ), -$discount, false );
		}
	}
	if ( WC()->session && WC()->session->get( 'velora_gift_wrap' ) ) {
		$cart->add_fee( __( 'Signature Ivory Gift Box', 'velora' ), 8, false );
	}
}
add_action( 'woocommerce_cart_calculate_fees', 'velora_wc_calculate_bundle_and_gift_fees' );

/**
 * Toggle Gift Wrap state in WooCommerce session via AJAX.
 */
function velora_ajax_toggle_gift_wrap() {
	check_ajax_referer( 'velora_front_nonce', 'nonce' );
	if ( function_exists( 'WC' ) && WC()->session ) {
		$enabled = isset( $_POST['enabled'] ) && '1' === sanitize_text_field( wp_unslash( $_POST['enabled'] ) );
		WC()->session->set( 'velora_gift_wrap', $enabled );
		wp_send_json_success( array( 'giftWrap' => $enabled ) );
	}
	wp_send_json_error();
}
add_action( 'wp_ajax_velora_toggle_gift_wrap', 'velora_ajax_toggle_gift_wrap' );
add_action( 'wp_ajax_nopriv_velora_toggle_gift_wrap', 'velora_ajax_toggle_gift_wrap' );
