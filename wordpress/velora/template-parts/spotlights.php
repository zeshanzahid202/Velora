<?php
/**
 * Editorial Spotlights & Shopper USP Band
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;
?>
<section class="velora-section">
	<div class="velora-container">
		<div class="velora-spotlight">
			<div class="velora-spotlight-media">
				<img src="<?php echo esc_url( velora_asset_image( 'editorial/editorial-perfume.jpg' ) ); ?>" alt="<?php esc_attr_e( 'VELORA Eau de Parfum bottle on travertine stone', 'velora' ); ?>" loading="lazy">
			</div>
			<div class="velora-spotlight-body">
				<div class="velora-kicker"><?php esc_html_e( 'Haute Parfumerie', 'velora' ); ?></div>
				<h2><?php esc_html_e( 'Bottled in Grasse. Remembered past midnight.', 'velora' ); ?></h2>
				<p class="velora-muted"><?php esc_html_e( 'Small-batch Eau de Parfum and Extrait compositions built on smoked oud, Florentine iris and warm labdanum.', 'velora' ); ?></p>
				<a href="<?php echo esc_url( velora_category_link( 'perfume' ) ); ?>" class="velora-btn velora-btn-primary"><?php esc_html_e( 'Explore Fragrance', 'velora' ); ?></a>
			</div>
		</div>
	</div>
</section>

<section class="velora-section">
	<div class="velora-container">
		<div class="velora-spotlight velora-spotlight-rev">
			<div class="velora-spotlight-media">
				<img src="<?php echo esc_url( velora_asset_image( 'editorial/editorial-watches.jpg' ) ); ?>" alt="<?php esc_attr_e( 'Champagne dial Swiss-style dress timepiece', 'velora' ); ?>" loading="lazy">
			</div>
			<div class="velora-spotlight-body">
				<div class="velora-kicker"><?php esc_html_e( 'Horology', 'velora' ); ?></div>
				<h2><?php esc_html_e( 'Mechanical precision in brushed gold and sapphire.', 'velora' ); ?></h2>
				<p class="velora-muted"><?php esc_html_e( 'Slim dress proportions from 38mm to 40mm engineered to glide cleanly beneath a tailored cuff.', 'velora' ); ?></p>
				<a href="<?php echo esc_url( velora_category_link( 'watches' ) ); ?>" class="velora-btn velora-btn-primary"><?php esc_html_e( 'Explore Timepieces', 'velora' ); ?></a>
			</div>
		</div>
	</div>
</section>

<section class="velora-section velora-usp-band">
	<div class="velora-container">
		<div class="velora-sec-head">
			<div>
				<div class="velora-kicker"><?php esc_html_e( 'The VELORA Standard', 'velora' ); ?></div>
				<h2><?php esc_html_e( 'Fitted, not guessed.', 'velora' ); ?></h2>
			</div>
			<p class="velora-muted"><?php esc_html_e( 'Curated looks, honest stock, easy returns — luxury that fits, arrives and feels certain before you pay.', 'velora' ); ?></p>
		</div>
		<div class="velora-usp-grid">
			<div class="velora-usp-card"><h3><?php esc_html_e( 'Precision Fit Finder', 'velora' ); ?></h3><p class="velora-muted"><?php esc_html_e( 'Model measurements and fit confidence notes on every garment.', 'velora' ); ?></p></div>
			<div class="velora-usp-card"><h3><?php esc_html_e( 'Honest Stock', 'velora' ); ?></h3><p class="velora-muted"><?php esc_html_e( 'Real WooCommerce inventory per colour and size variation.', 'velora' ); ?></p></div>
			<div class="velora-usp-card"><h3><?php esc_html_e( 'Complimentary Over $150', 'velora' ); ?></h3><p class="velora-muted"><?php esc_html_e( 'Automatic express shipping progress inside your bag.', 'velora' ); ?></p></div>
			<div class="velora-usp-card"><h3><?php esc_html_e( 'Easy 30-Day Returns', 'velora' ); ?></h3><p class="velora-muted"><?php esc_html_e( 'Try pieces in your own wardrobe with effortless returns.', 'velora' ); ?></p></div>
		</div>
	</div>
</section>
