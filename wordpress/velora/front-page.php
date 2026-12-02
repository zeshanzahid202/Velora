<?php
/**
 * Home Template (front-page.php) — Editorial Hero, Circular Categories, New Arrivals,
 * Private Sale, Spotlights, USP & Reviews Wall
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

get_header();
get_template_part( 'template-parts/hero' );

$velora_cat_tiles = array(
	array( 'women', __( 'Women', 'velora' ), 'v3/p02-champagne-silk-slip-dress.webp' ),
	array( 'men', __( 'Men', 'velora' ), 'editorial/editorial-men.jpg' ),
	array( 'perfume', __( 'Perfume', 'velora' ), 'editorial/editorial-perfume.jpg' ),
	array( 'watches', __( 'Watches', 'velora' ), 'editorial/editorial-watches.jpg' ),
	array( 'shoes', __( 'Shoes', 'velora' ), 'editorial/editorial-shoes.jpg' ),
	array( 'bags', __( 'Bags', 'velora' ), 'editorial/editorial-bags.jpg' ),
	array( 'jewelry', __( 'Jewelry', 'velora' ), 'editorial/editorial-jewelry.jpg' ),
);
?>

<section class="velora-section">
	<div class="velora-container">
		<div class="velora-sec-head">
			<div>
				<div class="velora-kicker"><?php esc_html_e( 'Departments', 'velora' ); ?></div>
				<h2><?php esc_html_e( 'Curated across seven houses', 'velora' ); ?></h2>
			</div>
		</div>
		<div class="velora-circle-rail">
			<?php foreach ( $velora_cat_tiles as $tile ) : ?>
				<a href="<?php echo esc_url( velora_category_link( $tile[0] ) ); ?>" class="velora-circle-cat">
					<span class="velora-circle-ring"><img src="<?php echo esc_url( velora_asset_image( $tile[2] ) ); ?>" alt="<?php echo esc_attr( $tile[1] ); ?>" loading="lazy"></span>
					<span><?php echo esc_html( $tile[1] ); ?></span>
				</a>
			<?php endforeach; ?>
		</div>
	</div>
</section>

<?php if ( class_exists( 'WooCommerce' ) ) : ?>
	<section class="velora-section">
		<div class="velora-container">
			<div class="velora-sec-head">
				<div>
					<div class="velora-kicker"><?php esc_html_e( 'New Season Drops', 'velora' ); ?></div>
					<h2><?php esc_html_e( 'New Arrivals', 'velora' ); ?></h2>
				</div>
				<a href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>" class="velora-btn velora-btn-outline"><?php esc_html_e( 'Shop All', 'velora' ); ?></a>
			</div>
			<?php
			$velora_new_query = new WP_Query( array(
				'post_type'      => 'product',
				'posts_per_page' => 8,
				'orderby'        => 'date',
				'order'          => 'DESC',
			) );
			if ( $velora_new_query->have_posts() ) :
				echo '<div class="velora-product-grid">';
				while ( $velora_new_query->have_posts() ) :
					$velora_new_query->the_post();
					get_template_part( 'template-parts/product-card' );
				endwhile;
				echo '</div>';
				wp_reset_postdata();
			endif;
			?>
		</div>
	</section>

	<section class="velora-section velora-sale-band">
		<div class="velora-container">
			<div class="velora-sec-head">
				<div>
					<div class="velora-kicker"><?php esc_html_e( 'Private Archive Event · Ends Dec 31, 2026', 'velora' ); ?></div>
					<h2><?php esc_html_e( 'The Private Sale', 'velora' ); ?></h2>
				</div>
				<div class="velora-countdown" data-velora-countdown="2026-12-31T23:59:59Z"></div>
			</div>
			<?php
			$velora_sale_ids = wc_get_product_ids_on_sale();
			if ( ! empty( $velora_sale_ids ) ) :
				$velora_sale_query = new WP_Query( array(
					'post_type'      => 'product',
					'posts_per_page' => 4,
					'post__in'       => array_slice( $velora_sale_ids, 0, 4 ),
				) );
				if ( $velora_sale_query->have_posts() ) :
					echo '<div class="velora-product-grid">';
					while ( $velora_sale_query->have_posts() ) :
						$velora_sale_query->the_post();
						get_template_part( 'template-parts/product-card' );
					endwhile;
					echo '</div>';
					wp_reset_postdata();
				endif;
			endif;
			?>
		</div>
	</section>
<?php endif; ?>

<?php
get_template_part( 'template-parts/spotlights' );
get_template_part( 'template-parts/reviews-wall' );
get_footer();
