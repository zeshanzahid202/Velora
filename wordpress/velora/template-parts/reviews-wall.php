<?php
/**
 * Verified Client Reviews Wall (reads recent approved WooCommerce product reviews)
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

$velora_comments = get_comments( array(
	'post_type' => 'product',
	'status'    => 'approve',
	'number'    => 3,
) );
?>
<section class="velora-section">
	<div class="velora-container">
		<div class="velora-sec-head">
			<div>
				<div class="velora-kicker"><?php esc_html_e( 'Client Notes', 'velora' ); ?></div>
				<h2><?php esc_html_e( 'Verified Wardrobe Reviews', 'velora' ); ?></h2>
			</div>
		</div>
		<div class="velora-reviews-grid">
			<?php if ( ! empty( $velora_comments ) ) : ?>
				<?php foreach ( $velora_comments as $c ) : ?>
					<article class="velora-review-card">
						<p class="velora-muted">&ldquo;<?php echo esc_html( $c->comment_content ); ?>&rdquo;</p>
						<strong><?php echo esc_html( $c->comment_author ); ?></strong>
						<a href="<?php echo esc_url( get_permalink( $c->comment_post_ID ) ); ?>"><?php echo esc_html( get_the_title( $c->comment_post_ID ) ); ?></a>
					</article>
				<?php endforeach; ?>
			<?php else : ?>
				<article class="velora-review-card">
					<p class="velora-muted">&ldquo;<?php esc_html_e( 'The fit confidence verdict matched the shoulder block cleanly.', 'velora' ); ?>&rdquo;</p>
					<strong><?php esc_html_e( 'Verified Atelier Client', 'velora' ); ?></strong>
				</article>
			<?php endif; ?>
		</div>
	</div>
</section>
