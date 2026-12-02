<?php
/**
 * Template Name: VELORA Atelier (About)
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<section class="velora-section">
	<div class="velora-container">
		<div class="velora-spotlight">
			<div class="velora-spotlight-media">
				<img src="<?php echo esc_url( velora_asset_image( 'v3/p04-camel-wrap-coat.jpg' ) ); ?>" alt="<?php esc_attr_e( 'VELORA camel hair wrap coat', 'velora' ); ?>">
			</div>
			<div class="velora-spotlight-body">
				<div class="velora-kicker"><?php esc_html_e( 'The House of VELORA', 'velora' ); ?></div>
				<h1><?php esc_html_e( 'Luxury without guesswork.', 'velora' ); ?></h1>
				<p class="velora-muted"><?php esc_html_e( 'Every batch is produced in small runs across Porto, Biella, Tuscany and Grasse with transparent sizing, live variant stock and 30-day returns.', 'velora' ); ?></p>
				<a href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' ) ); ?>" class="velora-btn velora-btn-primary"><?php esc_html_e( 'Explore the Atelier', 'velora' ); ?></a>
			</div>
		</div>
	</div>
</section>
<?php
get_footer();
