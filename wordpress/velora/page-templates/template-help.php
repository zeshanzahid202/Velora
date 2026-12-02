<?php
/**
 * Template Name: VELORA Help, FAQ & Order Tracking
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
				<div class="velora-kicker"><?php esc_html_e( 'Client Care', 'velora' ); ?></div>
				<h1><?php esc_html_e( 'Help, Size Guide & Order Tracking', 'velora' ); ?></h1>
			</div>
			<div>
				<button type="button" class="velora-btn velora-btn-outline" data-velora-open="size-guide"><?php esc_html_e( 'Size Guide', 'velora' ); ?></button>
				<button type="button" class="velora-btn velora-btn-outline" data-velora-open="fit-finder"><?php esc_html_e( 'Fit Finder', 'velora' ); ?></button>
			</div>
		</div>

		<div class="velora-help-grid">
			<div class="velora-box">
				<h2><?php esc_html_e( 'Track Your Order', 'velora' ); ?></h2>
				<?php
				if ( shortcode_exists( 'woocommerce_order_tracking' ) ) {
					echo do_shortcode( '[woocommerce_order_tracking]' );
				} else {
					echo '<p class="velora-muted">' . esc_html__( 'Activate WooCommerce to enable native order tracking.', 'velora' ) . '</p>';
				}
				?>
			</div>
			<div class="velora-box">
				<h2><?php esc_html_e( 'Shipping & 30-Day Returns', 'velora' ); ?></h2>
				<p class="velora-muted"><?php esc_html_e( 'Orders over $150 ship complimentary via express courier within 48 hours. Unworn items with tags attached return effortlessly within 30 days.', 'velora' ); ?></p>
				<p class="velora-muted"><?php esc_html_e( 'Flagship Address: [Store Address — To Be Provided]', 'velora' ); ?></p>
				<p class="velora-muted"><?php esc_html_e( 'Client Concierge: [Contact Email — To Be Provided]', 'velora' ); ?></p>
			</div>
		</div>
	</div>
</section>
<?php
get_footer();
