#!/usr/bin/env python3
"""Read-only validation of the two current Alpine Merchant feed artifacts."""
import collections
import csv
import hashlib
import json
from pathlib import Path
import xml.etree.ElementTree as ET


DIRECTORY = Path(__file__).resolve().parent
# Exact official URI: https://support.google.com/merchants/answer/14987622
# A trailing slash changes the namespace and makes Google ignore the fields.
GOOGLE_NAMESPACE = "http://base.google.com/ns/1.0"
PREFIX = "{" + GOOGLE_NAMESPACE + "}"


def validate(stem):
    manifest = json.loads((DIRECTORY / (stem + ".json")).read_text())
    xml_path = DIRECTORY / (stem + ".xml")
    tsv_path = DIRECTORY / (stem + ".tsv")
    root = ET.parse(xml_path).getroot()
    assert root.tag == "rss" and root.attrib["version"] == "2.0"
    items = root.findall("./channel/item")
    assert len(items) == manifest["product_count"] == 216
    xml_records = []
    for item in items:
        values = collections.defaultdict(list)
        for field in item:
            assert field.tag.startswith(PREFIX), (
                "Incorrect Google namespace", field.tag
            )
            key = field.tag[len(PREFIX):]
            assert key in manifest["fields"], ("Unknown field", key)
            values[key].append(field.text or "")
        for key, entries in values.items():
            assert len(entries) == 1 or key == "included_destination"
        if "included_destination" in values:
            assert values["included_destination"] == [
                "Shopping_ads", "Free_listings"
            ]
        xml_records.append({key: ",".join(entries) for key, entries in values.items()})
    assert xml_records == manifest["products"]
    with tsv_path.open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle, delimiter="\t")
        assert reader.fieldnames == manifest["fields"]
        tsv_records = list(reader)
    assert tsv_records == [
        {key: record.get(key, "") for key in manifest["fields"]}
        for record in xml_records
    ]
    assert len({record["id"] for record in xml_records}) == 216
    assert collections.Counter(record["condition"] for record in xml_records) == {
        "used": 31, "new": 185
    }
    for record in xml_records:
        assert 0 < len(record["id"]) <= 50
        assert 0 < len(record["title"]) <= 150
        assert 0 < len(record["description"]) <= 5000
        assert record["availability"] == "in_stock"
        assert record["price"].endswith(" GEL")
        assert float(record["price"].split()[0]) > 0
        assert record["link"].startswith("https://")
        assert record["image_link"].startswith("https://")
        assert record["custom_label_0"] == "alpinesking"
    for path in (xml_path, tsv_path):
        assert manifest["artifacts"][path.name] == {
            "bytes": path.stat().st_size,
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
        }
    return manifest


base = validate("adjarapeak-alpine-2026-11-25")
mapped = validate("adjarapeak-alpine-2026-11-25-mapped")
for original, remapped in zip(base["products"], mapped["products"]):
    assert {key: value for key, value in original.items() if key != "id"} == {
        key: value for key, value in remapped.items()
        if key not in {"id", "included_destination"}
    }
assert mapped["existing_products_preserved"] == 88
assert mapped["new_products"] == 128
assert "0803182503" in {record["id"] for record in mapped["products"]}
print("PASS: both XML/TSV/JSON feeds; 216 records each; exact Google namespace; hashes and all current metadata verified.")
