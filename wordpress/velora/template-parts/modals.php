<?php
/**
 * Shared Size Guide & Fit Finder Modals for WordPress Theme
 *
 * @package VELORA
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="velora-modal" id="veloraSizeGuideModal" aria-hidden="true" role="dialog" aria-modal="true">
	<div class="velora-modal-card">
		<button type="button" class="velora-modal-close" data-velora-close aria-label="<?php esc_attr_e( 'Close size guide', 'velora' ); ?>">✕</button>
		<div class="velora-kicker"><?php esc_html_e( 'Precision Sizing', 'velora' ); ?></div>
		<h2><?php esc_html_e( 'Atelier Size Guide & International Conversion', 'velora' ); ?></h2>
		<table class="velora-table">
			<thead><tr><th>VELORA</th><th>US</th><th>UK</th><th>EU</th><th>Chest (cm)</th></tr></thead>
			<tbody>
				<tr><td>XS</td><td>2</td><td>6</td><td>34</td><td>80–84</td></tr>
				<tr><td>S</td><td>4–6</td><td>8–10</td><td>36–38</td><td>85–89</td></tr>
				<tr><td>M</td><td>8–10</td><td>12</td><td>40</td><td>90–95</td></tr>
				<tr><td>L</td><td>12</td><td>14</td><td>42</td><td>96–102</td></tr>
				<tr><td>XL</td><td>14–16</td><td>16–18</td><td>44</td><td>103–110</td></tr>
			</tbody>
		</table>
	</div>
</div>

<div class="velora-modal" id="veloraFitFinderModal" aria-hidden="true" role="dialog" aria-modal="true">
	<div class="velora-modal-card">
		<button type="button" class="velora-modal-close" data-velora-close aria-label="<?php esc_attr_e( 'Close fit finder', 'velora' ); ?>">✕</button>
		<div class="velora-kicker"><?php esc_html_e( 'Certain Fit', 'velora' ); ?></div>
		<h2><?php esc_html_e( 'VELORA Fit Finder', 'velora' ); ?></h2>
		<form id="veloraWpFitForm" class="velora-fit-form">
			<label><?php esc_html_e( 'Height (cm)', 'velora' ); ?><input type="number" name="height" value="172" min="140" max="210" required></label>
			<label><?php esc_html_e( 'Weight (kg)', 'velora' ); ?><input type="number" name="weight" value="64" min="40" max="150" required></label>
			<label><?php esc_html_e( 'Fit Preference', 'velora' ); ?>
				<select name="pref">
					<option value="true"><?php esc_html_e( 'True to block', 'velora' ); ?></option>
					<option value="tailored"><?php esc_html_e( 'Close tailored fit', 'velora' ); ?></option>
					<option value="relaxed"><?php esc_html_e( 'Relaxed layering', 'velora' ); ?></option>
				</select>
			</label>
			<button type="submit" class="velora-btn velora-btn-primary"><?php esc_html_e( 'Recommend Size', 'velora' ); ?></button>
			<div id="veloraWpFitOut" class="velora-fit-out"></div>
		</form>
	</div>
</div>
