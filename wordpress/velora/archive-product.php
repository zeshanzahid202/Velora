<?php
/**
 * WooCommerce Shop & Category Archive Override (4 columns, 16 per page)
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<section class="velora-section">
	<div class="velora-container">
		<header class="velora-sec-head">
			<div>
				<div class="velora-kicker"><?php esc_html_e( 'The Collection', 'velora' ); ?></div>
				<h1><?php woocommerce_page_title(); ?></h1>
			</div>
			<?php do_action( 'woocommerce_before_shop_loop' ); ?>
		</header>

		<?php if ( woocommerce_product_loop() ) : ?>
			<div class="velora-product-grid">
				<?php
				while ( have_posts() ) :
					the_post();
					get_template_part( 'template-parts/product-card' );
				endwhile;
				?>
			</div>
			<?php do_action( 'woocommerce_after_shop_loop' ); ?>
		<?php else : ?>
			<?php do_action( 'woocommerce_no_products_found' ); ?>
		<?php endif; ?>
	</div>
</section>
<?php
get_footer();
