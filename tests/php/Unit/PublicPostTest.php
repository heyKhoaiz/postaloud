<?php
/**
 * Tests for the permission check on the public audio routes.
 *
 * @package PostAloud
 */

namespace PostAloud\Tests\Unit;

use Brain\Monkey\Functions;
use PostAloud\Rest\SettingsController;
use PostAloud\Tests\TestCase;

/**
 * SettingsController::is_public_post().
 */
final class PublicPostTest extends TestCase {

	/** @var \WP_Post */
	private $post;

	/** @var bool */
	private $disabled = false;

	protected function set_up(): void {
		parent::set_up();
		$this->post     = new \WP_Post();
		$this->post->ID = 7;
		Functions\when( 'get_post' )->alias(
			function ( $id ) {
				return 7 === $id ? $this->post : null;
			}
		);
		Functions\when( 'is_post_type_viewable' )->alias(
			static function ( $type ) {
				return in_array( $type, array( 'post', 'page' ), true );
			}
		);
		Functions\when( 'get_post_meta' )->alias(
			function () {
				return $this->disabled ? '1' : '';
			}
		);
	}

	private function allowed( int $id = 7 ): bool {
		return ( new SettingsController() )->is_public_post( new \WP_REST_Request( array( 'id' => (string) $id ) ) );
	}

	public function test_allows_a_published_public_post(): void {
		$this->assertTrue( $this->allowed() );
	}

	public function test_refuses_a_missing_post(): void {
		$this->assertFalse( $this->allowed( 99 ) );
	}

	public function test_refuses_an_unpublished_post(): void {
		$this->post->post_status = 'draft';
		$this->assertFalse( $this->allowed() );
	}

	public function test_refuses_a_password_protected_post(): void {
		$this->post->post_password = 'secret';
		$this->assertFalse( $this->allowed() );
	}

	public function test_refuses_a_post_type_that_is_not_publicly_viewable(): void {
		$this->post->post_type = 'wp_block';
		$this->assertFalse( $this->allowed() );
	}

	public function test_refuses_a_post_with_audio_turned_off(): void {
		$this->disabled = true;
		$this->assertFalse( $this->allowed() );
	}
}
