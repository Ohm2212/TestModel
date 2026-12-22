/**
 * Client-Side Hash Router for SkillMatch IT (3-Step Flow + Skills Catalog)
 */
window.AppRouter = {
    routes: {},
    aliases: {
        '#/matcher': '#/input'
    },
    currentRoute: null,
    viewContainerId: 'router-view',

    register(path, viewObject, meta = {}) {
        this.routes[path] = {
            view: viewObject,
            title: meta.title || 'SkillMatch IT'
        };
    },

    init() {
        window.addEventListener('hashchange', () => this.handleRouting());
        this.handleRouting();
    },

    getCleanHash() {
        let hash = window.location.hash;
        if (!hash || hash === '#' || hash === '#/') {
            history.replaceState(null, '', '#/welcome');
            return '#/welcome';
        }
        if (this.aliases[hash]) {
            const mapped = this.aliases[hash];
            history.replaceState(null, '', mapped);
            return mapped;
        }
        return hash;
    },

    handleRouting() {
        if (typeof window.closeMobileMenu === 'function') {
            window.closeMobileMenu();
        }
        const hash = this.getCleanHash();
        let target = this.routes[hash];

        if (!target) {
            if (this.routes['#/welcome']) {
                target = this.routes['#/welcome'];
                window.location.hash = '#/welcome';
            } else {
                console.error(`Route not found for hash: ${hash}`);
                return;
            }
        }

        this.currentRoute = hash;
        document.body.classList.toggle('page-welcome', hash === '#/welcome');
        this.updateNavLinks(hash);

        const container = document.getElementById(this.viewContainerId);
        if (container && target.view && typeof target.view.render === 'function') {
            container.innerHTML = target.view.render();

            if (typeof target.view.onMount === 'function') {
                try {
                    target.view.onMount();
                } catch (e) {
                    console.error(`Error in onMount for route ${hash}:`, e);
                }
            }
        }

        if (target.title) {
            document.title = target.title;
        }

        window.scrollTo({ top: 0, behavior: 'instant' });
    },

    updateNavLinks(activeHash) {
        const links = document.querySelectorAll('[data-route]');
        links.forEach(link => {
            const route = link.getAttribute('data-route');
            if (route === activeHash) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    },

    navigate(path) {
        window.location.hash = path;
    }
};
