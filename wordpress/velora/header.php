<?php
/**
 * Header template: Scrolling marquee top bar + slim sticky header (64px desktop / 56px mobile)
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

$velora_cart_count = ( function_exists( 'WC' ) && WC()->cart ) ? WC()->cart->get_cart_contents_count() : 0;
$velora_shop_url   = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' );
$velora_cart_url   = function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' );
$velora_acct_url   = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : wp_login_url();
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<a class="skip-link screen-reader-text" href="#velora-main"><?php esc_html_e( 'Skip to content', 'velora' ); ?></a>

<div class="velora-marquee" aria-label="<?php esc_attr_e( 'Store announcements', 'velora' ); ?>">
	<div class="velora-marquee-track">
		<span><?php esc_html_e( 'Free shipping over $150 • Easy 30-day returns • Authenticity guaranteed • New drops every Friday', 'velora' ); ?></span>
		<span aria-hidden="true"><?php esc_html_e( 'Free shipping over $150 • Easy 30-day returns • Authenticity guaranteed • New drops every Friday', 'velora' ); ?></span>
	</div>
</div>

<header class="velora-header" id="veloraHeader">
	<div class="velora-container velora-header-in">
		<div class="velora-header-left">
			<button type="button" class="velora-icon-btn velora-menu-toggle" id="veloraMobileMenuBtn" aria-label="<?php esc_attr_e( 'Open menu', 'velora' ); ?>">
				<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7h18M3 12h18M3 17h14"/></svg>
			</button>
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="velora-wordmark">
				<svg class="velora-wordmark-mark" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><polygon points="12 2 22 12 12 22 2 12"/><path d="M8 9l4 7 4-7"/></svg>
				<span>VELORA</span>
			</a>
			<nav class="velora-nav" aria-label="<?php esc_attr_e( 'Primary Menu', 'velora' ); ?>">
				<?php
				if ( has_nav_menu( 'velora_primary' ) ) {
					wp_nav_menu( array(
						'theme_location' => 'velora_primary',
						'container'      => false,
						'menu_class'     => 'velora-nav-list',
						'depth'          => 2,
					) );
				} else {
					?>
					<ul class="velora-nav-list">
						<li><a href="<?php echo esc_url( $velora_shop_url ); ?>"><?php esc_html_e( 'Shop', 'velora' ); ?></a></li>
						<li><a href="<?php echo esc_url( velora_category_link( 'women' ) ); ?>"><?php esc_html_e( 'Women', 'velora' ); ?></a></li>
						<li><a href="<?php echo esc_url( velora_category_link( 'men' ) ); ?>"><?php esc_html_e( 'Men', 'velora' ); ?></a></li>
						<li><a href="<?php echo esc_url( velora_category_link( 'perfume' ) ); ?>"><?php esc_html_e( 'Perfume', 'velora' ); ?></a></li>
						<li><a href="<?php echo esc_url( velora_category_link( 'watches' ) ); ?>"><?php esc_html_e( 'Watches', 'velora' ); ?></a></li>
						<li><a href="<?php echo esc_url( home_url( '/lookbook/' ) ); ?>"><?php esc_html_e( 'Lookbook', 'velora' ); ?></a></li>
						<li><a href="<?php echo esc_url( home_url( '/atelier/' ) ); ?>"><?php esc_html_e( 'Atelier', 'velora' ); ?></a></li>
						<li><a href="<?php echo esc_url( home_url( '/help/' ) ); ?>"><?php esc_html_e( 'Help', 'velora' ); ?></a></li>
					</ul>
					<?php
				}
				?>
			</nav>
		</div>

		<div class="velora-header-actions">
			<button type="button" class="velora-icon-btn" id="veloraSearchToggle" aria-label="<?php esc_attr_e( 'Search store', 'velora' ); ?>">
				<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
			</button>
			<a href="<?php echo esc_url( $velora_acct_url ); ?>" class="velora-icon-btn" aria-label="<?php esc_attr_e( 'My Account', 'velora' ); ?>">
				<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/></svg>
			</a>
			<a href="<?php echo esc_url( home_url( '/wishlist/' ) ); ?>" class="velora-icon-btn" aria-label="<?php esc_attr_e( 'Wishlist', 'velora' ); ?>">
				<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21s-7-4.5-9.2-9C1 8.5 3.3 5 6.8 5c2 0 3.7 1.1 5.2 2.8C13.5 6.1 15.2 5 17.2 5 20.7 5 23 8.5 21.2 12 19 16.5 12 21 12 21z"/></svg>
				<span class="velora-count-pill" id="veloraWishCount" hidden>0</span>
			</a>
			<a href="<?php echo esc_url( $velora_cart_url ); ?>" class="velora-icon-btn" aria-label="<?php esc_attr_e( 'Shopping Bag', 'velora' ); ?>">
				<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7V6a3 3 0 0 1 6 0v1"/></svg>
				<span class="velora-count-pill velora-cart-count"><?php echo esc_html( $velora_cart_count ); ?></span>
			</a>
		</div>
	</div>
</header>

<div class="velora-search-overlay" id="veloraSearchOverlay" aria-hidden="true">
	<div class="velora-container">
		<div class="velora-search-head">
			<?php get_search_form(); ?>
			<button type="button" class="velora-btn velora-btn-outline" id="veloraSearchClose"><?php esc_html_e( 'Close', 'velora' ); ?></button>
		</div>
	</div>
</div>

<main id="velora-main" class="velora-main">
