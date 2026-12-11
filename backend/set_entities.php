<?php
declare(strict_types=1);
error_reporting(E_ALL);
ini_set("display_errors", "0");

require_once __DIR__ . "/bootstrap.php";

const MAX_SYNC_ENTITIES = 1000;
$stmtCache = [];
$filesToDelete = [];

function getCachedStmt(AppContext $ctx, string $key, string $sql): PDOStatement {
	global $stmtCache;
	if (!isset($stmtCache[$key])) {
		$stmtCache[$key] = $ctx->db->prepare($sql);
	}
	return $stmtCache[$key];
}

// Helpers

function getById(
	AppContext $ctx,
	string $table,
	string $id,
	bool $forUpdate = false,
): array|false {
	$sql = "
		SELECT * FROM `$table`
		WHERE id = :id
		LIMIT 1
	";
	if ($forUpdate) $sql .= " FOR UPDATE";
	$key = "get_by_$table" . ($forUpdate ? "_lock" : "");
	$stmt = getCachedStmt($ctx, $key, $sql);
	$stmt->execute([":id" => uuidToBin($id)]);
	return $stmt->fetch(PDO::FETCH_ASSOC);
}

function getEntityForUser(
	AppContext $ctx,
	string $table,
	string $id,
	string $binUserId,
): array|false|null {
	$entity = getById($ctx, $table, $id, true);
	if (!$entity) return null;
	if ($entity["userid"] !== $binUserId) return false;
	return $entity;
}

function userPointIds(AppContext $ctx, string $binUserId): array {
	$sql = "
		SELECT pointid
		FROM places
		WHERE userid = :userid
		UNION
		SELECT pr.pointid
		FROM pointroute pr
		JOIN routes r ON r.id = pr.routeid
		WHERE r.userid = :userid
	";
	$pointRefsStmt = getCachedStmt($ctx, "user_point_ids", $sql);
	$pointRefsStmt->execute([":userid" => $binUserId]);
	$pointIds = [];
	while ($id = $pointRefsStmt->fetchColumn()) {
		$pointIds[$id] = true;
	}
	return $pointIds;
}

function cleanupPointIfOrphaned(AppContext $ctx, ?string $binPointId): void {
	if ($binPointId === null) return;
	$sqlCount = "
		SELECT COUNT(*) AS refcount
		FROM (
			SELECT pointid FROM places WHERE pointid = :placepointid
			UNION ALL
			SELECT pointid FROM pointroute WHERE pointid = :routepointid
		) t;
	";
	$pointRefsStmt = getCachedStmt($ctx, "count_point_refs", $sqlCount);
	$pointRefsStmt->execute([
		":placepointid" => $binPointId,
		":routepointid" => $binPointId,
	]);
	$pointRefs = $pointRefsStmt->fetch(PDO::FETCH_ASSOC);

	if ((int) $pointRefs["refcount"] === 0) {
		$sqlDel = "
			DELETE FROM points
			WHERE id = :pointid
		";
		$delPointStmt = getCachedStmt($ctx, "del_orphan_point", $sqlDel);
		$delPointStmt->execute([":pointid" => $binPointId]);
	}
}

// SEC Images

function updateImagesOf(AppContext $ctx, array $entity, string $binEntityId): void {
	if ($entity["type"] !== "place" && $entity["type"] !== "route") return;
	global $config, $filesToDelete;

	$idField = $entity["type"] === "place" ? "placeid" : "routeid";

	$keepIds = array_keys($entity["images"] ?? []);
	if (($entity["deleted"] ?? false) === true) $keepIds = [];

	if (!empty($keepIds)) {
		$keepIdsBin = array_map("uuidToBin", $keepIds);
		$placeholders = implode(",", array_fill(0, count($keepIdsBin), "?"));
		$sqlAdopt = "
			UPDATE images
			SET $idField = ?
			WHERE $idField IS NULL
				AND id IN ($placeholders)
		";
		$adoptStmt = $ctx->db->prepare($sqlAdopt);
		$adoptStmt->execute(array_merge([$binEntityId], $keepIdsBin));
	}

	$sqlSelect = "
		SELECT id, file FROM images
		WHERE $idField = :entityid
	";
	$stmt = getCachedStmt($ctx, "select_images_$idField", $sqlSelect);
	$stmt->execute([":entityid" => $binEntityId]);
	$images = $stmt->fetchAll(PDO::FETCH_ASSOC);

	foreach ($images as $img) {
		$uuid = binToUuid($img["id"]);

		if (!in_array($uuid, $keepIds, true)) {
			$sqlDelImg = "
				DELETE FROM images
				WHERE id = :id
			";
			$del = getCachedStmt($ctx, "delete_image_by_id", $sqlDelImg);
			$del->execute([":id" => $img["id"]]);

			if ($del->rowCount()) {
				$filesToDelete[
					$config["dirs"]["uploads"]["images"]["big"] . $img["file"]
				] = true;
				$filesToDelete[
					$config["dirs"]["uploads"]["images"]["small"] . $img["file"]
				] = true;
			}
		} else {
			$sqlUpdImg = "
				UPDATE images
				SET committed = 1, srt = :srt
				WHERE id = :id
			";
			$upd = getCachedStmt($ctx, "update_image_srt", $sqlUpdImg);
			$upd->execute([
				":id" => $img["id"],
				":srt" => (float) ($entity["images"][$uuid]["srt"] ?? 10.0),
			]);
		}
	}
}

// SEC Points

function addPoint(AppContext $ctx, array $row): void {
	$sql = "
		INSERT INTO points (
			id, latitude, longitude, altitude, location
		) VALUES (
			:id,
			:latitude,
			:longitude,
			:altitude,
			ST_GeomFromText(CONCAT('POINT(', :longitude, ' ', :latitude, ')'), 4326)
		)
		ON DUPLICATE KEY UPDATE
			latitude  = VALUES(latitude),
			longitude = VALUES(longitude),
			altitude  = VALUES(altitude),
			location  = VALUES(location)
	";
	$stmt = getCachedStmt($ctx, "add_point", $sql);
	$stmt->execute([
		":id"        => uuidToBin($row["id"]),
		":latitude"  => $row["latitude"] ?? 0,
		":longitude" => $row["longitude"] ?? 0,
		":altitude"  => $row["altitude"] ?? null,
	]);
}

function updatePoint(AppContext $ctx, array $row): void {
	$sql = "
		UPDATE points
		SET
			latitude  = :latitude,
			longitude = :longitude,
			altitude  = :altitude,
			location  = ST_GeomFromText(CONCAT('POINT(', :longitudeloc, ' ', :latitudeloc, ')'), 4326)
		WHERE id = :id
	";
	$stmt = getCachedStmt($ctx, "update_point", $sql);
	$stmt->execute([
		":id"           => uuidToBin($row["id"]),
		":latitude"     => $row["latitude"] ?? 0,
		":latitudeloc"  => $row["latitude"] ?? 0,
		":longitude"    => $row["longitude"] ?? 0,
		":longitudeloc" => $row["longitude"] ?? 0,
		":altitude"     => $row["altitude"] ?? null,
	]);
}

// SEC Places

function addPlace(AppContext $ctx, array $row, string $binUserId): void {
	$sql = "
		INSERT INTO places (
			id, pointid, folderid, name, description, link, time, srt, geomark, common, userid
		) VALUES (
			:id,
			:pointid,
			:folderid,
			:name,
			:description,
			:link,
			:time,
			:srt,
			:geomark,
			:common,
			:userid
		)
		ON DUPLICATE KEY UPDATE
			pointid     = VALUES(pointid),
			folderid    = VALUES(folderid),
			name        = VALUES(name),
			description = VALUES(description),
			link        = VALUES(link),
			time        = VALUES(time),
			srt         = VALUES(srt),
			geomark     = VALUES(geomark),
			common      = VALUES(common)
	";
	$stmt = getCachedStmt($ctx, "add_place", $sql);

	$binPlaceId = uuidToBin($row["id"]);
	$binFolderId = isset($row["folderid"]) && $row["folderid"] !== null
		? uuidToBin($row["folderid"])
		: null
	;
	$time = !empty($row["time"]) ? (int) $row["time"] : null;

	$stmt->execute([
		":id"          => $binPlaceId,
		":pointid"     => uuidToBin($row["pointid"]),
		":name"        => $row["name"] ?? null,
		":description" => $row["description"] ?? null,
		":link"        => $row["link"] ?? null,
		":time"        => $time,
		":srt"         => (float) ($row["srt"] ?? 10.0),
		":geomark"     => (int) ($row["geomark"] ?? 0),
		":common"      => (int) ($row["common"] ?? 0),
		":userid"      => $binUserId,
		":folderid"    => $binFolderId,
	]);
	updateImagesOf($ctx, $row, $binPlaceId);
}

function updatePlace(AppContext $ctx, array $row, string $binUserId): void {
	$binPointId = !empty($row["pointid"])
		? uuidToBin($row["pointid"])
		: null
	;
	$binFolderId = isset($row["folderid"]) && $row["folderid"] !== null
		? uuidToBin($row["folderid"])
		: null
	;
	$time = !empty($row["time"]) ? (int) $row["time"] : null;
	$binPlaceId = uuidToBin($row["id"]);

	if ($binPointId !== null) {
		$sql = "
			UPDATE places
			SET
				pointid     = :pointid,
				folderid    = :folderid,
				name        = :name,
				description = :description,
				link        = :link,
				time        = :time,
				srt         = :srt,
				geomark     = :geomark,
				common      = :common
			WHERE id = :id
				AND userid = :userid
		";
		$stmt = getCachedStmt($ctx, "update_place_with_point", $sql);
		$bindingArray = [":pointid" => $binPointId];
	} else {
		$sql = "
			UPDATE places
			SET
				folderid    = :folderid,
				name        = :name,
				description = :description,
				link        = :link,
				time        = :time,
				srt         = :srt,
				geomark     = :geomark,
				common      = :common
			WHERE id = :id
				AND userid = :userid
		";
		$stmt = getCachedStmt($ctx, "update_place_no_point", $sql);
		$bindingArray = [];
	}
	$bindingArray += [
		":id"          => $binPlaceId,
		":name"        => $row["name"] ?? null,
		":description" => $row["description"] ?? null,
		":link"        => $row["link"] ?? null,
		":time"        => $time,
		":srt"         => (float) ($row["srt"] ?? 10.0),
		":geomark"     => (int) ($row["geomark"] ?? 0),
		":common"      => (int) ($row["common"] ?? 0),
		":userid"      => $binUserId,
		":folderid"    => $binFolderId,
	];

	$stmt->execute($bindingArray);
	updateImagesOf($ctx, $row, $binPlaceId);
}

function deletePlace(AppContext $ctx, array $row, string $binUserId): void {
	$binPlaceId = uuidToBin($row["id"]);
	updateImagesOf($ctx, $row, $binPlaceId);
	$sql = "
		DELETE FROM places
		WHERE id = :id
			AND userid = :userid
	";
	$delPlaceStmt = getCachedStmt($ctx, "delete_place", $sql);
	$delPlaceStmt->execute([
		":id" => $binPlaceId,
		":userid" => $binUserId,
	]);
}

// SEC Routes

function addRoute(AppContext $ctx, array $row, string $binUserId): void {
	$binRouteId = uuidToBin($row["id"]);
	$binFolderId = isset($row["folderid"]) && $row["folderid"] !== null
		? uuidToBin($row["folderid"])
		: null
	;
	$time = !empty($row["time"]) ? (int) $row["time"] : null;

	$sqlRoute = "
		INSERT INTO routes (
			id, folderid, name, description, link, time, srt, geomarks, common, userid
		) VALUES (
			:id,
			:folderid,
			:name,
			:description,
			:link,
			:time,
			:srt,
			:geomarks,
			:common,
			:userid
		)
		ON DUPLICATE KEY UPDATE
			folderid    = VALUES(folderid),
			name        = VALUES(name),
			description = VALUES(description),
			link        = VALUES(link),
			time        = VALUES(time),
			srt         = VALUES(srt),
			geomarks    = VALUES(geomarks),
			common      = VALUES(common)
	";
	$stmtRoute = getCachedStmt($ctx, "add_route", $sqlRoute);
	$stmtRoute->execute([
		":id"          => $binRouteId,
		":folderid"    => $binFolderId,
		":name"        => $row["name"] ?? null,
		":description" => $row["description"] ?? null,
		":srt"         => (float) ($row["srt"] ?? 10.0),
		":time"        => $time,
		":link"        => $row["link"] ?? null,
		":geomarks"    => (int) ($row["geomarks"] ?? 0),
		":common"      => (int) ($row["common"] ?? 0),
		":userid"      => $binUserId,
	]);

	$sqlDelPR = "
		DELETE FROM pointroute
		WHERE routeid = :id
	";
	$delPRStmt = getCachedStmt($ctx, "delete_pointroute_by_route", $sqlDelPR);
	$delPRStmt->execute([":id" => $binRouteId]);

	if (!empty($row["points"]) && is_array($row["points"])) {
		$sqlPR = "
			INSERT INTO pointroute (routeid, pointid, name, description, srt)
			VALUES (:id, :pid, :name, :description, :srt)
		";
		$insPR = getCachedStmt($ctx, "add_pointroute", $sqlPR);
		foreach ($row["points"] as $index => $pMeta) {
			if (!empty($pMeta["id"])) {
				$insPR->execute([
					":id"          => $binRouteId,
					":pid"         => uuidToBin($pMeta["id"]),
					":name"        => $pMeta["name"] ?? null,
					":description" => $pMeta["description"] ?? null,
					":srt"         => $index,
				]);
			}
		}
	}
	updateImagesOf($ctx, $row, $binRouteId);
}

function updateRoute(AppContext $ctx, array $row, string $binUserId): void {
	$binRouteId = uuidToBin($row["id"]);
	$binFolderId = isset($row["folderid"]) && $row["folderid"] !== null
		? uuidToBin($row["folderid"])
		: null
	;
	$time = !empty($row["time"]) ? (int) $row["time"] : null;

	$sqlRoute = "
		UPDATE routes
		SET
			folderid    = :folderid,
			name        = :name,
			description = :description,
			time        = :time,
			link        = :link,
			srt         = :srt,
			geomarks    = :geomarks,
			common      = :common
		WHERE id = :id
			AND userid = :userid
	";
	$stmtRoute = getCachedStmt($ctx, "update_route", $sqlRoute);
	$stmtRoute->execute([
		":folderid"    => $binFolderId,
		":name"        => $row["name"] ?? null,
		":description" => $row["description"] ?? null,
		":time"        => $time,
		":link"        => $row["link"] ?? null,
		":srt"         => (float) ($row["srt"] ?? 10.0),
		":geomarks"    => (int) ($row["geomarks"] ?? 0),
		":common"      => (int) ($row["common"] ?? 0),
		":id"          => $binRouteId,
		":userid"      => $binUserId,
	]);

	$sqlDelPR = "
		DELETE FROM pointroute
		WHERE routeid = :id
	";
	$delPRStmt = getCachedStmt($ctx, "delete_pointroute_by_route", $sqlDelPR);
	$delPRStmt->execute([":id" => $binRouteId]);

	if (!empty($row["points"]) && is_array($row["points"])) {
		$sqlPR = "
			INSERT INTO pointroute (routeid, pointid, name, description, srt)
			VALUES (:id, :pid, :name, :description, :srt)
		";
		$insPR = getCachedStmt($ctx, "add_pointroute", $sqlPR);
		foreach ($row["points"] as $index => $pMeta) {
			if (!empty($pMeta["id"])) {
				$insPR->execute([
					":id"          => $binRouteId,
					":pid"         => uuidToBin($pMeta["id"]),
					":name"        => $pMeta["name"] ?? null,
					":description" => $pMeta["description"] ?? null,
					":srt"         => $index,
				]);
			}
		}
	}
	updateImagesOf($ctx, $row, $binRouteId);
}

function deleteRoute(AppContext $ctx, array $row, string $binUserId): void {
	$binRouteId = uuidToBin($row["id"]);
	updateImagesOf($ctx, $row, $binRouteId);
	$sqlDelPR = "
		DELETE FROM pointroute
		WHERE routeid = :id
	";
	$delPRStmt = getCachedStmt($ctx, "delete_pointroute_by_route", $sqlDelPR);
	$delPRStmt->execute([":id" => $binRouteId]);
	$sqlDelRoute = "
		DELETE FROM routes
		WHERE id = :id
			AND userid = :userid
	";
	$delRouteStmt = getCachedStmt($ctx, "delete_route", $sqlDelRoute);
	$delRouteStmt->execute([
		":id"     => $binRouteId,
		":userid" => $binUserId,
	]);
}

// SEC Folders

function addFolder(AppContext $ctx, array $row, string $binUserId): void {
	$sql = "
		INSERT INTO folders (
			id, parent, userid, context, name, description, srt, geomarks
		) VALUES (
			:id, :parent, :userid, :context, :name, :description, :srt, :geomarks
		)
		ON DUPLICATE KEY UPDATE
			parent      = VALUES(parent),
			context     = VALUES(context),
			name        = VALUES(name),
			description = VALUES(description),
			srt         = VALUES(srt),
			geomarks    = VALUES(geomarks)
	";
	$stmt = getCachedStmt($ctx, "add_folder", $sql);
	$stmt->execute([
		":id"          => uuidToBin($row["id"]),
		":parent"      => uuidToBin($row["parent"]),
		":userid"      => $binUserId,
		":context"     => $row["context"] ?? "places",
		":name"        => $row["name"] ?? null,
		":description" => $row["description"] ?? null,
		":srt"         => (float) ($row["srt"] ?? 10.0),
		":geomarks"    => (int) ($row["geomarks"] ?? 0),
	]);
}

function updateFolder(AppContext $ctx, array $row, string $binUserId): void {
	$sql = "
		UPDATE folders
		SET
			parent      = :parent,
			context     = :context,
			name        = :name,
			description = :description,
			srt         = :srt,
			geomarks    = :geomarks
		WHERE id = :id
			AND userid = :userid
	";
	$stmt = getCachedStmt($ctx, "update_folder", $sql);
	$stmt->execute([
		":id"          => uuidToBin($row["id"]),
		":parent"      => uuidToBin($row["parent"]),
		":userid"      => $binUserId,
		":context"     => $row["context"] ?? "places",
		":name"        => $row["name"] ?? "",
		":description" => $row["description"] ?? "",
		":srt"         => (float) ($row["srt"] ?? 10.0),
		":geomarks"    => (int) ($row["geomarks"] ?? 0),
	]);
}

// SEC Transaction

apiRun($ctx, function () use ($ctx, $config, &$filesToDelete) {
	$raw = file_get_contents("php://input");
	$data = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
	$binUserId = uuidToBin($data["userid"]);
	$binSessionId = uuidToBin($data["sessionid"]);
	$list = $data["data"] ?? [];

	if (!isValidSession($ctx, $binUserId, $binSessionId)) {
		throw new ApiException(401, "invalid_session");
	}
	if ($data["userid"] === $config["testaccountuuid"]) {
		throw new ApiException(403, "test_account");
	}

	$entitiesCount = 0;
	if (isset($list["points"])) $entitiesCount += count($list["points"]);
	if (isset($list["places"])) $entitiesCount += count($list["places"]);
	if (isset($list["routes"])) $entitiesCount += count($list["routes"]);
	if (isset($list["folders"])) $entitiesCount += count($list["folders"]);
	if ($entitiesCount > MAX_SYNC_ENTITIES) {
		throw new ApiException(413, "sync_entities_number_exceeded");
	}

	$faults = [];
	/*
	3: points limit,
	4: places limit,
	5: routes limit,
	6: folders limit
	*/

	$ctx->db->beginTransaction();

	$quotedBinUserId = $ctx->db->quote($binUserId);

	$visiting = $ctx->db->query("
		SELECT `id` FROM `groups`
		WHERE `id` IN (
			SELECT `group` FROM `usergroup`
			WHERE `user` = {$quotedBinUserId}
		)
			AND `parent` = 'visiting'
	")->fetch(PDO::FETCH_ASSOC);
	$groupId = $visiting["id"] ?? null;

// SEC Transaction Points

	if (!empty($list["points"])) {
		$pointsLimit = $groupId && isset($config["rights"]["pointscount"][$groupId])
			? (int) $config["rights"]["pointscount"][$groupId] : 0
		;
		$pointids = userPointIds($ctx, $binUserId);
		$pointscount = count($pointids);
		foreach ($list["points"] as $row) {
			$id = uuidToBin($row["id"]);
			if (!empty($row["deleted"]) && isset($pointids[$id])) {
				unset($pointids[$id]);
				$pointscount--;
			} elseif (!empty($row["added"])) {
				if ($pointsLimit >= 0 && $pointscount >= $pointsLimit) {
					if (!in_array(3, $faults, true)) $faults[] = 3;
					continue;
				}
				addPoint($ctx, $row);
				$pointscount++;
			} elseif (!empty($row["updated"])) {
				updatePoint($ctx, $row);
			}
		}
	}

// SEC Transaction Folders

	if (!empty($list["folders"])) {
		$sqlDelFolder = "
			DELETE FROM folders
			WHERE id = :id
				AND userid = :userid
		";
		$delFolderStmt = getCachedStmt($ctx, "bulk_del_folder", $sqlDelFolder);

		$foldersLimit = $groupId && isset($config["rights"]["folderscount"][$groupId])
			? (int) $config["rights"]["folderscount"][$groupId] : 0
		;
		$folderscount = (int) $ctx->db->query("
			SELECT COUNT(*) AS c FROM folders
			WHERE userid = {$quotedBinUserId}
		")->fetch(PDO::FETCH_ASSOC)["c"];

		foreach ($list["folders"] as $row) {
			$existing = getEntityForUser($ctx, "folders", $row["id"], $binUserId);
			if ($existing === false) continue;
			if (!empty($row["deleted"])) {
				if ($existing === null) continue;
				$delFolderStmt->execute([
					":id"     => uuidToBin($row["id"]),
					":userid" => $binUserId,
				]);
				$folderscount--;
			} elseif (!empty($row["added"])) {
				if (
					$existing === null &&
					$foldersLimit >= 0 &&
					$folderscount >= $foldersLimit
				) {
					if (!in_array(6, $faults, true)) $faults[] = 6;
					continue;
				}
				addFolder($ctx, $row, $binUserId);
				if ($existing === null) $folderscount++;
			} elseif (!empty($row["updated"])) {
				if ($existing === null) continue;
				updateFolder($ctx, $row, $binUserId);
			}
		}
	}

// SEC Transaction Places

	if (!empty($list["places"])) {
		$placesLimit = $groupId && isset($config["rights"]["placescount"][$groupId])
			? (int) $config["rights"]["placescount"][$groupId] : 0
		;
		$placescount = (int) $ctx->db->query("
			SELECT COUNT(*) AS c FROM places
			WHERE userid = {$quotedBinUserId}
		")->fetch(PDO::FETCH_ASSOC)["c"];

		foreach ($list["places"] as $row) {
			$existing = getEntityForUser($ctx, "places", $row["id"], $binUserId);
			if ($existing === false) continue;
			if (!empty($row["deleted"])) {
				if ($existing === null) continue;
				deletePlace($ctx, $row, $binUserId);
				$placescount--;
			} elseif (!empty($row["added"])) {
				if (
					$existing === null &&
					$placesLimit >= 0 &&
					$placescount >= $placesLimit
				) {
					if (!in_array(4, $faults, true)) $faults[] = 4;
					continue;
				}
				addPlace($ctx, $row, $binUserId);
				if ($existing === null) $placescount++;
			} elseif (!empty($row["updated"])) {
				if ($existing === null) continue;
				updatePlace($ctx, $row, $binUserId);
			}
		}
	}

// SEC Transaction Routes

	if (!empty($list["routes"])) {
		$routesLimit = $groupId && isset($config["rights"]["routescount"][$groupId])
			? (int) $config["rights"]["routescount"][$groupId] : 0
		;
		$routescount = (int) $ctx->db->query("
			SELECT COUNT(*) AS c FROM routes
			WHERE userid = {$quotedBinUserId}
		")->fetch(PDO::FETCH_ASSOC)["c"];

		foreach ($list["routes"] as $row) {
			$existing = getEntityForUser($ctx, "routes", $row["id"], $binUserId);
			if ($existing === false) continue;
			if (!empty($row["deleted"])) {
				if ($existing === null) continue;
				deleteRoute($ctx, $row, $binUserId);
				$routescount--;
			} elseif (!empty($row["added"])) {
				if (
					$existing === null &&
					$routesLimit >= 0 &&
					$routescount >= $routesLimit
				) {
					if (!in_array(5, $faults, true)) $faults[] = 5;
					continue;
				}
				addRoute($ctx, $row, $binUserId);
				if ($existing === null) $routescount++;
			} elseif (!empty($row["updated"])) {
				if ($existing === null) continue;
				updateRoute($ctx, $row, $binUserId);
			}
		}
	}

// SEC Transaction Points orphans

	foreach ($list["points"] ?? [] as $row) {
		if (!empty($row["deleted"])) {
			cleanupPointIfOrphaned($ctx, uuidToBin($row["id"]));
		}
	}

	$ctx->db->commit();

	foreach (array_keys($filesToDelete) as $path) {
		unlink($path);
	}

	apiSuccess($faults);
});
