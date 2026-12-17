/* ぱそトレ！ 右サイドバー（2026-12-17 全記事・ハブ展開）
   sitemap.xml の [INDEX] コメントから、検索候補とカテゴリ記事を生成する。
   読み込みに失敗したら、検索とカテゴリの枠ごと非表示にする（空枠を残さない）。 */
(function () {
    'use strict';

    var aside = document.querySelector('.sidebar');
    if (!aside) return;

    var searchBox = aside.querySelector('.sidebar-search');
    var categoryBox = aside.querySelector('.sidebar-category');
    var input = document.getElementById('sidebar-search-input');
    var results = document.getElementById('sidebar-search-results');
    var categoryList = document.getElementById('sidebar-category-list');
    var category = aside.dataset.category || '';
    var currentPage = location.pathname.split('/').pop();

    var systemPages = ['index.html', 'play.html', 'test.html', 'about.html', 'contact.html', 'privacy.html', ''];

    function hideDynamicBoxes() {
        if (searchBox) searchBox.style.display = 'none';
        if (categoryBox) categoryBox.style.display = 'none';
    }

    fetch('./sitemap.xml')
        .then(function (res) {
            if (!res.ok) throw new Error('sitemap load failed');
            return res.text();
        })
        .then(function (rawText) {
            var articles = [];
            var blocks = rawText.match(/<url>([\s\S]*?)<\/url>/g) || [];
            blocks.forEach(function (block) {
                var locMatch = block.match(/<loc>(.*?)<\/loc>/);
                var metaMatch = block.match(/<!--\s*\[INDEX\]\s*(.*?)\s*\|\s*(.*?)\s*-->/);
                if (!locMatch || !metaMatch) return;
                var filename = locMatch[1].split('/').pop() || '';
                if (systemPages.indexOf(filename) !== -1 || filename.indexOf('hub-') === 0) return;
                articles.push({
                    url: filename,
                    title: metaMatch[1].trim(),
                    category: metaMatch[2].trim()
                });
            });
            if (!articles.length) throw new Error('no articles');

            /* カテゴリ記事：同じカテゴリの全件（今の記事は除く） */
            if (categoryList && category) {
                /* PCスキルは windows / word / excel をまとめて出す */
                var categoryGroup = category === 'pcskills'
                    ? ['windows', 'word', 'excel']
                    : [category];
                var sameCategory = articles.filter(function (a) {
                    return categoryGroup.indexOf(a.category) !== -1 && a.url !== currentPage;
                });
                if (!sameCategory.length && categoryBox) {
                    categoryBox.style.display = 'none';
                } else {
                    sameCategory.forEach(function (a) {
                        var link = document.createElement('a');
                        link.className = 'sidebar-category__item';
                        link.href = a.url;
                        link.textContent = a.title;
                        categoryList.appendChild(link);
                    });
                }
            }

            /* 検索：タイトルに含まれる記事を最大8件、その場に出す */
            if (input && results) {
                input.addEventListener('input', function () {
                    var query = input.value.trim().toLowerCase();
                    results.innerHTML = '';
                    if (!query) return;
                    var hits = articles.filter(function (a) {
                        return a.title.toLowerCase().indexOf(query) !== -1;
                    }).slice(0, 8);
                    if (!hits.length) {
                        var none = document.createElement('li');
                        none.className = 'sidebar-search__none';
                        none.textContent = '該当する記事がありません';
                        results.appendChild(none);
                        return;
                    }
                    hits.forEach(function (a) {
                        var li = document.createElement('li');
                        li.className = 'sidebar-search__item';
                        var link = document.createElement('a');
                        link.href = a.url;
                        link.textContent = a.title;
                        li.appendChild(link);
                        results.appendChild(li);
                    });
                });
            }
        })
        .catch(hideDynamicBoxes);
})();
