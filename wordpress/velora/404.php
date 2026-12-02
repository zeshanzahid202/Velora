<?php
/**
 * 404 Not Found Template
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<section class="velora-section">
	<div class="velora-container velora-empty">
		<div class="velora-kicker"><?php esc_html_e( '404 · Page Not Found', 'velora' ); ?></div>
		<h1><?php esc_html_e( 'This piece or page has moved.', 'velora' ); ?></h1>
		<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="velora-btn velora-btn-primary"><?php esc_html_e( 'Return Home', 'velora' ); ?></a>
	</div>
</section>
<?php
get_footer();
