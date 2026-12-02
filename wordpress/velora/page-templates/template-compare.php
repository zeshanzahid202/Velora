<?php
/**
 * Template Name: VELORA Compare
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<section class="velora-section">
	<div class="velora-container">
		<div class="velora-sec-head">
			<div>
				<div class="velora-kicker"><?php esc_html_e( 'Side by Side', 'velora' ); ?></div>
				<h1><?php esc_html_e( 'Compare Pieces', 'velora' ); ?></h1>
			</div>
		</div>
		<?php
		if ( class_exists( 'WooCommerce' ) ) {
			$velora_q = new WP_Query( array( 'post_type' => 'product', 'posts_per_page' => 3 ) );
			if ( $velora_q->have_posts() ) :
				?>
				<table class="velora-table">
					<thead>
						<tr>
							<th><?php esc_html_e( 'Piece', 'velora' ); ?></th>
							<th><?php esc_html_e( 'Price', 'velora' ); ?></th>
							<th><?php esc_html_e( 'Stock', 'velora' ); ?></th>
							<th><?php esc_html_e( 'Action', 'velora' ); ?></th>
						</tr>
					</thead>
					<tbody>
						<?php
						while ( $velora_q->have_posts() ) :
							$velora_q->the_post();
							$prod = wc_get_product( get_the_ID() );
							if ( ! $prod ) {
								continue;
							}
							?>
							<tr>
								<td><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></td>
								<td><?php echo wp_kses_post( $prod->get_price_html() ); ?></td>
								<td><?php echo esc_html( $prod->is_in_stock() ? __( 'In Stock', 'velora' ) : __( 'Out of Stock', 'velora' ) ); ?></td>
								<td><a href="<?php echo esc_url( $prod->add_to_cart_url() ); ?>" class="velora-btn velora-btn-primary"><?php esc_html_e( 'Add to Bag', 'velora' ); ?></a></td>
							</tr>
						<?php endwhile; ?>
					</tbody>
				</table>
				<?php
				wp_reset_postdata();
			endif;
		}
		?>
	</div>
</section>
<?php
get_footer();
