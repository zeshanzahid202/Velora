<?php
/**
 * Footer template: Luxury mega footer on Ink (#131109)
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

$velora_categories = array(
	'women'   => array( __( 'Women', 'velora' ), array( __( 'Outerwear', 'velora' ), __( 'Dresses', 'velora' ), __( 'Knitwear', 'velora' ), __( 'Tailoring', 'velora' ) ) ),
	'men'     => array( __( 'Men', 'velora' ), array( __( 'Tailoring', 'velora' ), __( 'Outerwear', 'velora' ), __( 'Knitwear', 'velora' ), __( 'Shirts', 'velora' ) ) ),
	'perfume' => array( __( 'Perfume', 'velora' ), array( __( 'Eau de Parfum', 'velora' ), __( 'Extrait', 'velora' ), __( 'Cologne', 'velora' ) ) ),
	'watches' => array( __( 'Watches', 'velora' ), array( __( 'Automatic', 'velora' ), __( 'Chronograph', 'velora' ), __( 'Dress', 'velora' ) ) ),
	'shoes'   => array( __( 'Shoes', 'velora' ), array( __( 'Heels', 'velora' ), __( 'Loafers', 'velora' ), __( 'Flats', 'velora' ), __( 'Boots', 'velora' ) ) ),
	'bags'    => array( __( 'Bags', 'velora' ), array( __( 'Totes', 'velora' ), __( 'Shoulder Bags', 'velora' ), __( 'Crossbody', 'velora' ), __( 'Travel', 'velora' ) ) ),
	'jewelry' => array( __( 'Jewelry', 'velora' ), array( __( 'Necklaces', 'velora' ), __( 'Bracelets', 'velora' ), __( 'Earrings', 'velora' ), __( 'Rings', 'velora' ) ) ),
);
?>
</main>

<footer class="velora-footer">
	<div class="velora-container">
		<div class="velora-footer-crest">
			<div class="velora-footer-rules">
				<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><polygon points="18 2 34 18 18 34 2 18"/><polygon points="18 7 29 18 18 29 7 18" stroke-opacity="0.5"/><path d="M13 14l5 9 5-9"/></svg>
			</div>
			<div class="velora-footer-wordmark" aria-hidden="true">VELORA</div>
			<p class="velora-footer-tagline"><?php esc_html_e( 'Atelier Collection · Fitted, Not Guessed', 'velora' ); ?></p>
		</div>

		<div class="velora-footer-main">
			<div>
				<div class="velora-kicker"><?php esc_html_e( 'Fitted, Not Guessed', 'velora' ); ?></div>
				<p><?php esc_html_e( 'Curated looks, honest stock, easy returns — luxury that fits, arrives and feels certain before you pay.', 'velora' ); ?></p>
				<form class="velora-news-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
					<input type="hidden" name="action" value="velora_newsletter_subscribe">
					<?php wp_nonce_field( 'velora_newsletter_nonce', 'velora_nl_nonce' ); ?>
					<input type="email" name="velora_email" required placeholder="<?php esc_attr_e( 'Email for Friday drops', 'velora' ); ?>">
					<button type="submit"><?php esc_html_e( 'Join', 'velora' ); ?></button>
				</form>
			</div>

			<div>
				<h3><?php esc_html_e( 'Shop', 'velora' ); ?></h3>
				<ul>
					<li><a href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' ) ); ?>"><?php esc_html_e( 'All 50 Pieces', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/lookbook/' ) ); ?>"><?php esc_html_e( 'Lookbook AW26', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/wishlist/' ) ); ?>"><?php esc_html_e( 'Wishlist', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/compare/' ) ); ?>"><?php esc_html_e( 'Compare Pieces', 'velora' ); ?></a></li>
				</ul>
			</div>

			<div>
				<h3><?php esc_html_e( 'Help & Company', 'velora' ); ?></h3>
				<ul>
					<li><a href="<?php echo esc_url( home_url( '/help/' ) ); ?>"><?php esc_html_e( 'Order Tracking & FAQ', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/atelier/' ) ); ?>"><?php esc_html_e( 'The Atelier Story', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : wp_login_url() ); ?>"><?php esc_html_e( 'My Account', 'velora' ); ?></a></li>
				</ul>
			</div>

			<div>
				<h3><?php esc_html_e( 'Client Trust', 'velora' ); ?></h3>
				<ul>
					<li><?php esc_html_e( 'Free shipping over $150', 'velora' ); ?></li>
					<li><?php esc_html_e( 'Easy 30-day returns', 'velora' ); ?></li>
					<li><?php esc_html_e( 'Authenticity guaranteed', 'velora' ); ?></li>
					<li><?php esc_html_e( 'Secure WooCommerce checkout', 'velora' ); ?></li>
					<li><?php esc_html_e( 'Email: [Contact Email — To Be Provided]', 'velora' ); ?></li>
					<li><?php esc_html_e( 'Salon: [Store Address — To Be Provided]', 'velora' ); ?></li>
				</ul>
			</div>
		</div>

		<div class="velora-footer-cats">
			<?php foreach ( $velora_categories as $slug => $data ) : ?>
				<div>
					<h4><a href="<?php echo esc_url( velora_category_link( $slug ) ); ?>"><?php echo esc_html( $data[0] ); ?></a></h4>
					<ul>
						<?php foreach ( $data[1] as $sub ) : ?>
							<li><a href="<?php echo esc_url( velora_category_link( $slug ) ); ?>"><?php echo esc_html( $sub ); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
			<?php endforeach; ?>
		</div>

		<div class="velora-footer-bottom">
			<span>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php bloginfo( 'name' ); ?>. <?php esc_html_e( 'All rights reserved.', 'velora' ); ?></span>
			<div class="velora-pay-marks">
				<span>Visa</span><span>Mastercard</span><span>Amex</span><span>PayPal</span><span>COD</span>
			</div>
		</div>
	</div>
</footer>

<?php get_template_part( 'template-parts/modals' ); ?>
<?php wp_footer(); ?>
</body>
</html>
