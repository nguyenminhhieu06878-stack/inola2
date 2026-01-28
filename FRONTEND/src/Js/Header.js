document.addEventListener("DOMContentLoaded", function () {
    const menuBtn = document.getElementById('menuBtn');
    const dropdownMenu = document.getElementById('dropdownMenu');
    const searchInput = document.getElementById('search');
    const searchDropdown = document.getElementById('searchDropdown');
    const overlay = document.getElementById('headerOverlay');
    const searchWrapper = document.querySelector('.search-wrapper');

    function showOverlay() {
        if (overlay) overlay.classList.add('active');
    }

    function hideOverlayIfNeeded() {
        if (
            dropdownMenu && !dropdownMenu.classList.contains('open') &&
            searchDropdown && searchDropdown.style.display !== 'block'
        ) {
            if (overlay) overlay.classList.remove('active');
        }
    }

    /* ===== SEARCH ===== */
    function openSearch() {
        if (searchDropdown) searchDropdown.style.display = 'block';
        if (searchWrapper) searchWrapper.classList.add('active-search');
        showOverlay();
    }

    function closeSearch() {
        if (searchDropdown) searchDropdown.style.display = 'none';
        if (searchWrapper) searchWrapper.classList.remove('active-search');
        if (searchInput) {
            searchInput.style.borderRadius = "20px";
            searchInput.style.borderBottom = "2px solid purple";
        }
    }

    if (searchInput) {
        searchInput.addEventListener('focus', openSearch);
    }

    if (searchWrapper) {
        searchWrapper.addEventListener('click', function (e) {
            e.stopPropagation();
            openSearch();
        });
    }

    /* ===== MENU ===== */
    if (menuBtn) {
        menuBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            if (dropdownMenu) dropdownMenu.classList.toggle('open');
            showOverlay();
        });
    }

    /* ===== OVERLAY CLICK ===== */
    if (overlay) {
        overlay.addEventListener('click', function () {
            if (dropdownMenu) dropdownMenu.classList.remove('open');
            closeSearch();
            if (overlay) overlay.classList.remove('active');
        });
    }

    /* ===== CLICK OUTSIDE HEADER ===== */
    document.addEventListener('click', function () {
        if (dropdownMenu) dropdownMenu.classList.remove('open');
        closeSearch();
        hideOverlayIfNeeded();
    });
});
