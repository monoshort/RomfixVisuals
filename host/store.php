<?php
declare(strict_types=1);

const ROMFIX_DATA = "/home/romfixtool/romfix-data";
const ROMFIX_LEADS = ROMFIX_DATA . "/leads.ndjson";
const ROMFIX_EVENTS = ROMFIX_DATA . "/events.ndjson";
const ROMFIX_SALT = ROMFIX_DATA . "/visitor.salt";
const ROMFIX_PDFS = ROMFIX_DATA . "/pdfs";
const ROMFIX_SECRET = ROMFIX_DATA . "/expert.secret";
const ROMFIX_LEAD_TO = "p.schmal@romfix.nl";

function romfix_json(int $code, array $body): void
{
    http_response_code($code);
    header("Content-Type: application/json; charset=utf-8");
    header("Cache-Control: no-store");
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
}

function romfix_body(int $max): string
{
    $raw = file_get_contents("php://input");
    if ($raw === false) {
        $raw = "";
    }
    if (strlen($raw) > $max) {
        throw new RuntimeException("body_too_large");
    }
    return $raw;
}

function romfix_input(int $max): array
{
    $raw = romfix_body($max);
    $data = json_decode($raw === "" ? "{}" : $raw, true);
    if (!is_array($data)) {
        throw new RuntimeException("bad_json");
    }
    return $data;
}

function romfix_clip($value, int $max): string
{
    $text = str_replace(["\r", "\n", "\t"], " ", (string) ($value ?? ""));
    $text = trim($text);
    if (function_exists("mb_substr")) {
        return mb_substr($text, 0, $max);
    }
    return substr($text, 0, $max);
}

function romfix_password_ok($value): bool
{
    $want = @file_get_contents(ROMFIX_SECRET);
    if ($want === false || $want === "") {
        return false;
    }
    $given = (string) ($value ?? "");
    if (strlen($given) !== strlen($want)) {
        return false;
    }
    return hash_equals($want, $given);
}

function romfix_ensure(): void
{
    if (!is_dir(ROMFIX_PDFS)) {
        mkdir(ROMFIX_PDFS, 0700, true);
    }
}

function romfix_read_leads(): array
{
    if (!is_file(ROMFIX_LEADS)) {
        return [];
    }
    $rows = [];
    foreach (file(ROMFIX_LEADS, FILE_IGNORE_NEW_LINES) as $line) {
        if ($line === "") {
            continue;
        }
        $row = json_decode($line, true);
        if (is_array($row)) {
            $rows[] = $row;
        }
    }
    return $rows;
}

function romfix_public_lead(array $lead): array
{
    return [
        "id" => $lead["id"] ?? "",
        "at" => $lead["at"] ?? "",
        "kind" => $lead["kind"] ?? "",
        "contact" => !empty($lead["contact"]),
        "project" => $lead["project"] ?? "",
        "location" => $lead["location"] ?? "",
        "name" => $lead["name"] ?? "",
        "phone" => $lead["phone"] ?? "",
        "email" => $lead["email"] ?? "",
        "summary" => $lead["summary"] ?? new stdClass(),
        "hasPdf" => !empty($lead["pdf"]),
        "mail" => $lead["mail"] ?? "uit",
    ];
}

function romfix_save_lead(array $data): array
{
    romfix_ensure();
    $contact = !empty($data["contact"]);
    $kind = in_array($data["kind"] ?? "", ["pdf", "print", "mail", "expert"], true) ? $data["kind"] : "pdf";
    $id = base_convert((string) (int) round(microtime(true) * 1000), 10, 36) . bin2hex(random_bytes(4));
    $pdfName = "";
    if ($kind !== "expert" && !empty($data["pdf"])) {
        $raw = (string) $data["pdf"];
        if (strncmp($raw, "data:", 5) === 0) {
            $comma = strpos($raw, ",");
            if ($comma !== false) {
                $raw = substr($raw, $comma + 1);
            }
        }
        $buf = base64_decode((string) $raw, true);
        if ($buf !== false && strlen($buf) > 0 && strlen($buf) < 3 * 1024 * 1024 && substr($buf, 0, 4) === "%PDF") {
            $pdfName = $id . ".pdf";
            $path = ROMFIX_PDFS . "/" . $pdfName;
            file_put_contents($path, $buf);
            chmod($path, 0600);
        }
    }
    $summary = (isset($data["summary"]) && is_array($data["summary"])) ? $data["summary"] : [];
    $lead = [
        "id" => $id,
        "at" => gmdate("Y-m-d\\TH:i:s\\Z"),
        "kind" => $kind,
        "contact" => $contact,
        "project" => $contact ? romfix_clip($data["project"] ?? "", 80) : "",
        "location" => $contact ? romfix_clip($data["location"] ?? "", 80) : "",
        "name" => $contact ? romfix_clip($data["name"] ?? "", 60) : "",
        "phone" => $contact ? romfix_clip($data["phone"] ?? "", 40) : "",
        "email" => $contact ? romfix_clip($data["email"] ?? "", 80) : "",
        "summary" => [
            "titel" => romfix_clip($summary["titel"] ?? "", 120),
            "pakketMm" => !isset($summary["pakketMm"]) ? "" : romfix_clip($summary["pakketMm"], 20),
            "gewapend" => romfix_clip($summary["gewapend"] ?? "", 40),
            "ongewapend" => romfix_clip($summary["ongewapend"] ?? "", 40),
        ],
        "pdf" => $pdfName,
        "mail" => "uit",
        "to" => ROMFIX_LEAD_TO,
        "sid" => romfix_sid($data["sid"] ?? ""),
    ];
    $created = !is_file(ROMFIX_LEADS);
    $fh = fopen(ROMFIX_LEADS, "ab");
    if ($fh === false) {
        throw new RuntimeException("store");
    }
    if ($created) {
        chmod(ROMFIX_LEADS, 0600);
    }
    flock($fh, LOCK_EX);
    fwrite($fh, json_encode($lead, JSON_UNESCAPED_UNICODE) . "\n");
    flock($fh, LOCK_UN);
    fclose($fh);
    return $lead;
}

function romfix_guard_post(): void
{
    if (($_SERVER["REQUEST_METHOD"] ?? "") !== "POST") {
        romfix_json(405, ["ok" => false]);
        exit;
    }
}

function romfix_expert_verify(): void
{
    romfix_guard_post();
    try {
        $data = romfix_input(4096);
        $ok = romfix_password_ok($data["password"] ?? "");
        romfix_json($ok ? 200 : 401, ["ok" => $ok]);
    } catch (RuntimeException $e) {
        romfix_json($e->getMessage() === "body_too_large" ? 413 : 400, ["ok" => false]);
    }
}

function romfix_lead(): void
{
    romfix_guard_post();
    try {
        $data = romfix_input(4 * 1024 * 1024);
        $lead = romfix_save_lead($data);
        romfix_json(200, ["ok" => true, "id" => $lead["id"], "mail" => $lead["mail"]]);
    } catch (RuntimeException $e) {
        romfix_json($e->getMessage() === "body_too_large" ? 413 : 400, ["ok" => false]);
    }
}

function romfix_leads(): void
{
    romfix_guard_post();
    try {
        $data = romfix_input(4096);
        if (!romfix_password_ok($data["password"] ?? "")) {
            romfix_json(401, ["ok" => false]);
            return;
        }
        $leads = array_map("romfix_public_lead", romfix_read_leads());
        romfix_json(200, ["ok" => true, "mail" => "uit", "leads" => array_reverse($leads)]);
    } catch (RuntimeException $e) {
        romfix_json($e->getMessage() === "body_too_large" ? 413 : 400, ["ok" => false]);
    }
}

function romfix_lead_pdf(): void
{
    if (($_SERVER["REQUEST_METHOD"] ?? "") !== "POST") {
        http_response_code(405);
        header("Content-Type: text/plain");
        echo "Method";
        return;
    }
    try {
        $data = romfix_input(4096);
        if (!romfix_password_ok($data["password"] ?? "")) {
            http_response_code(401);
            header("Content-Type: text/plain");
            echo "Unauthorized";
            return;
        }
        $id = preg_replace("/[^a-z0-9]/i", "", romfix_clip($data["id"] ?? "", 40));
        $file = "";
        foreach (romfix_read_leads() as $row) {
            if (($row["id"] ?? "") === $id && !empty($row["pdf"])) {
                $file = ROMFIX_PDFS . "/" . basename((string) $row["pdf"]);
                break;
            }
        }
        if ($file === "" || !str_starts_with($file, ROMFIX_PDFS . "/") || !is_file($file)) {
            http_response_code(404);
            header("Content-Type: text/plain");
            echo "Not found";
            return;
        }
        http_response_code(200);
        header("Content-Type: application/pdf");
        header("Cache-Control: no-store");
        readfile($file);
    } catch (RuntimeException $e) {
        http_response_code($e->getMessage() === "body_too_large" ? 413 : 400);
        header("Content-Type: text/plain");
        echo "Bad request";
    }
}

function romfix_sid($value): string
{
    $sid = strtolower(romfix_clip($value, 24));
    return preg_match("/^[a-z0-9]{12,24}$/", $sid) ? $sid : "";
}

function romfix_host(string $value): string
{
    $host = strtolower(romfix_clip($value, 80));
    if (!preg_match("/^(?:[a-z0-9-]+\\.)+[a-z]{2,24}$/", $host)) {
        return "";
    }
    if ($host === "rekentool.romfix.nl" || $host === "www.rekentool.romfix.nl" || $host === "localhost") {
        return "";
    }
    return $host;
}

function romfix_client_ip(): string
{
    $ip = (string) ($_SERVER["REMOTE_ADDR"] ?? "");
    $public = filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
    return $public ? $ip : "";
}

function romfix_salt(): string
{
    if (!is_file(ROMFIX_SALT)) {
        file_put_contents(ROMFIX_SALT, bin2hex(random_bytes(16)));
        chmod(ROMFIX_SALT, 0600);
    }
    $salt = file_get_contents(ROMFIX_SALT);
    return is_string($salt) && $salt !== "" ? trim($salt) : "romfix";
}

function romfix_who(): string
{
    $ip = romfix_client_ip();
    if ($ip === "") {
        return "";
    }
    return substr(hash_hmac("sha256", $ip . "|" . gmdate("Y-m-d"), romfix_salt()), 0, 16);
}

function romfix_read_lines(string $file, int $keep): array
{
    if (!is_file($file)) {
        return [];
    }
    $lines = file($file, FILE_IGNORE_NEW_LINES);
    if (!is_array($lines)) {
        return [];
    }
    $lines = array_values(array_filter($lines, static function ($line) {
        return $line !== "";
    }));
    if (count($lines) > $keep) {
        $lines = array_slice($lines, -$keep);
        file_put_contents($file, implode("\n", $lines) . "\n", LOCK_EX);
        chmod($file, 0600);
    }
    return $lines;
}

function romfix_read_events(): array
{
    $rows = [];
    foreach (romfix_read_lines(ROMFIX_EVENTS, 8000) as $line) {
        $row = json_decode($line, true);
        if (is_array($row)) {
            $rows[] = $row;
        }
    }
    return $rows;
}

function romfix_too_many(string $sid): bool
{
    $cut = gmdate("Y-m-d\\TH:i:s\\Z", time() - 3600);
    $n = 0;
    foreach (array_slice(romfix_read_events(), -1500) as $row) {
        if (($row["sid"] ?? "") === $sid && ($row["at"] ?? "") >= $cut) {
            $n++;
        }
    }
    return $n >= 50;
}

function romfix_bezoek(): void
{
    romfix_guard_post();
    try {
        $data = romfix_input(4096);
        $sid = romfix_sid($data["sid"] ?? "");
        $names = ["bezoek", "laag", "wapening", "taal", "deel", "pdf", "print", "mail", "expert"];
        $name = (string) ($data["name"] ?? "");
        if ($sid === "" || !in_array($name, $names, true) || romfix_too_many($sid)) {
            http_response_code(204);
            return;
        }
        $langs = ["nl", "en", "da", "de", "pap"];
        $lang = (string) ($data["lang"] ?? "nl");
        if (!in_array($lang, $langs, true)) {
            $lang = "nl";
        }
        romfix_ensure();
        $row = [
            "at" => gmdate("Y-m-d\\TH:i:s\\Z"),
            "sid" => $sid,
            "name" => $name,
            "detail" => romfix_clip($data["detail"] ?? "", 80),
            "lang" => $lang,
            "device" => !empty($data["wide"]) ? "computer" : "telefoon",
            "ref" => $name === "bezoek" ? romfix_host((string) ($data["ref"] ?? "")) : "",
            "who" => romfix_who(),
        ];
        $created = !is_file(ROMFIX_EVENTS);
        $fh = fopen(ROMFIX_EVENTS, "ab");
        if ($fh === false) {
            throw new RuntimeException("store");
        }
        if ($created) {
            chmod(ROMFIX_EVENTS, 0600);
        }
        flock($fh, LOCK_EX);
        fwrite($fh, json_encode($row, JSON_UNESCAPED_UNICODE) . "\n");
        flock($fh, LOCK_UN);
        fclose($fh);
        http_response_code(204);
    } catch (RuntimeException $e) {
        romfix_json($e->getMessage() === "body_too_large" ? 413 : 400, ["ok" => false]);
    }
}

function romfix_day(string $iso, DateTimeZone $tz): string
{
    try {
        return (new DateTime($iso))->setTimezone($tz)->format("Y-m-d");
    } catch (Exception $e) {
        return "";
    }
}

function romfix_push_step(array &$steps, array $step): void
{
    $n = count($steps);
    if ($n > 0 && $steps[$n - 1]["name"] === $step["name"] && $steps[$n - 1]["detail"] === $step["detail"]) {
        $steps[$n - 1]["at"] = $step["at"];
        $steps[$n - 1]["n"] = (int) ($steps[$n - 1]["n"] ?? 1) + 1;
        return;
    }
    $step["n"] = 1;
    $steps[] = $step;
    if (count($steps) > 30) {
        $steps = array_merge([$steps[0]], array_slice($steps, -29));
    }
}

function romfix_verkeer(): void
{
    romfix_guard_post();
    try {
        $data = romfix_input(4096);
        if (!romfix_password_ok($data["password"] ?? "")) {
            romfix_json(401, ["ok" => false]);
            return;
        }
        $tz = new DateTimeZone("Europe/Amsterdam");
        $today = (new DateTime("now", $tz))->format("Y-m-d");
        $groups = [];
        $daden = [];
        $bezoeken = 0;
        $vandaag = 0;
        foreach (romfix_read_events() as $ev) {
            $sid = romfix_sid($ev["sid"] ?? "");
            $name = (string) ($ev["name"] ?? "");
            if ($sid === "" || $name === "") {
                continue;
            }
            $at = (string) ($ev["at"] ?? "");
            $day = romfix_day($at, $tz);
            if ($name === "bezoek") {
                $bezoeken++;
                if ($day === $today) {
                    $vandaag++;
                }
            }
            if ($day === $today) {
                $daden[$name] = ($daden[$name] ?? 0) + 1;
            }
            $who = (string) ($ev["who"] ?? "");
            $key = $who !== "" ? "w:" . $who : "s:" . $sid;
            if (!isset($groups[$key])) {
                $groups[$key] = [
                    "sids" => [],
                    "at" => $at,
                    "last" => $at,
                    "lang" => (string) ($ev["lang"] ?? ""),
                    "device" => (string) ($ev["device"] ?? ""),
                    "ref" => (string) ($ev["ref"] ?? ""),
                    "steps" => [],
                    "leads" => [],
                ];
            }
            $groups[$key]["sids"][$sid] = true;
            if ($at !== "" && $at < $groups[$key]["at"]) {
                $groups[$key]["at"] = $at;
            }
            if ($at !== "" && $at >= $groups[$key]["last"]) {
                $groups[$key]["last"] = $at;
                if (!empty($ev["lang"])) {
                    $groups[$key]["lang"] = (string) $ev["lang"];
                }
                if (!empty($ev["device"])) {
                    $groups[$key]["device"] = (string) $ev["device"];
                }
            }
            if ($groups[$key]["ref"] === "" && !empty($ev["ref"])) {
                $groups[$key]["ref"] = (string) $ev["ref"];
            }
            romfix_push_step($groups[$key]["steps"], [
                "at" => $at,
                "name" => $name,
                "detail" => (string) ($ev["detail"] ?? ""),
            ]);
        }
        $sidToKey = [];
        foreach ($groups as $key => $group) {
            foreach (array_keys($group["sids"]) as $sid) {
                $sidToKey[$sid] = $key;
            }
        }
        $leads = romfix_read_leads();
        $aanvragen = count($leads);
        $contact = 0;
        foreach ($leads as $lead) {
            if (!empty($lead["contact"])) {
                $contact++;
            }
            $pub = romfix_public_lead($lead);
            $sid = romfix_sid($lead["sid"] ?? "");
            if ($sid !== "" && isset($sidToKey[$sid])) {
                $groups[$sidToKey[$sid]]["leads"][] = $pub;
                continue;
            }
            $groups["lead:" . ($pub["id"] ?: $pub["at"])] = [
                "sids" => [],
                "at" => $pub["at"],
                "last" => $pub["at"],
                "lang" => "",
                "device" => "",
                "ref" => "",
                "steps" => [[
                    "at" => $pub["at"],
                    "name" => $pub["kind"],
                    "detail" => (string) (($pub["summary"]["titel"] ?? "") ?: ""),
                    "n" => 1,
                ]],
                "leads" => [$pub],
            ];
        }
        $cards = [];
        foreach ($groups as $group) {
            unset($group["sids"]);
            $cards[] = $group;
        }
        usort($cards, static function ($a, $b) {
            return strcmp((string) $b["last"], (string) $a["last"]);
        });
        $cards = array_slice($cards, 0, 100);
        $actie = [];
        foreach ($daden as $name => $n) {
            $actie[] = ["name" => $name, "n" => $n];
        }
        usort($actie, static function ($a, $b) {
            return $b["n"] <=> $a["n"];
        });
        romfix_json(200, [
            "ok" => true,
            "today" => $today,
            "counts" => [
                "bezoeken" => $bezoeken,
                "bezoekers" => count(array_unique(array_values($sidToKey))),
                "vandaag" => $vandaag,
                "aanvragen" => $aanvragen,
                "contact" => $contact,
            ],
            "daden" => $actie,
            "cards" => $cards,
        ]);
    } catch (RuntimeException $e) {
        romfix_json($e->getMessage() === "body_too_large" ? 413 : 400, ["ok" => false]);
    }
}
