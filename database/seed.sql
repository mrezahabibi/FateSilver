-- =========================================================
-- FateSilver — development seed data
-- Realistic Persian copy, no lorem ipsum, no fabricated prices.
-- Run only in development environments.
-- =========================================================

insert into site_content (key, value, value_type) values
    ('hero.title', 'FateSilver', 'text'),
    ('hero.subtitle', 'نگاهی حرفه‌ای به دنیای نقره', 'text'),
    ('hero.description', 'FateSilver با تکیه بر دانش تخصصی بازار فلزات گران‌بها، نقره را با شفافیت، اصالت و مشاوره‌ای حرفه‌ای به شما معرفی می‌کند.', 'text'),
    ('brand.what_is', 'FateSilver مجموعه‌ای تخصصی در حوزه معرفی و عرضه محصولات نقره است که با تمرکز بر کیفیت، اصالت و شفافیت اطلاعات، همراه مطمئن علاقه‌مندان به نقره است.', 'text'),
    ('brand.mission', 'رسالت ما ایجاد اعتماد در بازار نقره از طریق اطلاع‌رسانی دقیق، معرفی محصولات اصیل و ارتباط مستقیم و صادقانه با مشتریان است.', 'text'),
    ('footer.address', 'تهران، ایران', 'text'),
    ('footer.phone', '021-00000000', 'text'),
    ('footer.email', 'info@fatesilver.example', 'text')
on conflict (key) do nothing;

insert into products (name, slug, category, weight_grams, purity, short_description, description, specifications, is_active) values
    (
        'شمش نقره ۱۰۰ گرمی',
        'silver-bar-100g',
        'bar',
        100.00,
        '999.9',
        'شمش نقره خالص با وزن ۱۰۰ گرم، مناسب برای علاقه‌مندان به نگهداری نقره با وزن استاندارد.',
        'این شمش نقره با عیار ۹۹۹.۹ تولید شده و دارای شماره سریال منحصربه‌فرد است. بسته‌بندی این محصول به‌گونه‌ای طراحی شده که از اصالت و سلامت فیزیکی شمش در طول نگهداری اطمینان حاصل شود.',
        '{"عیار": "999.9", "وزن": "100 گرم", "شکل": "شمش", "بسته‌بندی": "بلیستر ضدضربه"}'::jsonb,
        true
    ),
    (
        'شمش نقره ۲۵۰ گرمی',
        'silver-bar-250g',
        'bar',
        250.00,
        '999.9',
        'شمش نقره خالص ۲۵۰ گرمی با عیار استاندارد جهانی.',
        'گزینه‌ای مناسب برای کسانی که به دنبال حجم بیشتری از نقره خالص با همان استاندارد کیفی ۹۹۹.۹ هستند.',
        '{"عیار": "999.9", "وزن": "250 گرم", "شکل": "شمش", "بسته‌بندی": "بلیستر ضدضربه"}'::jsonb,
        true
    ),
    (
        'ساچمه نقره صنعتی',
        'silver-granule-industrial',
        'granule',
        null,
        '999.0',
        'ساچمه نقره با کاربرد صنعتی و تولیدی، عرضه‌شده در عیار بالا.',
        'ساچمه نقره مناسب برای مصارف صنعتی و کارگاهی است. عیار و وزن سفارش بر اساس نیاز مشتری در تماس با کارشناسان FateSilver مشخص می‌شود.',
        '{"عیار": "999.0", "شکل": "ساچمه", "کاربرد": "صنعتی"}'::jsonb,
        true
    )
on conflict (slug) do nothing;

insert into news (title, slug, summary, content, is_published, published_at) values
    (
        'شفافیت اطلاعات، اصل اول FateSilver',
        'transparency-first-principle',
        'چرا شفافیت در ارائه اطلاعات محصولات نقره برای FateSilver در اولویت است.',
        'در بازار نقره، اطلاعات دقیق و شفاف یکی از مهم‌ترین عوامل ایجاد اعتماد است. FateSilver از ابتدای شکل‌گیری، ارائه اطلاعات کامل درباره عیار، وزن و مشخصات فنی محصولات را به عنوان یک اصل بنیادین در نظر گرفته است.',
        true,
        now()
    )
on conflict (slug) do nothing;
