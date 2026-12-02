<?php
/**
 * Generic Page Template (also renders WooCommerce Cart/Checkout/My Account pages cleanly)
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

get_header();
?>
<section class="velora-section">
	<div class="velora-container">
		<?php while ( have_posts() ) : the_post(); ?>
			<article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
				<header class="velora-sec-head"><h1><?php the_title(); ?></h1></header>
				<div class="velora-page-content"><?php the_content(); ?></div>
			</article>
		<?php endwhile; ?>
	</div>
</section>
<?php
get_footer();
