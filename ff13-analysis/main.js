// ========== 主题切换 ==========
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = savedTheme || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

// ========== 字体大小切换 ==========
function initFontSize() {
    const savedSize = localStorage.getItem('fontSize') || '16';
    document.documentElement.style.setProperty('--font-size-base', `${savedSize}px`);

    // 更新弹窗中的选中状态
    const radio = document.querySelector(`input[name="font-size"][value="${savedSize}"]`);
    if (radio) {
        radio.checked = true;
    }
}

function toggleFontSize() {
    // 打开字号设置弹窗
    const modal = document.getElementById('font-settings-modal');
    modal.classList.add('active');
}

function setFontSize(size) {
    document.documentElement.style.setProperty('--font-size-base', `${size}px`);
    localStorage.setItem('fontSize', size);
}

// ========== 侧边栏切换 ==========
function setSidebarState(isOpen) {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebar-toggle');
    const overlay = document.getElementById('sidebar-overlay');

    if (!sidebar) {
        return;
    }

    sidebar.classList.toggle('active', isOpen);
    document.body.classList.toggle('sidebar-open', isOpen);

    if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    if (overlay) {
        overlay.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    }
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) {
        return;
    }

    setSidebarState(!sidebar.classList.contains('active'));
}

function closeSidebar() {
    setSidebarState(false);
}

// ========== 视图模式切换 ==========
function initViewMode() {
    const savedMode = localStorage.getItem('viewMode') || 'desktop';
    const viewModeToggle = document.getElementById('view-mode-toggle');

    if (savedMode === 'mobile') {
        document.body.classList.add('mobile-view');
        viewModeToggle.querySelector('.icon').textContent = '📱';
    } else {
        viewModeToggle.querySelector('.icon').textContent = '💻';
    }
}

function toggleViewMode() {
    const viewModeToggle = document.getElementById('view-mode-toggle');
    const isMobileView = document.body.classList.toggle('mobile-view');

    if (isMobileView) {
        viewModeToggle.querySelector('.icon').textContent = '📱';
        localStorage.setItem('viewMode', 'mobile');
    } else {
        viewModeToggle.querySelector('.icon').textContent = '💻';
        localStorage.setItem('viewMode', 'desktop');
    }

    closeSidebar();
}

// ========== 生成目录 ==========
function generateTOC(chapters) {
    const tocContainer = document.getElementById('toc');
    tocContainer.innerHTML = '';

    chapters.forEach((chapter, index) => {
        const item = document.createElement('div');
        item.className = 'toc-item level-1';

        const link = document.createElement('a');
        link.href = `#section-${index}`;
        link.className = 'toc-link';
        link.textContent = chapter.title;

        if (chapter.children && chapter.children.length > 0) {
            const sectionTitle = document.createElement('div');
            sectionTitle.className = 'toc-section-title';
            sectionTitle.appendChild(link);

            const toggle = document.createElement('span');
            toggle.className = 'toc-toggle';
            toggle.textContent = '▼';
            sectionTitle.appendChild(toggle);

            item.appendChild(sectionTitle);

            const childrenContainer = document.createElement('div');
            childrenContainer.className = 'toc-children';

            chapter.children.forEach((child, childIndex) => {
                const childItem = document.createElement('div');
                childItem.className = 'toc-item level-2';

                const childLink = document.createElement('a');
                childLink.href = `#section-${index}-${childIndex}`;
                childLink.className = 'toc-link';
                childLink.textContent = child.title;

                childItem.appendChild(childLink);
                childrenContainer.appendChild(childItem);
            });

            item.appendChild(childrenContainer);

            // 折叠功能
            sectionTitle.addEventListener('click', (e) => {
                if (e.target.tagName !== 'A') {
                    item.classList.toggle('collapsed');
                }
            });
        } else {
            item.appendChild(link);
        }

        tocContainer.appendChild(item);
    });
}

// ========== 生成内容 ==========
function generateContent(chapters) {
    const contentContainer = document.getElementById('article-content');
    contentContainer.innerHTML = '';

    chapters.forEach((chapter, index) => {
        const section = document.createElement('section');
        section.className = 'section';
        section.id = `section-${index}`;

        const title = document.createElement('h2');
        title.textContent = chapter.title;
        section.appendChild(title);

        if (chapter.content) {
            const content = document.createElement('div');
            content.innerHTML = chapter.content;
            section.appendChild(content);
        }

        if (chapter.gallery) {
            const gallery = document.createElement('div');
            gallery.className = 'gallery';

            chapter.gallery.forEach(item => {
                const galleryItem = document.createElement('div');
                galleryItem.className = 'gallery-item';

                const placeholder = document.createElement('div');
                placeholder.className = 'gallery-placeholder';
                placeholder.textContent = item.placeholder || '图片占位';
                galleryItem.appendChild(placeholder);

                if (item.caption) {
                    const caption = document.createElement('div');
                    caption.className = 'gallery-caption';
                    caption.textContent = item.caption;
                    galleryItem.appendChild(caption);
                }

                gallery.appendChild(galleryItem);
            });

            section.appendChild(gallery);
        }

        if (chapter.children && chapter.children.length > 0) {
            chapter.children.forEach((child, childIndex) => {
                const subsection = document.createElement('div');
                subsection.className = 'subsection';
                subsection.id = `section-${index}-${childIndex}`;

                const subtitle = document.createElement('h3');
                subtitle.textContent = child.title;
                subsection.appendChild(subtitle);

                if (child.content) {
                    const childContent = document.createElement('div');
                    childContent.innerHTML = child.content;
                    subsection.appendChild(childContent);
                }

                section.appendChild(subsection);
            });
        }

        contentContainer.appendChild(section);
    });
}

// ========== 滚动高亮 ==========
function updateActiveSection() {
    const sections = document.querySelectorAll('.section, .subsection');
    const tocLinks = document.querySelectorAll('.toc-link');

    let currentSection = '';

    sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 150 && rect.bottom >= 150) {
            currentSection = section.id;
        }
    });

    tocLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
            link.classList.add('active');
        }
    });
}

// ========== 搜索功能 ==========
function initSearch() {
    const searchInput = document.getElementById('search-input');
    const tocItems = document.querySelectorAll('.toc-item');

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();

        tocItems.forEach(item => {
            const link = item.querySelector('.toc-link');
            const text = link.textContent.toLowerCase();

            if (text.includes(query)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    });
}

// ========== 平滑滚动 ==========
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ========== 初始化 ==========
document.addEventListener('DOMContentLoaded', () => {
    // 初始化主题和字体
    initTheme();
    initFontSize();
    initViewMode();

    // 生成目录和内容
    generateTOC(CHAPTERS_DATA);
    generateContent(CHAPTERS_DATA);

    // 绑定事件
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('font-size-toggle').addEventListener('click', toggleFontSize);
    document.getElementById('view-mode-toggle').addEventListener('click', toggleViewMode);
    document.getElementById('sidebar-toggle').addEventListener('click', toggleSidebar);
    document.getElementById('sidebar-close').addEventListener('click', closeSidebar);
    document.getElementById('sidebar-overlay').addEventListener('click', closeSidebar);
    document.getElementById('modal-close').addEventListener('click', () => {
        document.getElementById('font-settings-modal').classList.remove('active');
    });

    // 字号选择事件
    document.querySelectorAll('input[name="font-size"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            setFontSize(e.target.value);
        });
    });

    // 点击弹窗背景关闭
    document.getElementById('font-settings-modal').addEventListener('click', (e) => {
        if (e.target.id === 'font-settings-modal') {
            e.target.classList.remove('active');
        }
    });

    // 点击目录链接后关闭侧边栏（移动端）
    document.querySelectorAll('.toc-link').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768 || document.body.classList.contains('mobile-view')) {
                closeSidebar();
            }
        });
    });

    // 初始化功能
    initSearch();
    initSmoothScroll();

    // 滚动监听
    window.addEventListener('scroll', updateActiveSection);
    updateActiveSection();

    // 视口变更时清理侧边栏状态
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && !document.body.classList.contains('mobile-view')) {
            closeSidebar();
        }
    });
});
