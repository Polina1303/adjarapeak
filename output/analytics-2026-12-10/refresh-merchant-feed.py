"""Refresh the existing feed from browser-observed public catalogue DOM."""
from pathlib import Path
from urllib.parse import urlsplit, urljoin
import json
import re
import xml.etree.ElementTree as ET

BASE = Path(__file__).resolve().parent
SOURCE = BASE.parent / 'merchant-center/adjarapeak-alpine-2026-11-25-mapped.xml'
OUT = BASE / 'merchant-update' / SOURCE.name
NS = 'http://base.google.com/ns/1.0'
ET.register_namespace('g', NS)
def key(name): return '{' + NS + '}' + name
def value(item, name): return item.findtext(key(name))
def put(item, name, text):
    node = item.find(key(name))
    if node is None: node = ET.SubElement(item, key(name))
    node.text = text

live = json.loads((BASE / 'alpine-live-dom.json').read_text())
assert len(live) == 276
by_path = {urlsplit(row['url']).path: row for row in live}
assert len(by_path) == len(live)
missing = json.loads((BASE / 'alpine-missing-pages.json').read_text())
not_found = {row['requested'] for row in missing
             if '- heading "Не найдено" [level=1]' in row['snapshot']}
assert len(not_found) == 3

tree = ET.parse(SOURCE)
items = tree.findall('./channel/item')
assert len(items) == 216
ids_before = [value(item, 'id') for item in items]
changes = []
image_updates = 0
for item in items:
    before = {name: value(item, name) for name in ('id', 'link', 'title', 'price', 'availability', 'image_link', 'condition')}
    path = urlsplit(before['link']).path
    row = by_path.get(path)
    for node in list(item.findall(key('excluded_destination'))): item.remove(node)
    for destination in ('Free_local_listings', 'Local_inventory_ads'):
        ET.SubElement(item, key('excluded_destination')).text = destination
    if row is None:
        assert path in not_found, f'Unverified missing product: {path}'
        put(item, 'availability', 'out_of_stock')
        for node in list(item.findall(key('included_destination'))): item.remove(node)
        for destination in ('Shopping_ads', 'Free_listings', 'Display_ads'):
            ET.SubElement(item, key('excluded_destination')).text = destination
    else:
        assert len(row['priceHtml']) == 1, f'Ambiguous price: {path}'
        price_text = re.sub(r'<[^>]+>', '', row['priceHtml'][0])
        price = float(re.sub(r'[^0-9.,]', '', price_text).replace(',', '.'))
        assert price > 0
        put(item, 'price', f'{price:.2f} GEL')
        put(item, 'availability', 'out_of_stock' if row['disabled'] else 'in_stock')
        put(item, 'title', row['title'])
        if row['srcset']:
            candidates = [part.strip().rsplit(' ', 1) for part in row['srcset'].split(',')]
            image_url, width = max(candidates, key=lambda pair: int(pair[1].removesuffix('w')))
            image_url = urljoin(row['url'], image_url)
            if int(width.removesuffix('w')) >= 500 and image_url != before['image_link']:
                put(item, 'image_link', image_url)
                image_updates += 1
        # Existing full external images are preserved; no image URL is guessed.
    after = {name: value(item, name) for name in before}
    assert after['id'] == before['id'] and after['link'] == before['link']
    assert after['condition'] == before['condition']
    assert value(item, 'availability') in ('in_stock', 'out_of_stock')
    exclusions = {n.text for n in item.findall(key('excluded_destination'))}
    assert {'Free_local_listings', 'Local_inventory_ads'} <= exclusions
    if path in not_found:
        assert {'Shopping_ads', 'Free_listings', 'Display_ads'} <= exclusions
    changed = {name: {'before': before[name], 'after': after[name]}
               for name in before if before[name] != after[name]}
    if changed: changes.append({'id': before['id'], 'path': path, 'changes': changed})

assert [value(item, 'id') for item in items] == ids_before
assert len(set(ids_before)) == len(ids_before)
OUT.parent.mkdir(exist_ok=True)
ET.indent(tree, space='  ')
tree.write(OUT, encoding='utf-8', xml_declaration=True)
assert len(ET.parse(OUT).findall('./channel/item')) == 216
audit = {'source': str(SOURCE), 'output': str(OUT), 'items': len(items),
         'in_stock': sum(value(item, 'availability') == 'in_stock' for item in items),
         'image_updates': image_updates, 'removed_pages_excluded': sorted(not_found),
         'changes': changes}
(BASE / 'merchant-feed-update-audit.json').write_text(json.dumps(audit, ensure_ascii=False, indent=2))
print(json.dumps({name: val for name, val in audit.items() if name != 'changes'}, ensure_ascii=False))
