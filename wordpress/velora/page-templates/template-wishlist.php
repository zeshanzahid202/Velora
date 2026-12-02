<?php
/**
 * Template Name: VELORA Wishlist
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
				<div class="velora-kicker"><?php esc_html_e( 'Saved Pieces', 'velora' ); ?></div>
				<h1><?php esc_html_e( 'Wishlist', 'velora' ); ?></h1>
			</div>
		</div>
		<div id="veloraWpWishlistMount" class="velora-box">
			<p class="velora-muted"><?php esc_html_e( 'Saved product IDs from your browser session appear below.', 'velora' ); ?></p>
		</div>
	</div>
</section>
<?php
get_footer();
