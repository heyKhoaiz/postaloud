<?php
/**
 * Admin menu.
 *
 * @package PostAloud
 */

namespace PostAloud\Admin;

use PostAloud\Hooks;

defined( 'ABSPATH' ) || exit;

/**
 * One top-level page that hosts the React app.
 */
final class Menu {

	const SLUG = 'postaloud';

	/**
	 * The small PostAloud mark (three bars) as a one-colour SVG, base64-encoded so WordPress repaints it to match the admin colour scheme.
	 */
	const MENU_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjE4Ljc1IDE4Ljc1IDYyLjUgNjIuNSI+PHBhdGggZmlsbD0iYmxhY2siIGQ9Ik0zMS4yNSAxOC43NUgzMS4yNUE2LjI1IDYuMjUgMCAwIDEgMzcuNSAyNVY3NUE2LjI1IDYuMjUgMCAwIDEgMzEuMjUgODEuMjVIMzEuMjVBNi4yNSA2LjI1IDAgMCAxIDI1IDc1VjI1QTYuMjUgNi4yNSAwIDAgMSAzMS4yNSAxOC43NVoiLz48cGF0aCBmaWxsPSJibGFjayIgZD0iTTUwIDE4Ljc1SDUwQTYuMjUgNi4yNSAwIDAgMSA1Ni4yNSAyNVY1MEE2LjI1IDYuMjUgMCAwIDEgNTAgNTYuMjVINTBBNi4yNSA2LjI1IDAgMCAxIDQzLjc1IDUwVjI1QTYuMjUgNi4yNSAwIDAgMSA1MCAxOC43NVoiLz48cGF0aCBmaWxsPSJibGFjayIgZD0iTTY4Ljc1IDI1SDY4Ljc1QTYuMjUgNi4yNSAwIDAgMSA3NSAzMS4yNVY0My43NUE2LjI1IDYuMjUgMCAwIDEgNjguNzUgNTBINjguNzVBNi4yNSA2LjI1IDAgMCAxIDYyLjUgNDMuNzVWMzEuMjVBNi4yNSA2LjI1IDAgMCAxIDY4Ljc1IDI1WiIvPjwvc3ZnPg==';

	/**
	 * Registers hooks.
	 */
	public function register(): void {
		add_action( 'admin_menu', array( $this, 'add' ) );
		add_filter( 'admin_body_class', array( $this, 'body_class' ) );
	}

	/**
	 * Lets the app fill the screen next to the admin menu on its own page only.
	 *
	 * @param string $classes Space-separated body classes.
	 */
	public function body_class( string $classes ): string {
		return self::is_plugin_page() ? $classes . ' postaloud-fullscreen' : $classes;
	}

	/**
	 * Adds the menu page.
	 */
	public function add(): void {
		add_menu_page(
			self::brand(),
			self::brand(),
			'manage_options',
			self::SLUG,
			array( $this, 'render' ),
			self::MENU_ICON,
			58
		);
	}

	/**
	 * The plugin name in the menu and the app header. Filterable for white-label sites.
	 */
	public static function brand(): string {
		$brand = trim( (string) apply_filters( Hooks::BRAND, __( 'PostAloud', 'postaloud' ) ) );
		return '' !== $brand ? $brand : __( 'PostAloud', 'postaloud' );
	}

	/**
	 * The mount point for the app.
	 */
	public function render(): void {
		echo '<div id="postaloud-app" class="postaloud-app"></div>';
	}

	/**
	 * True on the plugin's admin page.
	 */
	public static function is_plugin_page(): bool {
		return isset( $_GET['page'] ) && self::SLUG === $_GET['page']; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	}

	/**
	 * The page URL.
	 */
	public static function url(): string {
		return admin_url( 'admin.php?page=' . self::SLUG );
	}
}
