"""Build a source update from browser-verified catalogue and Merchant export."""
from pathlib import Path
from urllib.parse import urlsplit, urljoin
import collections, copy, csv, hashlib, json, re
import xml.etree.ElementTree as ET

BASE = Path(__file__).resolve().parent
ROOT = BASE.parent
NS = 'http://base.google.com/ns/1.0'
ET.register_namespace('g', NS)
def k(n): return '{'+NS+'}'+n
def get(i,n): return i.findtext(k(n))
def put(i,n,v):
    e=i.find(k(n))
    if e is None:e=ET.SubElement(i,k(n))
    e.text=v
def remove(i,n):
    for e in list(i.findall(k(n))):i.remove(e)
def price(s):return f"{float(re.sub(r'[^0-9.,]','',s).replace(',','.')):.2f} GEL"
def new_id(path):
    slug=path.rsplit('/',1)[-1]
    return slug if len(slug)<=50 else 'ap-winter-'+hashlib.sha256(path.encode()).hexdigest()[:24]

catalog=json.loads((ROOT/'analytics-2026-12-10/alpine-live-dom.json').read_text())
# Independently recomputed against the fresh, complete browser DOM this session.
sig=json.dumps(sorted([[urlsplit(x['url']).path,x['title'],x['text'],not x['disabled'],x['image'],x['srcset']] for x in catalog]),ensure_ascii=False,separators=(',',':'))
h=14695981039346656037
for ch in sig:h=((h^ord(ch))*1099511628211)&((1<<64)-1)
assert hex(h)[2:]=='5f008a45096cb091' and len(sig)==90298
assert len(catalog)==276 and sum(not x['disabled'] for x in catalog)==253

rows=list(csv.DictReader((BASE/'merchant-export-before.tsv').open(),delimiter='\t'))
by_path=collections.defaultdict(list)
for row in rows:by_path[urlsplit(row['ссылка']).path].append(row)
tree=ET.parse(ROOT/'analytics-2026-12-10/merchant-update/adjarapeak-alpine-2026-11-25-mapped.xml')
channel=tree.find('channel')
items=channel.findall('item')
before_ids=[get(i,'id') for i in items]
assert len(items)==216
item_paths={urlsplit(get(i,'link')).path:i for i in items}
audit={'catalog_hash':hex(h)[2:],'before_records':216,'new_ids':[],'reused_merchant_ids':[],'title_changes':[],'availability_changes':[],'price_changes':[],'paused_stock_ids':[]}

new_descriptions={
 'ortovox-rescue-set-diract-voice':'Лавинный набор Ortovox Rescue Set Diract Voice для скитура и фрирайда. В комплекте бипер с голосовыми подсказками, щуп 240 см и лопата Beast.',
 'ortovox-avabag-litric-tour-40-beige':'Лавинный рюкзак Ortovox AVABAG LiTRIC TOUR 40 для скитура. Электронная подушка LiTRIC без баллона, отдельный отсек для щупа и лопаты. Объём 40 л.',
 'ortovox-avabag-litric-tour-40-black-raven':'Лавинный датчик ORTOVOX DIRACT VOICE.',
 'ortovox-avabag-litric-tour-30':'Ortovox AVABAG LiTRIC TOUR 30 — лавинный рюкзак на 30 л для скитура с электронной подушкой LiTRIC без газового баллона. Отсек для лавинной лопаты и щупа, крепления для лыж и сплитборда.',
 'ortovox-shovel-pro-guide':'Телескопическая лавинная лопата с двумя рабочими положениями: обычная лопата для копания и скребок под углом 90° для отгребания снега. Закалённый анодированный алюминий, вес 630 г.',
 'ortovox-probe-alu-320-plus':'Алюминиевый лавинный щуп длиной 320 см для поиска под глубоким снегом. Система быстрой сборки PFA и разметка глубины. В комплекте лёгкий чехол.',
 '56227329810305696000':'Телескопическая алюминиевая лопата. Выдвижная ручка, эргономичный захват. Для автомобиля, дома и зимних аварийных ситуаций.',
 '569983056990984200':'Лавинный щуп Mammut PROBE 320 SPEED LOCK. Рабочая длина 320 см, длина в сложенном виде 45 см. Алюминиевые сегменты и система быстрой фиксации Speed Lock.',
 '5622732981030570000000':'Лавинная лопата Mammut ALUGATOR RIDE 3.0. Совок из закалённого анодированного алюминия, телескопическая рукоять. Длина 61–86 см, вес 700 г.',
 'terro-f-carve-x-genin-26-27':'Сноуборд TERRO F-CARVE x GENIN сезона 2026/27 для карвинга на подготовленных трассах и флэт-фристайла. Sandwich, Directional Twin, Classic Camber, жёсткость 7/10.',
 'snowboard-stomp-pad-8642872':'Самоклеящаяся противоскользящая накладка для сноуборда. Помогает свободной ноге удерживаться на доске при выходе с подъёмника. Размер 16,5 × 10 × 0,55 см, 4 секции, клеевой слой 3M.',
 'zaschitnaya-kurtka-cherepaha-dlya-snoubordinga-i-velosporta':'Защитная куртка-черепаха для сноубординга и велоспорта. Защита груди, спины, плеч и локтей. Цвет чёрный.',
 'brbl-glacier-2':'Высокие носки BRBL Glacier 2 для горнолыжных и сноубордических ботинок. Цвет: антрацитовый меланж, чёрный и жёлтый.',
 'brbl-orsa-2':'Высокие носки BRBL Orsa 2 для горнолыжных и сноубордических ботинок. Цвет: фиолетовый и серый.',
 'brbl-vancouver-2-2pp':'Высокие горнолыжные носки BRBL VANCOUVER 2 - 2PP для катания в лыжных и сноубордических ботинках. Комплект из двух пар. Цвет: светло-серый меланж и чёрный.',
 'arban-ice-grips-10-spikes':'Съёмные противоскользящие накладки ARBAN для ходьбы по льду и укатанному снегу. 10 стальных шипов на каждой накладке, основа из эластичной резины. В комплекте пара накладок.',
 'tramp-active-snowshoes':'Рамные снегоступы Tramp Active для зимних походов по рыхлому снегу и насту. Алюминиевая рама, дека из морозостойкого пластика. Комплект: пара снегоступов и чехол.',
 'wedze-xl-snowboard-bag-176x30':'Чехол Wedze XL для хранения и перевозки сноуборда с креплениями. Для доски длиной 142–170 см. Размер 176 × 30 × 4 см, тёмно-серый цвет, плечевой ремень.',
 '4842847287423123000':'Лыжный чехол MOOCY для перевозки лыж длиной до 200 см. Материал: полиэстер.'
}

def kind(title,path):
    t=title.casefold()
    if 'gog-' in path or 'маска' in t:return 'Маски'
    if any(x in t for x in ('лавин','бипер','лопата')):return 'Лавинное снаряжение'
    if 'снегоступ' in t or 'ледоступ' in t:return 'Снегоступы'
    if any(x in t for x in ('чехол','сумка','рюкзак')):return 'Рюкзаки и чехлы'
    if 'носк' in t:return 'Носки'
    if any(x in t for x in ('защит','черепаха')):return 'Защита'
    if 'сноуборд' in t and 'ботин' not in t:return 'Сноуборды'
    if 'ботин' in t:return 'Сноубордические ботинки' if 'сноуборд' in t else 'Лыжные ботинки'
    if 'лыж' in t:return 'Лыжи'
    return ''

def create_or_get(path,title):
    if path in item_paths:return item_paths[path]
    existing=by_path.get(path,[])
    i=ET.SubElement(channel,'item')
    if existing:
        row=existing[0]
        identity=row['идентификатор']
        audit['reused_merchant_ids'].append(identity)
        for source,target in [('описание','description'),('марка','brand'),('тип товара','product_type'),('категория продукта google','google_product_category')]:
            if row.get(source):put(i,target,row[source])
        cond={'новый':'new','б/у':'used','восстановленный':'refurbished'}.get(row['состояние'])
        if cond:put(i,'condition',cond)
        if row['pause']:audit['paused_stock_ids'].append(identity)
    else:
        identity=new_id(path)
        audit['new_ids'].append(identity)
    put(i,'id',identity)
    put(i,'link','https://www.adjarapeak.ge'+path)
    item_paths[path]=i
    return i

def destinations(i,stock):
    remove(i,'included_destination');remove(i,'excluded_destination');remove(i,'pause')
    for x in ['Free_local_listings','Local_inventory_ads']:
        ET.SubElement(i,k('excluded_destination')).text=x
    for x in ['Shopping_ads','Free_listings','Display_ads']:
        ET.SubElement(i,k('included_destination') if stock else k('excluded_destination')).text=x

def update(i,path,title,amount,stock,image,label,description=None,product_type=None):
    prev={n:get(i,n) for n in ['price','availability','title']}
    # Merchant export contains the distinguishing names that were missing in titles.
    export=next((r for r in by_path.get(path,[]) if r['идентификатор']==get(i,'id')),None)
    if title.strip().casefold()=='сноуборд stepsnow' and export:
        m=re.match(r'(Dark Spectrum|Star Trek|Space|Black Flower|Blue Angel)\b',export['описание'])
        if m:title='Сноуборд STEPSNOW '+m.group(1)
    put(i,'title',title.strip())
    put(i,'price',amount)
    put(i,'availability','in_stock' if stock else 'out_of_stock')
    put(i,'image_link',urljoin('https://www.adjarapeak.ge',image))
    put(i,'custom_label_0',label)
    if description:put(i,'description',description)
    if not get(i,'description'):put(i,'description',title.strip())
    if product_type:put(i,'product_type',product_type)
    if not get(i,'brand'):
        for b in ['Ortovox','Mammut','TERRO','GOG','BRBL','ARBAN','Tramp','Wedze','MOOCY','Decathlon','Smile In Rain','Forclaz','Caperlan','Naturehike','REINAR']:
            if b.casefold() in title.casefold():put(i,'brand',b);break
    destinations(i,stock)
    for n,key in [('price','price_changes'),('availability','availability_changes'),('title','title_changes')]:
        now=get(i,n)
        if prev[n] and prev[n]!=now:audit[key].append({'id':get(i,'id'),'before':prev[n],'after':now})

for c in catalog:
    path=urlsplit(c['url']).path
    # Do not create missing sold-out products for advertising.
    if c['disabled'] and path not in item_paths and path not in by_path:continue
    i=create_or_get(path,c['title'])
    image=c['image']
    if c['srcset']:
        pairs=[p.strip().rsplit(' ',1) for p in c['srcset'].split(',')]
        image=max(pairs,key=lambda x:int(x[1][:-1]))[0]
    slug=path.rsplit('/',1)[-1]
    desc=new_descriptions.get(slug)
    if slug.startswith('gog-'):desc=c['title']+'. Горнолыжная маска для катания на лыжах и сноуборде.'
    current_type=get(i,'product_type')
    ptype=current_type or 'Горнолыжный спорт'+(' > '+kind(c['title'],path) if kind(c['title'],path) else '')
    amount=price(re.sub('<[^>]+>','',c['priceHtml'][0]))
    update(i,path,c['title'],amount,not c['disabled'],image,'alpinesking',desc,ptype)

# Remaining previous-source records are confirmed removed pages; retain IDs and exclude all destinations.
for path,i in item_paths.items():
    if path not in {urlsplit(c['url']).path for c in catalog}:
        put(i,'availability','out_of_stock');destinations(i,False)

rain=[
 ['decathlon-upf50-125cm-black','Зонт Decathlon UPF50 125 cm',84,'db5de92a5753575a8f26-960.webp','Чёрный зонт Decathlon диаметром 125 см с защитой UPF 50+. Автоматическое открытие и закрытие, устойчивость к ветру до 50 км/ч.'],
 ['143004011435','Дождевик плащ Smile In Rain BLUE',65,'https://oesqpzetyywoqectaovz.supabase.co/storage/v1/object/public/catalog-images/1792510905246-2yosz0.png','Дождевик-плащ Smile In Rain BLUE.'],
 ['143000115','Дождевик-плащ Smile In Rain Yellow',65,'https://oesqpzetyywoqectaovz.supabase.co/storage/v1/object/public/catalog-images/1792510534120-vuot1l.png','Жёлтый дождевик-плащ Smile In Rain с капюшоном.'],
 ['14300430115','Плащ-дождевик многоразовый',16,'ca4fa64b12348c2f5247-960.webp','Многоразовый плащ-дождевик.'],
 ['10450045115','Дождевик-пончо туристический 3 в 1',52,'7c53a4e0953b7396301f-800.webp','Туристический дождевик-пончо 3 в 1.'],
 ['104500115','Пончо Forclaz 10L',70,'aed8b7eb998c4c2710a8-960.webp','Пончо Forclaz Gri MT50. Водонепроницаемая ткань ПВХ, герметичные швы. Защищает рюкзак до 10 л, собственный чехол для хранения.'],
 ['1000115','Дождевик Caperlan 100',62,'6562fa6c26eb016644f9-960.webp','Складной дождевик Caperlan 100 из водонепроницаемого EVA. Размер в собственном кармане 20 × 18 × 3 см, вес 350 г.'],
 ['1000119','Чехол от дождя для рюкзака 70–100 л',46,'0c7e7884c873269f89fd-800.webp','Водонепроницаемый чехол для рюкзака объёмом 70–100 л. Полиэстер, непромокаемые швы, крепление резинкой. Вес 71 г.'],
 ['100044118','Чехол от дождя для рюкзака 40–60 л',45,'d6fec801f0bab233708f-800.webp','Водонепроницаемый чехол для рюкзака объёмом 40–60 л. Полиэстер, непромокаемые швы, крепление резинкой. Вес 71 г.'],
 ['1400054118','Защитный чехол на рюкзак Naturehike 30–50 л',39,'99c533991ea0639b7eca-960.webp','Защитный чехол Naturehike для рюкзака объёмом 30–50 л. Полиэстер 210T, водонепроницаемость 5000 мм, фиксация ремнями и кулисками. Вес 100 г.'],
 ['14000541187','Защитный чехол на рюкзак Naturehike 20–30 л',36,'https://oesqpzetyywoqectaovz.supabase.co/storage/v1/object/public/catalog-images/1795774046118-ldkh51.png','Чехол Naturehike для рюкзака объёмом 20–30 л. Полиэстер 210T, влагозащита до 5000 мм. Размер S, вес 80 г.'],
 ['1000118','Чехол от дождя для рюкзака',39,'91b2a66ef70da6546c16-960.webp','Водонепроницаемый чехол от дождя для рюкзака. Крепление эластичной резинкой, полиэстер, непромокаемые швы.'],
 ['104500118','Чехол от дождя для рюкзака 10–20 л',29,'d6fec801f0bab233708f-800.webp','Чехол для туристического рюкзака объёмом 10–20 л. Защитное покрытие от дождя, две эластичные ленты с крючками для крепления к лямкам. Вес 60 г.'],
 ['smile-in-rain-blue-rain-suit','Дождевой костюм Smile In Rain Blue — куртка и брюки',109,'aabed163b4c4ff3cfcbf-960.webp','Тёмно-синий дождевой костюм: куртка с капюшоном и брюки. Защита от дождя и ветра для туризма, прогулок и повседневного использования. Размеры S–3XL.'],
 ['reinar-black-gamp-membrane-poncho','Дождевик-пончо REINAR Black Gamp membrane',295,'1940ca136d1227dce6a8-960.webp','Мембранный дождевик-пончо REINAR Gamp. Водонепроницаемость 10 000 мм, паропроницаемость 10 000 г/м²/24 ч, проклеенные швы, регулируемый капюшон. Универсальный размер.'],
 ['forclaz-mt100-poncho-30l','Дождевик-пончо Forclaz MT100 для рюкзака до 30 л',112,'46053845b77172c3022e-960.webp','Водонепроницаемое пончо Forclaz MT100 для прогулок и походов под дождём. Надевается поверх одежды и туристического рюкзака объёмом до 30 л. Капюшон, тёмно-синий цвет.']
]
for slug,title,amount,image,desc in rain:
    path='/app/'+slug
    i=create_or_get(path,title)
    if not image.startswith('http'):image='/media/optimized/'+image
    update(i,path,title,f'{amount:.2f} GEL',True,image,'rainwear',desc,'Туризм и кемпинг > Дождевики'+(' > Чехлы на рюкзак' if 'рюкзак' in title.casefold() and 'чехол' in title.casefold() else ''))

rain_out=['98761483976004000000000','1483004011435','10450310115','10430430114','104300114','100301434314','1000114','1030330114','10030114']
for slug in rain_out:
    path='/app/'+slug
    if path not in by_path:continue
    row=by_path[path][0]
    i=create_or_get(path,row['название'])
    update(i,path,row['название'],row['цена'],False,row['ссылка на изображение'],'rainwear',row['описание'],'Туризм и кемпинг > Дождевики')

all_items=channel.findall('item')
ids=[get(i,'id') for i in all_items]
assert len(ids)==len(set(ids)) and set(before_ids)<=set(ids)
assert all(len(x)<=50 for x in ids)
assert sum(get(i,'availability')=='in_stock' and get(i,'custom_label_0')=='alpinesking' for i in all_items)==253
assert sum(get(i,'availability')=='in_stock' and get(i,'custom_label_0')=='rainwear' for i in all_items)==16
for i in all_items:
    assert all(get(i,n) for n in ['id','title','description','link','image_link','availability','price'])
    assert get(i,'link').startswith('https://www.adjarapeak.ge/app/')
    assert not i.findall(k('pause'))
    if get(i,'availability')=='out_of_stock':
        assert not i.findall(k('included_destination'))
        assert {'Shopping_ads','Display_ads','Free_listings'} <= {e.text for e in i.findall(k('excluded_destination'))}
for i in items:
    # Existing offer identities and conditions are preserved.
    original=next(x for x in ET.parse(ROOT/'analytics-2026-12-10/merchant-update/adjarapeak-alpine-2026-11-25-mapped.xml').findall('./channel/item') if get(x,'id')==get(i,'id'))
    assert get(i,'condition')==get(original,'condition')

target=BASE/'merchant-update/adjarapeak-alpine-2026-11-25-mapped.xml'
target.parent.mkdir(exist_ok=True)
ET.indent(tree,space='  ')
tree.write(target,encoding='utf-8',xml_declaration=True)
audit.update({'records':len(all_items),'in_stock':sum(get(i,'availability')=='in_stock' for i in all_items),'out_of_stock':sum(get(i,'availability')=='out_of_stock' for i in all_items),'winter_in_stock':253,'rain_in_stock':16,'output':str(target),'uploaded':False})
(BASE/'feed-expansion-audit.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({key:audit[key] for key in ['records','in_stock','out_of_stock','winter_in_stock','rain_in_stock','paused_stock_ids','output']},ensure_ascii=False))
print('New IDs:',len(audit['new_ids']),'Reused existing Merchant IDs:',len(audit['reused_merchant_ids']))
