<?php
declare(strict_types=1);
error_reporting(E_ALL);
ini_set("display_errors", "0");

require_once __DIR__ . "/bootstrap.php";

apiRun($ctx, function () use ($ctx, $config) {
	$raw = file_get_contents("php://input");
	$data = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);

	$list = $data["data"] ?? [];
	if (empty($list)) apiSuccess();

	$binUserId = uuidToBin($data["userid"]);
	$binSessionId = uuidToBin($data["sessionid"]);

	if (!isValidSession($ctx, $binUserId, $binSessionId)) {
		throw new ApiException(401, "invalid_session");
	}
	if (!userGroupsSatisfyConditions($ctx, $binUserId, [[
			"parent" => "management",
		]])
	) {
		throw new ApiException(403, "insufficient_permissions");
	}

	$ctx->db->beginTransaction();

// SEC Prepare Options

	$deleteOptionStmt = null;
	$upsertOptionStmt = null;

	if (!empty($list["options"])) {
		$deleteOptionStmt = $ctx->db->prepare("
			DELETE FROM `settings_options`
			WHERE `id` = :id
		");
		$upsertOptionStmt = $ctx->db->prepare("
			INSERT INTO `settings_options` (
				`id`, `enumid`, `value`, `srt`, `enabled`, `extra`
			) VALUES (
				:id, :enumid, :value, :srt, :enabled, :extra
			)
			ON DUPLICATE KEY UPDATE
				`enumid`  = VALUES(`enumid`),
				`value`   = VALUES(`value`),
				`srt`     = VALUES(`srt`),
				`enabled` = VALUES(`enabled`),
				`extra`   = VALUES(`extra`)
		");
	}

// SEC Prepare Enums
	
	$deleteEnumStmt = null;
	$upsertEnumStmt = null;

	if (!empty($list["enums"])) {
		$deleteEnumStmt = $ctx->db->prepare("
			DELETE FROM `settings_enums`
			WHERE `id` = :id
		");
		$upsertEnumStmt = $ctx->db->prepare("
			INSERT INTO `settings_enums` (
				`id`, `type`, `name`, `description`, `srt`
			) VALUES (
				:id, :type, :name, :description, :srt
			)
			ON DUPLICATE KEY UPDATE
				`type`        = VALUES(`type`),
				`name`        = VALUES(`name`),
				`description` = VALUES(`description`),
				`srt`         = VALUES(`srt`)
		");
	}

// SEC Prepare UsersVoc
	
	$deleteUsersVocStmt = null;
	$upsertUsersVocStmt = null;

	if (!empty($list["usersvoc"])) {
		$deleteUsersVocStmt = $ctx->db->prepare("
			DELETE FROM `settings_users_voc`
			WHERE `id` = :id
		");
		$upsertUsersVocStmt = $ctx->db->prepare("
			INSERT INTO `settings_users_voc` (
				`id`, `groupid`, `type`, `baseval`, `enumid`, `name`, `description`, `public`, `srt`
			) VALUES (
				:id, :groupid, :type, :baseval, :enumid, :name, :description, :public, :srt
			)
			ON DUPLICATE KEY UPDATE
				`groupid`     = VALUES(`groupid`),
				`type`        = VALUES(`type`),
				`baseval`     = VALUES(`baseval`),
				`enumid`      = VALUES(`enumid`),
				`name`        = VALUES(`name`),
				`description` = VALUES(`description`),
				`public`      = VALUES(`public`),
				`srt`         = VALUES(`srt`)
		");
	}

// SEC Prepare Groups
	
	$deleteGroupStmt = null;
	$upsertGroupStmt = null;

	if (!empty($list["groups"])) {
		$deleteGroupStmt = $ctx->db->prepare("
			DELETE FROM `settings_groups`
			WHERE `id` = :id
		");
		$upsertGroupStmt = $ctx->db->prepare("
			INSERT INTO `settings_groups` (
				`id`, `parent`, `name`, `description`, `srt`
			) VALUES (
				:id, :parent, :name, :description, :srt
			)
			ON DUPLICATE KEY UPDATE
				`parent`      = VALUES(`parent`),
				`name`        = VALUES(`name`),
				`description` = VALUES(`description`),
				`srt`         = VALUES(`srt`)
		");
	}

// SEC Transaction DELETE Options

	if ($deleteOptionStmt) {
		foreach ($list["options"] as $row) {
			if (!empty($row["deleted"])) {
				$deleteOptionStmt->execute([
					":id" => (int) $row["id"],
				]);
			}
		}
	}

// SEC Transaction DELETE UsersVoc

	if ($deleteUsersVocStmt) {
		foreach ($list["usersvoc"] as $row) {
			if (!empty($row["deleted"])) {
				$deleteUsersVocStmt->execute([
					":id" => (int) $row["id"],
				]);
			}
		}
	}

// SEC Transaction DELETE Enums

	if ($deleteEnumStmt) {
		foreach ($list["enums"] as $row) {
			if (!empty($row["deleted"])) {
				$deleteEnumStmt->execute([
					":id" => (int) $row["id"],
				]);
			}
		}
	}

// SEC Transaction DELETE Groups

	if ($deleteGroupStmt) {
		foreach ($list["groups"] as $row) {
			if (!empty($row["deleted"])) {
				$deleteGroupStmt->execute([
					":id" => (int) $row["id"],
				]);
			}
		}
	}

// SEC Transaction ADD/UPDATE Enums

	if ($upsertEnumStmt) {
		foreach ($list["enums"] as $row) {
			if (!empty($row["added"]) || !empty($row["updated"])) {
				$upsertEnumStmt->execute([
					":id"          => (int) $row["id"],
					":type"        => (int) $row["type"],
					":name"        => $row["name"] ?? null,
					":description" => $row["description"] ?? null,
					":srt"         => (float) ($row["srt"] ?? 10),
				]);
			}
		}
	}

// SEC Transaction ADD/UPDATE Options

	if ($upsertOptionStmt) {
		foreach ($list["options"] as $row) {
			if (!empty($row["added"]) || !empty($row["updated"])) {
				$upsertOptionStmt->execute([
					":id"      => (int) $row["id"],
					":enumid"  => (int) $row["enumid"],
					":value"   => prepareSettingValue($row["value"], (int) $row["type"]),
					":srt"     => (float) ($row["srt"] ?? 10),
					":enabled" => !empty($row["enabled"]) ? 1 : 0,
					":extra"   => isset($row["extra"])
						? mb_strcut((string) $row["extra"], 0, 255, "8bit")
						: null
					,
				]);
			}
		}
	}

// SEC Transaction ADD/UPDATE UsersVoc

	if ($upsertUsersVocStmt) {
		foreach ($list["usersvoc"] as $row) {
			if (!empty($row["added"]) || !empty($row["updated"])) {
				$upsertUsersVocStmt->execute([
					":id"          => (int) $row["id"],
					":groupid"     => $row["groupid"] !== null ? (int) $row["groupid"] : null,
					":type"        => (int) $row["type"],
					":baseval"     => prepareSettingValue($row["baseval"], (int) $row["type"]),
					":enumid"      => $row["enumid"] ?? null,
					":name"        => $row["name"] ?? null,
					":description" => $row["description"] ?? null,
					":public"      => !empty($row["public"]) ? 1 : 0,
					":srt"         => (float) ($row["srt"] ?? 10),
				]);
			}
		}
	}

// SEC Transaction ADD/UPDATE Groups

	if ($upsertGroupStmt) {
		foreach ($list["groups"] as $row) {
			if (!empty($row["added"]) || !empty($row["updated"])) {
				$upsertGroupStmt->execute([
					":id"          => (int) $row["id"],
					":parent"      => $row["parent"] !== null ? (int) $row["parent"] : null,
					":name"        => $row["name"] ?? null,
					":description" => $row["description"] ?? null,
					":srt"         => (float) ($row["srt"] ?? 10),
				]);
			}
		}
	}

	$ctx->db->commit();
	apiSuccess();
});
