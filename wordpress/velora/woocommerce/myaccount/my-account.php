<?php
/**
 * WooCommerce My Account Wrapper — Uses WooCommerce native account, orders, and addresses.
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;

echo '<div class="velora-wc-account-shell">';
if ( defined( 'WC_ABSPATH' ) && file_exists( WC_ABSPATH . 'templates/myaccount/my-account.php' ) ) {
	include WC_ABSPATH . 'templates/myaccount/my-account.php';
}
echo '</div>';
