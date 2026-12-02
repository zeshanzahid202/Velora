<?php
/**
 * Fallback Index Template
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<section class="velora-section">
	<div class="velora-container">
		<?php if ( have_posts() ) : ?>
			<?php while ( have_posts() ) : the_post(); ?>
				<article id="post-<?php the_ID(); ?>" <?php post_class( 'velora-entry' ); ?>>
					<h1><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h1>
					<div class="velora-entry-content"><?php the_excerpt(); ?></div>
				</article>
			<?php endwhile; ?>
			<?php the_posts_pagination(); ?>
		<?php else : ?>
			<p><?php esc_html_e( 'No content found.', 'velora' ); ?></p>
		<?php endif; ?>
	</div>
</section>
<?php
get_footer();
