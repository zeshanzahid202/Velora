<?php
/**
 * Original VELORA Product Card Partial for WooCommerce Loops
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

global $product;
if ( ! $product || ! $product->is_visible() ) {
	return;
}

$velora_prod_id  = $product->get_id();
$velora_link     = get_permalink( $velora_prod_id );
$velora_gallery  = $product->get_gallery_image_ids();
$velora_hover_id = ! empty( $velora_gallery ) ? $velora_gallery[0] : 0;
?>
<article <?php wc_product_class( 'velora-card', $product ); ?>>
	<div class="velora-card-media">
		<a href="<?php echo esc_url( $velora_link ); ?>">
			<?php echo $product->get_image( 'woocommerce_thumbnail', array( 'class' => 'velora-img-primary', 'loading' => 'lazy' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php if ( $velora_hover_id ) : ?>
				<?php echo wp_get_attachment_image( $velora_hover_id, 'woocommerce_thumbnail', false, array( 'class' => 'velora-img-hover', 'loading' => 'lazy' ) ); ?>
			<?php endif; ?>
		</a>
		<?php if ( $product->is_on_sale() ) : ?>
			<span class="velora-badge velora-badge-sale"><?php esc_html_e( 'Sale', 'velora' ); ?></span>
		<?php endif; ?>
		<button type="button" class="velora-wish-btn" data-velora-wish="<?php echo esc_attr( $velora_prod_id ); ?>" aria-label="<?php esc_attr_e( 'Save to wishlist', 'velora' ); ?>">♡</button>
	</div>
	<div class="velora-card-body">
		<div class="velora-card-cat"><?php echo wp_kses_post( wc_get_product_category_list( $velora_prod_id ) ); ?></div>
		<h3 class="velora-card-title"><a href="<?php echo esc_url( $velora_link ); ?>"><?php echo esc_html( $product->get_name() ); ?></a></h3>
		<div class="velora-card-foot">
			<span class="velora-price"><?php echo wp_kses_post( $product->get_price_html() ); ?></span>
			<?php echo wp_kses_post( wc_get_rating_html( $product->get_average_rating() ) ); ?>
		</div>
	</div>
</article>
