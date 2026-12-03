<?php
/**
 * Footer template: Minimal Couture Ink Footer (#131109)
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;
?>
</main>

<footer class="velora-footer">
	<div class="velora-container">
		<div class="velora-footer-main">
			<div class="velora-footer-brand">
				<a class="velora-footer-logo" href="<?php echo esc_url( home_url( '/' ) ); ?>">
					<svg class="velora-footer-mark" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 22 12 12 22 2 12"/><path d="M8 9l4 7 4-7"/></svg>
					<span><?php bloginfo( 'name' ); ?></span>
				</a>
				<p class="velora-footer-copy"><?php esc_html_e( 'Architectural tailoring, mulberry silk, Grasse extraits and Swiss timepieces — honest stock, verified sizing and 30-day complimentary returns.', 'velora' ); ?></p>
			</div>

			<div>
				<h3><?php esc_html_e( 'Shop', 'velora' ); ?></h3>
				<ul>
					<li><a href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' ) ); ?>"><?php esc_html_e( 'All Pieces', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( velora_category_link( 'women' ) ); ?>"><?php esc_html_e( 'Women', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( velora_category_link( 'men' ) ); ?>"><?php esc_html_e( 'Men', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( velora_category_link( 'perfume' ) ); ?>"><?php esc_html_e( 'Fragrance', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( velora_category_link( 'watches' ) ); ?>"><?php esc_html_e( 'Timepieces', 'velora' ); ?></a></li>
				</ul>
			</div>

			<div>
				<h3><?php esc_html_e( 'Client Care', 'velora' ); ?></h3>
				<ul class="velora-footer-dotted">
					<li><a href="<?php echo esc_url( home_url( '/help/' ) ); ?>"><?php esc_html_e( 'Track Order', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/help/' ) ); ?>"><?php esc_html_e( 'Size Guide', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/wishlist/' ) ); ?>"><?php esc_html_e( 'Wishlist', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/compare/' ) ); ?>"><?php esc_html_e( 'Compare', 'velora' ); ?></a></li>
				</ul>
			</div>

			<div>
				<h3><?php esc_html_e( 'Maison', 'velora' ); ?></h3>
				<ul class="velora-footer-dotted">
					<li><a href="<?php echo esc_url( home_url( '/atelier/' ) ); ?>"><?php esc_html_e( 'Atelier', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/lookbook/' ) ); ?>"><?php esc_html_e( 'Lookbook', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : wp_login_url() ); ?>"><?php esc_html_e( 'Account', 'velora' ); ?></a></li>
					<li><a href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' ) ); ?>"><?php esc_html_e( 'Private Sale', 'velora' ); ?></a></li>
				</ul>
			</div>
		</div>

		<div class="velora-footer-bottom">
			<span>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php bloginfo( 'name' ); ?>. <?php esc_html_e( 'All rights reserved.', 'velora' ); ?></span>
		</div>
	</div>
</footer>

<?php get_template_part( 'template-parts/modals' ); ?>
<?php wp_footer(); ?>
</body>
</html>
