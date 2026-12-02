<?php
/**
 * Template Name: VELORA Lookbook AW26
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

get_header();
$velora_chapters = array(
	array( __( 'Chapter I · Ivory Architecture', 'velora' ), __( 'Cashmere coats and fluid mulberry silk cut for quiet rooms and winter daylight.', 'velora' ), 'editorial/hero-velora.jpg', 'women' ),
	array( __( 'Chapter II · Midnight Tailoring', 'velora' ), __( 'Half-canvassed charcoal wool and silk satin lapels anchored by Swiss dress horology.', 'velora' ), 'editorial/editorial-men.jpg', 'men' ),
	array( __( 'Chapter III · Objects of Permanence', 'velora' ), __( 'Grasse extraits, Tuscan full-grain leather and 18k gold vermeil.', 'velora' ), 'editorial/editorial-bags.jpg', 'bags' ),
	array( __( 'Chapter IV · Atelier Stride', 'velora' ), __( 'Tailored wool-silk suiting paired with hand-lasted Spanish footwear.', 'velora' ), 'editorial/editorial-women.jpg', 'shoes' ),
);
?>
<section class="velora-section">
	<div class="velora-container">
		<div class="velora-sec-head">
			<div>
				<div class="velora-kicker"><?php esc_html_e( 'Autumn / Winter 2026', 'velora' ); ?></div>
				<h1><?php esc_html_e( 'AW26 Editorial Lookbook', 'velora' ); ?></h1>
			</div>
		</div>
		<div class="velora-lookbook-grid">
			<?php foreach ( $velora_chapters as $ch ) : ?>
				<article class="velora-lookbook-card">
					<img src="<?php echo esc_url( velora_asset_image( $ch[2] ) ); ?>" alt="<?php echo esc_attr( $ch[0] ); ?>" loading="lazy">
					<div class="velora-lookbook-body">
						<h2><?php echo esc_html( $ch[0] ); ?></h2>
						<p class="velora-muted"><?php echo esc_html( $ch[1] ); ?></p>
						<a href="<?php echo esc_url( velora_category_link( $ch[3] ) ); ?>" class="velora-btn velora-btn-outline"><?php esc_html_e( 'Shop Chapter', 'velora' ); ?></a>
					</div>
				</article>
			<?php endforeach; ?>
		</div>
	</div>
</section>
<?php
get_footer();
