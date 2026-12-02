<?php
/**
 * Section 2 Editorial Hero Template Part (with native WooCommerce Add to Bag glass card)
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

$velora_shop_url = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' );
$velora_feat_id  = absint( get_theme_mod( 'velora_hero_featured_id', 0 ) );
$velora_feat     = ( $velora_feat_id && function_exists( 'wc_get_product' ) ) ? wc_get_product( $velora_feat_id ) : null;

if ( ! $velora_feat && function_exists( 'wc_get_products' ) ) {
	$recent      = wc_get_products( array( 'limit' => 1, 'status' => 'publish' ) );
	$velora_feat = ! empty( $recent ) ? $recent[0] : null;
}
?>
<section class="velora-hero" aria-label="<?php esc_attr_e( 'Featured collection', 'velora' ); ?>">
	<div class="velora-hero-media">
		<img src="<?php echo esc_url( velora_asset_image( 'editorial/hero-velora.jpg' ) ); ?>" alt="<?php esc_attr_e( 'Model wearing an architectural ivory cashmere trench coat', 'velora' ); ?>">
		<div class="velora-hero-scrim" aria-hidden="true"></div>
	</div>
	<div class="velora-container velora-hero-inner">
		<div class="velora-hero-copy">
			<div class="velora-kicker"><?php esc_html_e( 'Autumn / Winter 2026 Atelier', 'velora' ); ?></div>
			<h1 class="velora-hero-headline">
				<span><?php esc_html_e( 'Wear the', 'velora' ); ?></span>
				<span><em class="velora-hero-accent"><?php esc_html_e( 'Extraordinary', 'velora' ); ?></em></span>
			</h1>
			<span class="velora-hero-rule" aria-hidden="true"></span>
			<p><?php esc_html_e( 'Architectural tailoring, pure mulberry silk, fine extrait and Swiss timepieces — fitted with certainty before you pay.', 'velora' ); ?></p>
			<a href="<?php echo esc_url( $velora_shop_url ); ?>" class="velora-btn velora-btn-primary"><?php esc_html_e( 'Shop New Arrivals', 'velora' ); ?></a>
		</div>

		<?php if ( $velora_feat ) : ?>
			<aside class="velora-hero-glass">
				<span class="velora-kicker"><?php esc_html_e( 'Featured Piece', 'velora' ); ?></span>
				<h2><?php echo esc_html( $velora_feat->get_name() ); ?></h2>
				<div class="velora-price"><?php echo wp_kses_post( $velora_feat->get_price_html() ); ?></div>
				<a href="<?php echo esc_url( $velora_feat->add_to_cart_url() ); ?>"
				   data-quantity="1"
				   data-product_id="<?php echo esc_attr( $velora_feat->get_id() ); ?>"
				   class="velora-btn velora-btn-gold add_to_cart_button ajax_add_to_cart">
					<?php esc_html_e( 'Add to Bag', 'velora' ); ?>
				</a>
			</aside>
		<?php endif; ?>
	</div>
</section>
